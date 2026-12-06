import { verifyRequest } from '../../../packages/sync-contract/src/index.ts';

export const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/**
 * Shared entry check of sync-in and sync-out: POST only, then version, timestamp and HMAC
 * signature over the raw body. Returns the raw body, or a ready error response.
 */
export async function authenticate(req: Request): Promise<{ body: string } | { error: Response }> {
  if (req.method !== 'POST') return { error: json(405, { error: 'method-not-allowed' }) };
  const body = await req.text();
  const result = await verifyRequest({
    secret: Deno.env.get('SYNC_SECRET'),
    headers: req.headers,
    body,
  });
  if (!result.ok) {
    return {
      error: json(result.reason === 'missing-secret' ? 500 : 401, { error: result.reason }),
    };
  }
  return { body };
}
