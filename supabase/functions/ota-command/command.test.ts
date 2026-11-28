import { describe, it, expect } from 'vitest';
import {
  buildOtaCommand,
  buildRebootCommand,
  findDeviceId,
  OtaCommandError,
  toRelativeSignedPath,
} from './command';

const BASE = 'https://supabase.arthlabs.dev';
const SHA = 'a'.repeat(64);
// A Storage signed-URL token is a JWT (~300 chars of base64url and dots).
const TOKEN = `eyJ${'a'.repeat(150)}.${'b'.repeat(100)}.${'c'.repeat(43)}`;
const signedFor = (path: unknown) => `/object/sign/firmware/${path}?token=${TOKEN}`;
const ok = {
  status: 'pendente',
  versao: '5.1.0',
  sha256: SHA,
  arquivo_path: 'sentinela-5.1.0.bin',
  device_id: 'esp_sururu',
};

function codeOf(
  deploy: Parameters<typeof buildOtaCommand>[0],
  signed: string = signedFor(deploy.arquivo_path),
): string | null {
  try {
    buildOtaCommand(deploy, BASE, signed);
    return null;
  } catch (e) {
    return e instanceof OtaCommandError ? e.code : 'other';
  }
}

describe('buildOtaCommand', () => {
  it('builds topic and payload for a pending deploy', () => {
    const { topic, payload } = buildOtaCommand(ok, BASE, signedFor(ok.arquivo_path));
    expect(topic).toBe('esp_sururu/ota/command');
    const p = JSON.parse(payload);
    expect(p.url).toBe(`${BASE}/storage/v1/object/sign/firmware/sentinela-5.1.0.bin?token=${TOKEN}`);
    // firmware >= 5.3.0 OTA_URL_PREFIX (bucket is private: the public path is gone)
    expect(p.url.startsWith('https://supabase.arthlabs.dev/storage/v1/object/sign/firmware/')).toBe(true);
    expect(p.version).toBe('5.1.0');
    expect(p.sha256).toBe(SHA);
    expect(Object.keys(p).sort()).toEqual(['sha256', 'url', 'version']);
  });

  it('refuses non-pending deploys', () => {
    for (const status of ['sucesso', 'falha', 'revertido']) {
      expect(codeOf({ ...ok, status })).toBe('not_pending');
    }
  });

  it('refuses a buoy without device id', () => {
    expect(codeOf({ ...ok, device_id: null })).toBe('no_device');
    expect(codeOf({ ...ok, device_id: '' })).toBe('no_device');
  });

  it('refuses a malformed device id', () => {
    for (const device_id of ['a/b', 'a#', 'a+', 'x'.repeat(41), 'a b']) {
      expect(codeOf({ ...ok, device_id })).toBe('bad_device');
    }
  });

  it('refuses paths that are not a plain .bin name', () => {
    for (const arquivo_path of ['../x.bin', 'a/b.bin', 'x.bin?y', 'x.exe', '', null, '.bin ']) {
      expect(codeOf({ ...ok, arquivo_path })).toBe('bad_path');
    }
  });

  it('refuses a bad sha256', () => {
    for (const sha256 of ['a'.repeat(63), 'a'.repeat(65), 'g'.repeat(64), '', 'A'.repeat(63) + '!']) {
      expect(codeOf({ ...ok, sha256 })).toBe('bad_sha');
    }
  });

  it('refuses a missing version', () => {
    expect(codeOf({ ...ok, versao: '' })).toBe('no_version');
    expect(codeOf({ ...ok, versao: '   ' })).toBe('no_version');
  });

  it('refuses a version longer than 32 characters', () => {
    expect(codeOf({ ...ok, versao: 'v'.repeat(32) })).toBeNull();
    expect(codeOf({ ...ok, versao: 'v'.repeat(33) })).toBe('too_large');
  });

  it('refuses a signed path for another object, without a token or with extra parts', () => {
    for (const signed of [
      signedFor('outro.bin'),
      '/object/sign/firmware/sentinela-5.1.0.bin',
      '/object/sign/firmware/sentinela-5.1.0.bin?token=',
      `/object/public/firmware/sentinela-5.1.0.bin?token=${TOKEN}`,
      `/object/sign/firmware/sentinela-5.1.0.bin?token=${TOKEN}&download=1`,
      `/object/sign/firmware/sentinela-5.1.0.bin?token=${TOKEN}#x`,
      '',
    ]) {
      expect(codeOf(ok, signed)).toBe('bad_signed_url');
    }
  });

  it('refuses a payload over 768 bytes (firmware MQTT_RX_MAX_PAYLOAD)', () => {
    // A long object name pushes the url past the limit.
    const longPath = `${'x'.repeat(400)}.bin`;
    expect(codeOf({ ...ok, arquivo_path: longPath })).toBe('too_large');
  });

  it('measures the payload in bytes, not characters', () => {
    // 32 two-byte characters: 32 chars (allowed) but 64 bytes in the payload.
    const versao = 'ç'.repeat(32);
    const pathLen = 768 - Buffer.byteLength(
      JSON.stringify({ url: `${BASE}/storage/v1${signedFor('.bin')}`, version: versao, sha256: SHA }),
    );
    const arquivo_path = `${'x'.repeat(pathLen)}.bin`;
    expect(codeOf({ ...ok, versao, arquivo_path })).toBeNull();
    expect(codeOf({ ...ok, versao, arquivo_path: `x${arquivo_path}` })).toBe('too_large');
  });

  it('accepts the largest payload the OTA page produces', () => {
    // OtaPage names the object `<version sanitized>_<Date.now()>.bin`.
    const versao = 'v'.repeat(32);
    const arquivo_path = `${versao}_1763500000000.bin`;
    const { payload } = buildOtaCommand({ ...ok, versao, arquivo_path }, BASE, signedFor(arquivo_path));
    expect(Buffer.byteLength(payload)).toBeLessThanOrEqual(768);
  });

  it('checks status before everything else', () => {
    expect(codeOf({ ...ok, status: 'sucesso', device_id: null })).toBe('not_pending');
  });
});

