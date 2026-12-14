// Returns the summary data Yonetim pulls hourly. Signed POST with { version, since }.
import { createClient } from '@supabase/supabase-js';
import {
  CONTRACT_VERSION,
  pullBody,
  pullRequest,
} from '../../../packages/sync-contract/src/index.ts';
import { authenticate, json } from '../_shared/http.ts';
import { secretKey } from '../_shared/keys.ts';

const LIMIT = 5000;

Deno.serve(async (req) => {
  const auth = await authenticate(req);
  if ('error' in auth) return auth.error;

  let raw: unknown;
  try {
    raw = JSON.parse(auth.body);
  } catch {
    return json(400, { error: 'invalid-json' });
  }
  const request = pullRequest.safeParse(raw);
  if (!request.success) return json(400, { error: 'invalid-body' });
  const { since } = request.data;

  const apiKey = secretKey();
  if (!apiKey) return json(500, { error: 'not-configured' });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, apiKey, {
    auth: { persistSession: false },
  });
  const fail = (step: string, message: string) =>
    json(500, { error: 'read-failed', step, detail: message });
  const after = <T extends { gt: (c: string, v: string) => T }>(query: T): T =>
    since ? query.gt('updated_at', since) : query;

  const members = await db.from('profiles').select('id', { count: 'exact', head: true });
  if (members.error) return fail('member_count', members.error.message);

  const applications = await after(
    db
      .from('applications')
      .select('id, type, applicant_name, email, payload, status, created_at, updated_at')
      .order('updated_at')
      .limit(LIMIT),
  );
  if (applications.error) return fail('applications', applications.error.message);

  const progress = await after(
    db
      .from('startup_progress')
      .select(
        'current_stage, last_kpi_entry_at, overdue_step_count, next_deadline_at, reported_at, startups!inner(yonetim_org_id)',
      )
      .order('updated_at')
      .limit(LIMIT),
  );
  if (progress.error) return fail('startup_progress', progress.error.message);

  const referrals = await after(
    db
      .from('referrals')
      .select('yonetim_id, response, responded_at, status')
      .not('response', 'is', null)
      .order('updated_at')
      .limit(LIMIT),
  );
  if (referrals.error) return fail('referral_updates', referrals.error.message);

  const founding = await db.rpc('founding_pull', { p_since: since });
  if (founding.error) return fail('founding', founding.error.message);
  const { idea_submissions, founder_applications } = founding.data as {
    idea_submissions: unknown[];
    founder_applications: unknown[];
  };

  const followUps = await after(
    db
      .from('follow_ups')
      .select('yonetim_id, answers, answered_at')
      .not('answered_at', 'is', null)
      .order('updated_at')
      .limit(LIMIT),
  );
  if (followUps.error) return fail('follow_up_answers', followUps.error.message);

  const body = pullBody.safeParse({
    version: CONTRACT_VERSION,
    generated_at: new Date().toISOString(),
    member_count: members.count ?? 0,
    applications: applications.data,
    startup_progress: (progress.data ?? []).map(({ startups, ...rest }) => ({
      ...rest,
      yonetim_org_id: (startups as unknown as { yonetim_org_id: string }).yonetim_org_id,
    })),
    referral_updates: (referrals.data ?? []).map((r) => ({
      ...r,
      responded_at: new Date(r.responded_at as string).toISOString(),
    })),
    // Request counts arrive with the support requests (task 6.5).
    request_counts: [],
    idea_submissions,
    founder_applications,
    follow_up_answers: (followUps.data ?? []).map((f) => ({
      ...f,
      answered_at: new Date(f.answered_at as string).toISOString(),
    })),
  });
  // Never send something the contract does not describe.
  if (!body.success) return json(500, { error: 'contract-violation' });
  return json(200, body.data);
});
