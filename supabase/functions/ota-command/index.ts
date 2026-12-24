// Publishes `<device>/ota/command` on behalf of an admin. Browsers are anonymous
// read-only MQTT clients, so the panel cannot publish; this function does it
// with the broker credential `svc/ota` (ACL: write `+/ota/command` only).
//
// Two actions, both admin only (caller JWT -> profiles.role = 'admin', checked
// with a service_role client), published QoS 1 and bounded by a 10 s timeout:
//
//   deploy (body {deploy_id}): load the firmware_deploys row + the buoy's
//     deviceId (app_settings.map_buoys); buildOtaCommand validates everything,
//     nothing is published on failure. The bucket `firmware` is private: the
//     command carries a Storage signed URL (SIGNED_URL_TTL_S), rebased on
//     OTA_PUBLIC_BASE_URL; firmware >= 5.3.0 accepts only that prefix. A signing
//     failure is a 502 (sign_failed) and the deploy becomes `falha`, like a
//     broker failure. On success the deploy row is NOT changed:
//     the OTA page and the device's `ota/status` close the loop. On broker
//     failure (502) the deploy becomes `falha`.
//   reboot (body {action:'reboot', boia_id}): buildRebootCommand, no retain, no
//     firmware_deploys access. Every attempt writes one structured console.log
//     line (event ota-command.reboot) for server-side tracing.
//
// Env: MQTT_OTA_URL, MQTT_OTA_USER, MQTT_OTA_PASS; OTA_PUBLIC_BASE_URL only for
// deploy (reboot does not use it).
// CORS is handled by Kong (functions-v1 route).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import mqtt from 'npm:mqtt@5.10.3';
import {
  buildOtaCommand,
  buildRebootCommand,
  findDeviceId,
  isPlainBinPath,
  OtaCommandError,
  SIGNED_URL_TTL_S,
  toRelativeSignedPath,
} from './command.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const MQTT_OTA_URL = Deno.env.get('MQTT_OTA_URL');
const MQTT_OTA_USER = Deno.env.get('MQTT_OTA_USER');
const MQTT_OTA_PASS = Deno.env.get('MQTT_OTA_PASS');
const OTA_PUBLIC_BASE_URL = Deno.env.get('OTA_PUBLIC_BASE_URL');

const PUBLISH_TIMEOUT_MS = 10_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function publishOnce(topic: string, payload: string): Promise<void> {
  // Create the client synchronously so the reference exists even if connect
  // never settles; it is always ended in `finally`.
  const client = mqtt.connect(MQTT_OTA_URL!, {
    username: MQTT_OTA_USER,
    password: MQTT_OTA_PASS,
    connectTimeout: PUBLISH_TIMEOUT_MS,
    reconnectPeriod: 0, // fail fast, never retry in the background
  });
  // Permanent no-op listener: the `once('error')` below is consumed by the
  // first error, and a second one (e.g. after a timeout, during endAsync)
  // would otherwise be an unhandled 'error' event that crashes the worker.
  client.on('error', () => {});
  let timer: number | undefined;
  const work = (async () => {
    await new Promise<void>((resolve, reject) => {
      client.once('connect', () => resolve());
      client.once('error', (err: Error) => reject(err));
      client.once('close', () => reject(new Error('mqtt connection closed')));
    });
    await client.publishAsync(topic, payload, { qos: 1 });
  })();
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('mqtt timeout')), PUBLISH_TIMEOUT_MS);
  });
  try {
    await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
    // `work` may still be pending after a timeout; swallow its late rejection.
    work.catch(() => {});
    // Forced end, itself bounded: never leaves the instance alive.
    let endTimer: number | undefined;
    try {
      await Promise.race([
        client.endAsync(true),
        new Promise<void>((resolve) => {
          endTimer = setTimeout(resolve, 2000);
        }),
      ]);
    } catch { /* ignore */ }
    clearTimeout(endTimer);
  }
}