describe('toRelativeSignedPath', () => {
  it('keeps only the path after /storage/v1 and the query', () => {
    expect(toRelativeSignedPath(`http://kong:8000/storage/v1/object/sign/firmware/x.bin?token=${TOKEN}`))
      .toBe(`/object/sign/firmware/x.bin?token=${TOKEN}`);
    expect(toRelativeSignedPath(`https://supabase.arthlabs.dev/storage/v1/object/sign/firmware/x.bin?token=t`))
      .toBe('/object/sign/firmware/x.bin?token=t');
  });

  it('returns null for anything else', () => {
    for (const v of ['', 'nada', 'http://kong:8000/rest/v1/x?token=t', null, 3]) {
      expect(toRelativeSignedPath(v as string)).toBeNull();
    }
  });
});

describe('findDeviceId', () => {
  it('finds the device id by codigo', () => {
    const reg = [{ codigo: 'SM-01', deviceId: 'esp_sururu' }, { codigo: 'SM-02', deviceId: null }];
    expect(findDeviceId(reg, 'SM-01')).toBe('esp_sururu');
    expect(findDeviceId(reg, 'SM-02')).toBeNull();
    expect(findDeviceId(reg, 'XX')).toBeNull();
  });

  it('tolerates a malformed registry', () => {
    expect(findDeviceId(null, 'SM-01')).toBeNull();
    expect(findDeviceId({}, 'SM-01')).toBeNull();
    expect(findDeviceId([null, 3, 'x', { codigo: 'SM-01', deviceId: 7 }], 'SM-01')).toBeNull();
    expect(findDeviceId([null, { codigo: 'SM-01', deviceId: 'esp_a' }], 'SM-01')).toBe('esp_a');
  });
});

describe('buildRebootCommand', () => {
  it('builds topic and payload with integer ts and id', () => {
    const { topic, payload } = buildRebootCommand('snt-0001', 1795460000, 'abc');
    expect(topic).toBe('snt-0001/ota/command');
    expect(JSON.parse(payload)).toEqual({ action: 'reboot', ts: 1795460000, id: 'abc' });
  });

  it.each([1795460000.5, 1795460000000, 0])('refuses non-integer-seconds ts %s', (ts) => {
    try {
      buildRebootCommand('snt-0001', ts, 'abc');
      throw new Error('did not throw');
    } catch (e) {
      expect(e).toBeInstanceOf(OtaCommandError);
      expect((e as OtaCommandError).code).toBe('bad_ts');
    }
  });

  it('refuses a malformed device id', () => {
    expect(() => buildRebootCommand('a/b', 1795460000, 'abc')).toThrow(OtaCommandError);
    try {
      buildRebootCommand('a/b', 1795460000, 'abc');
    } catch (e) {
      expect((e as OtaCommandError).code).toBe('bad_device');
    }
  });

  it('refuses an oversized payload', () => {
    try {
      buildRebootCommand('snt-0001', 1795460000, 'x'.repeat(600));
      throw new Error('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(OtaCommandError);
      expect((e as OtaCommandError).code).toBe('too_large');
    }
  });
});
