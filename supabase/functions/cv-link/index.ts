// Gives Yonetim a five-minute link to one founder application's CV (task 4B.7). The CV stays in
// the private "cv" bucket; the request is signed with SYNC_SECRET like sync-in and sync-out, so
// only Yonetim's server side can ask. The link is never stored.
import { createClient } from '@supabase/supabase-js';
import { cvLinkRequest, cvLinkResponse } from '../../../packages/sync-contract/src/index.ts';
import { authenticate, json } from '../_shared/http.ts';
import { secretKey } from '../_shared/keys.ts';

const EXPIRES_IN = 300;

Deno.serve(async (req) => {
  const auth = await authenticate(req);
  if ('error' in auth) return auth.error;

  let raw: unknown;
  try {
    raw = JSON.parse(auth.body);
  } catch {
    return json(400, { error: 'invalid-json' });
  }
  const request = cvLinkRequest.safeParse(raw);
  if (!request.success) return json(400, { error: 'invalid-body' });

  const apiKey = secretKey();
  if (!apiKey) return json(500, { error: 'not-configured' });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, apiKey, {
    auth: { persistSession: false },
  });

  const { data, error } = await db
    .from('founder_applications')
    .select('cv_path')
    .eq('id', request.data.application_id)
    .maybeSingle();
  if (error) return json(500, { error: 'read-failed' });
  if (!data?.cv_path) return json(404, { error: 'no-cv' });

  const signed = await db.storage.from('cv').createSignedUrl(data.cv_path, EXPIRES_IN);
  if (signed.error || !signed.data) return json(404, { error: 'no-cv' });

  const body = cvLinkResponse.safeParse({ url: signed.data.signedUrl, expires_in: EXPIRES_IN });
  if (!body.success) return json(500, { error: 'contract-violation' });
  return json(200, body.data);
});