// Caller JWT -> admin check. Returns the service_role client, or the error Response.
type AdminClient = ReturnType<typeof createClient>;

async function authenticateAdmin(
  authHeader: string,
): Promise<{ response: Response; admin?: undefined; callerId?: undefined } | { admin: AdminClient; callerId: string; response?: undefined }> {
  // Caller session: only used to identify who is calling.
  const callerClient = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user: caller }, error: callerError } = await callerClient.auth.getUser();
  if (callerError || !caller) return { response: json({ error: 'invalid_session' }, 401) };

  // service_role only after the caller is identified.
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('role, must_change_password')
    .eq('id', caller.id)
    .single();
  if (profileError || profile?.role !== 'admin') return { response: json({ error: 'forbidden' }, 403) };
  // Same rule as the database (current_user_role): a temporary password not yet changed
  // gives no admin action.
  if (profile.must_change_password) return { response: json({ error: 'forbidden' }, 403) };
  return { admin, callerId: caller.id };
}

// The buoy registry lives in app_settings.map_buoys (array of {codigo, deviceId}).
async function lookupDeviceId(
  admin: AdminClient,
  codigo: string,
): Promise<{ response: Response; deviceId?: undefined } | { deviceId: string | null; response?: undefined }> {
  const { data: setting, error: settingError } = await admin
    .from('app_settings')
    .select('value')
    .eq('key', 'map_buoys')
    .maybeSingle();
  if (settingError) {
    console.error('ota-command: registry lookup failed', settingError.message);
    return { response: json({ error: 'lookup_failed' }, 500) };
  }
  return { deviceId: findDeviceId(setting?.value, codigo) };
}

