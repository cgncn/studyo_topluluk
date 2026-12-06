import { CONTRACT_VERSION } from './schemas.ts';

export const HEADER_TIMESTAMP = 'x-sync-timestamp';
export const HEADER_SIGNATURE = 'x-sync-signature';
export const HEADER_VERSION = 'x-sync-version';
/** A request older (or further in the future) than this is rejected. */
export const MAX_SKEW_MS = 5 * 60 * 1000;

const encoder = new TextEncoder();

const toHex = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string): Uint8Array<ArrayBuffer> | null => {
  if (!/^(?:[0-9a-f]{2})+$/.test(hex)) return null;
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
};

const importKey = (secret: string, usages: KeyUsage[]): Promise<CryptoKey> =>
  crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    usages,
  );

/** HMAC-SHA256 over `${timestamp}.${body}`, hex encoded. */
export async function sign(secret: string, timestamp: string, body: string): Promise<string> {
  const key = await importKey(secret, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${body}`)));
}

/** Headers for a signed request. `body` is the exact string sent ('' for a GET). */
export async function signedHeaders(
  secret: string,
  body: string,
  now: number = Date.now(),
): Promise<Record<string, string>> {
  const timestamp = String(now);
  return {
    [HEADER_TIMESTAMP]: timestamp,
    [HEADER_SIGNATURE]: await sign(secret, timestamp, body),
    [HEADER_VERSION]: CONTRACT_VERSION,
  };
}

export type RejectReason =
  'missing-secret' | 'missing-headers' | 'version-mismatch' | 'stale-timestamp' | 'bad-signature';

export type Verification = { ok: true } | { ok: false; reason: RejectReason };

/** Checks version, timestamp age and signature (constant time). Never throws. */
export async function verifyRequest(options: {
  secret: string | undefined;
  headers: Pick<Headers, 'get'>;
  body: string;
  now?: number;
}): Promise<Verification> {
  const { secret, headers, body, now = Date.now() } = options;
  if (!secret || secret.length < 32) return { ok: false, reason: 'missing-secret' };
  const timestamp = headers.get(HEADER_TIMESTAMP);
  const signature = headers.get(HEADER_SIGNATURE);
  const version = headers.get(HEADER_VERSION);
  if (!timestamp || !signature || !version) return { ok: false, reason: 'missing-headers' };
  if (version !== CONTRACT_VERSION) return { ok: false, reason: 'version-mismatch' };
  const sentAt = /^\d{10,16}$/.test(timestamp) ? Number(timestamp) : NaN;
  if (!Number.isFinite(sentAt) || Math.abs(now - sentAt) > MAX_SKEW_MS) {
    return { ok: false, reason: 'stale-timestamp' };
  }
  const given = fromHex(signature);
  if (!given) return { ok: false, reason: 'bad-signature' };
  const key = await importKey(secret, ['verify']);
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    given,
    encoder.encode(`${timestamp}.${body}`),
  );
  return valid ? { ok: true } : { ok: false, reason: 'bad-signature' };
}
