// Pure validation + message building for the OTA command. No Deno/npm imports,
// so vitest can import it. index.ts does the I/O (auth, DB, MQTT).

export type OtaCommandCode =
  | 'not_pending'
  | 'no_device'
  | 'bad_device'
  | 'bad_path'
  | 'bad_signed_url'
  | 'bad_sha'
  | 'no_version'
  | 'too_large'
  | 'bad_ts';

export class OtaCommandError extends Error {
  code: OtaCommandCode;
  constructor(code: OtaCommandCode) {
    super(code);
    this.name = 'OtaCommandError';
    this.code = code;
  }
}

export interface OtaDeploy {
  status: string;
  versao: string;
  sha256: string;
  arquivo_path: string | null;
  device_id: string | null;
}

const DEVICE_RE = /^[A-Za-z0-9_-]{1,40}$/;
const PATH_RE = /^[A-Za-z0-9._-]+\.bin$/;
const SHA_RE = /^[0-9a-fA-F]{64}$/;
// Firmware drops any MQTT message over MQTT_RX_MAX_PAYLOAD (config.h; 768 bytes
// since 5.3.0, for the signed URL) without a reply: refuse here instead of
// publishing a silent no-op.
export const MAX_PAYLOAD_BYTES = 768;
// Bucket `firmware` is private (5.3.0): the device downloads through a signed
// URL valid for this long. It only has to cover the time until the download starts.
export const SIGNED_URL_TTL_S = 600;
// The reboot command also goes to boards still on 5.2.x (512-byte limit).
export const REBOOT_MAX_PAYLOAD_BYTES = 512;
const TOKEN_RE = /^[A-Za-z0-9._-]+$/;

/** Path + query of a Storage signed URL relative to `/storage/v1`, or null. */
export function toRelativeSignedPath(signedUrl: string): string | null {
  if (typeof signedUrl !== 'string') return null;
  let u: URL;
  try {
    u = new URL(signedUrl);
  } catch {
    return null;
  }
  const prefix = '/storage/v1';
  if (!u.pathname.startsWith(`${prefix}/object/sign/`) || !u.search) return null;
  return `${u.pathname.slice(prefix.length)}${u.search}`;
}

export function isPlainBinPath(path: unknown): path is string {
  return typeof path === 'string' && PATH_RE.test(path);
}
export const MAX_VERSION_CHARS = 32;

export function buildOtaCommand(
  deploy: OtaDeploy,
  publicBase: string,
  signedPath: string,
): { topic: string; payload: string } {
  if (deploy.status !== 'pendente') throw new OtaCommandError('not_pending');
  if (!deploy.device_id) throw new OtaCommandError('no_device');
  if (!DEVICE_RE.test(deploy.device_id)) throw new OtaCommandError('bad_device');
  if (typeof deploy.arquivo_path !== 'string' || !PATH_RE.test(deploy.arquivo_path)) {
    throw new OtaCommandError('bad_path');
  }
  if (typeof deploy.sha256 !== 'string' || !SHA_RE.test(deploy.sha256)) {
    throw new OtaCommandError('bad_sha');
  }
  if (typeof deploy.versao !== 'string' || deploy.versao.trim() === '') {
    throw new OtaCommandError('no_version');
  }
  if (deploy.versao.length > MAX_VERSION_CHARS) throw new OtaCommandError('too_large');

  // Exactly `/object/sign/firmware/<this deploy's object>?token=<jwt>`: nothing else
  // may ride along in the URL the device will fetch.
  const expected = `/object/sign/firmware/${deploy.arquivo_path}?token=`;
  if (
    typeof signedPath !== 'string' ||
    !signedPath.startsWith(expected) ||
    !TOKEN_RE.test(signedPath.slice(expected.length))
  ) {
    throw new OtaCommandError('bad_signed_url');
  }

  const base = publicBase.replace(/\/+$/, '');
  const payload = JSON.stringify({
    url: `${base}/storage/v1${signedPath}`,
    version: deploy.versao,
    sha256: deploy.sha256,
  });
  if (new TextEncoder().encode(payload).length > MAX_PAYLOAD_BYTES) {
    throw new OtaCommandError('too_large');
  }
  return { topic: `${deploy.device_id}/ota/command`, payload };
}

/**
 * Remote reboot command. `nowEpochS` must be an integer number of seconds: the
 * firmware rejects floats and milliseconds as stale.
 */
export function buildRebootCommand(
  deviceId: string,
  nowEpochS: number,
  id: string,
): { topic: string; payload: string } {
  if (typeof deviceId !== 'string' || !DEVICE_RE.test(deviceId)) {
    throw new OtaCommandError('bad_device');
  }
  if (!Number.isSafeInteger(nowEpochS) || nowEpochS < 1e9 || nowEpochS >= 1e10) {
    throw new OtaCommandError('bad_ts');
  }
  const payload = JSON.stringify({ action: 'reboot', ts: nowEpochS, id });
  if (new TextEncoder().encode(payload).length > REBOOT_MAX_PAYLOAD_BYTES) {
    throw new OtaCommandError('too_large');
  }
  return { topic: `${deviceId}/ota/command`, payload };
}

/**
 * Device id of buoy `codigo` in the `map_buoys` registry value. Tolerates any
 * garbage in the JSON (non-array, null entries, non-string ids) and returns null.
 */
export function findDeviceId(registry: unknown, codigo: string): string | null {
  if (!Array.isArray(registry)) return null;
  const entry = registry.find(
    (b) => b && typeof b === 'object' && (b as { codigo?: unknown }).codigo === codigo,
  ) as { deviceId?: unknown } | undefined;
  return typeof entry?.deviceId === 'string' ? entry.deviceId : null;
}