// Remote reboot: admin only, QoS 1, no retain (a retained command would replay
// on every reconnect). `ts` is integer epoch seconds, as the firmware requires.
async function handleReboot(authHeader: string, boiaId: unknown) {
  if (typeof boiaId !== 'string' || boiaId.length === 0 || boiaId.length > 40) {
    return json({ error: 'invalid_boia_id' }, 400);
  }
  if (!MQTT_OTA_URL || !MQTT_OTA_USER || !MQTT_OTA_PASS) {
    console.error('ota-command: missing MQTT_OTA_* env');
    return json({ error: 'not_configured' }, 500);
  }

  const auth = await authenticateAdmin(authHeader);
  if (auth.response) return auth.response;

  const lookup = await lookupDeviceId(auth.admin, boiaId);
  if (lookup.response) return lookup.response;
  if (!lookup.deviceId) return json({ error: 'no_device' }, 422);

  const sentAt = Math.floor(Date.now() / 1000);
  const commandId = crypto.randomUUID();
  const trace = (result: string) => console.log(JSON.stringify({
    event: 'ota-command.reboot',
    caller_id: auth.callerId,
    boia_id: boiaId,
    device_id: lookup.deviceId,
    command_id: commandId,
    sent_at: sentAt,
    result,
  }));
  let command: { topic: string; payload: string };
  try {
    command = buildRebootCommand(lookup.deviceId, sentAt, commandId);
  } catch (e) {
    if (e instanceof OtaCommandError) return json({ error: e.code }, 422);
    throw e;
  }

  try {
    await publishOnce(command.topic, command.payload);
  } catch (e) {
    console.error('ota-command: broker failure', e instanceof Error ? e.message : 'unknown');
    trace('broker_unavailable');
    return json({ error: 'broker_unavailable' }, 502);
  }
  trace('published');
  return json({ ok: true, sent_at: sentAt, id: commandId });
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'unauthenticated' }, 401);

  let body: { deploy_id?: unknown; action?: unknown; boia_id?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_body' }, 400);
  }
  if (body.action !== undefined) {
    if (body.action === 'reboot') return await handleReboot(authHeader, body.boia_id);
    return json({ error: 'invalid_action' }, 400);
  }
  const deployId = body.deploy_id;
  if (typeof deployId !== 'string' || !UUID_RE.test(deployId)) {
    return json({ error: 'invalid_deploy_id' }, 400);
  }

  if (!MQTT_OTA_URL || !MQTT_OTA_USER || !MQTT_OTA_PASS || !OTA_PUBLIC_BASE_URL) {
    console.error('ota-command: missing MQTT_OTA_* / OTA_PUBLIC_BASE_URL env');
    return json({ error: 'not_configured' }, 500);
  }

  const auth = await authenticateAdmin(authHeader);
  if (auth.response) return auth.response;
  const admin = auth.admin;

  const { data: deploy, error: deployError } = await admin
    .from('firmware_deploys')
    .select('id, boia_id, versao, sha256, status, arquivo_path')
    .eq('id', deployId)
    .maybeSingle();
  if (deployError) {
    console.error('ota-command: deploy lookup failed', deployError.message);
    return json({ error: 'lookup_failed' }, 500);
  }
  if (!deploy) return json({ error: 'deploy_not_found' }, 404);

  const lookup = await lookupDeviceId(admin, deploy.boia_id);
  if (lookup.response) return lookup.response;
  const deviceId = lookup.deviceId;

  // Sign only what the builder could accept; otherwise it reports the real reason.
  let signedPath = '';
  if (deploy.status === 'pendente' && isPlainBinPath(deploy.arquivo_path)) {
    const { data: signed, error: signError } = await admin.storage
      .from('firmware')
      .createSignedUrl(deploy.arquivo_path, SIGNED_URL_TTL_S);
    const rel = signed?.signedUrl ? toRelativeSignedPath(signed.signedUrl) : null;
    if (signError || !rel) {
      // The token is never logged: only the library message or a fixed text.
      console.error('ota-command: could not sign the firmware URL', signError?.message ?? 'no signed url');
      const { error: markError } = await admin
        .from('firmware_deploys')
        .update({ status: 'falha', confirmado_em: new Date().toISOString() })
        .eq('id', deployId)
        .eq('status', 'pendente');
      if (markError) console.error('ota-command: could not mark deploy as falha', markError.message);
      return json({ error: 'sign_failed' }, 502);
    }
    signedPath = rel;
  }

  let command: { topic: string; payload: string };
  try {
    command = buildOtaCommand(
      {
        status: deploy.status,
        versao: deploy.versao,
        sha256: deploy.sha256 ?? '',
        arquivo_path: deploy.arquivo_path,
        device_id: deviceId,
      },
      OTA_PUBLIC_BASE_URL,
      signedPath,
    );
  } catch (e) {
    if (e instanceof OtaCommandError) return json({ error: e.code }, 422);
    throw e;
  }

  try {
    await publishOnce(command.topic, command.payload);
  } catch (e) {
    // Never log credentials; the message is the library error only.
    console.error('ota-command: broker failure', e instanceof Error ? e.message : 'unknown');
    const { error: markError } = await admin
      .from('firmware_deploys')
      .update({ status: 'falha', confirmado_em: new Date().toISOString() })
      .eq('id', deployId)
      .eq('status', 'pendente');
    if (markError) console.error('ota-command: could not mark deploy as falha', markError.message);
    return json({ error: 'broker_unavailable' }, 502);
  }

  // Audit entry written here, after the publish, with the caller's id (the BEFORE INSERT
  // trigger fills operador_nome). The browser no longer writes firmware.deploy rows.
  const { error: auditError } = await admin.from('audit_logs').insert({
    operador_id: auth.callerId,
    acao: 'firmware.deploy',
    entidade_afetada: deploy.boia_id,
    detalhes: { versao: deploy.versao, sha256: deploy.sha256 ?? null, arquivo: deploy.arquivo_path },
  });
  if (auditError) console.error('ota-command: could not write the audit entry', auditError.message);

  return json({ ok: true });
});
