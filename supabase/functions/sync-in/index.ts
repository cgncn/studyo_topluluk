// Receives a signed push from Yonetim and writes the pub_ tables, startups, referrals and decisions.
// Auth is the HMAC signature (verify_jwt is off for this function); it writes with the secret API key.
import { createClient } from '@supabase/supabase-js';
import { pushBody } from '../../../packages/sync-contract/src/index.ts';
import { authenticate, json } from '../_shared/http.ts';
import { secretKey } from '../_shared/keys.ts';

type Row = Record<string, unknown>;

Deno.serve(async (req) => {
  const auth = await authenticate(req);
  if ('error' in auth) return auth.error;

  let raw: unknown;
  try {
    raw = JSON.parse(auth.body);
  } catch {
    return json(400, { error: 'invalid-json' });
  }
  const parsed = pushBody.safeParse(raw);
  if (!parsed.success) {
    return json(400, {
      error: 'invalid-body',
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), code: i.code })),
    });
  }
  const push = parsed.data;

  const apiKey = secretKey();
  if (!apiKey) return json(500, { error: 'not-configured' });
  const db = createClient(Deno.env.get('SUPABASE_URL')!, apiKey, {
    auth: { persistSession: false },
  });
  const counts: Record<string, number> = {};
  const fail = (step: string, error: { message: string }) =>
    json(500, { error: 'write-failed', step, detail: error.message, counts });

  // Upsert the full set by its Yonetim id, then delete what is no longer in it.
  async function mirror(table: string, key: string, rows: Row[]): Promise<Response | null> {
    if (rows.length > 0) {
      const { error } = await db.from(table).upsert(rows, { onConflict: key });
      if (error) return fail(table, error);
    }
    const keep = rows.map((r) => r[key] as string);
    let del = db.from(table).delete();
    del = keep.length > 0 ? del.not(key, 'in', `(${keep.join(',')})`) : del.not(key, 'is', null);
    const { error } = await del;
    if (error) return fail(`${table}:delete`, error);
    counts[table] = rows.length;
    return null;
  }

  /** Fetches a photo from Yonetim's signed link and stores it; returns an error text or null. */
  async function copyPhoto(url: string, path: string): Promise<string | null> {
    let response: Response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(20_000), redirect: 'error' });
    } catch (error) {
      return error instanceof Error ? error.message : 'fetch failed';
    }
    const type = (response.headers.get('content-type') ?? '').split(';')[0]!.trim();
    if (!response.ok) return `photo answered ${response.status}`;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return `not an image: ${type}`;
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > 5 * 1024 * 1024) return 'photo larger than 5 MB';
    const { error } = await db.storage
      .from('iz')
      .upload(path, bytes, { contentType: type, upsert: true, cacheControl: '31536000' });
    return error ? error.message : null;
  }

  const sets: [string, string, Row[] | undefined][] = [
    ['pub_projects', 'yonetim_id', push.projects],
    ['pub_events', 'yonetim_id', push.events],
    ['pub_news', 'yonetim_id', push.news],
    ['pub_startups', 'yonetim_org_id', push.listings],
    ['pub_investments', 'yonetim_id', push.investments],
    ['pub_library_projects', 'yonetim_id', push.library_projects],
  ];
  for (const [table, key, rows] of sets) {
    if (!rows) continue;
    const failed = await mirror(table, key, rows);
    if (failed) return failed;
  }

  // İz duvarı (4B.12): copy each photo once into the public "iz" bucket, then mirror the rows
  // and remove photos that no entry uses any more.
  if (push.iz_wall) {
    const { data: before, error: readError } = await db
      .from('pub_iz_wall')
      .select('yonetim_id, photo_path');
    if (readError) return fail('pub_iz_wall', readError);
    const had = new Map(
      (before ?? []).map((r) => [r.yonetim_id as string, r.photo_path as string]),
    );
    const rows: Row[] = [];
    for (const { photo_key, photo_url, ...entry } of push.iz_wall) {
      const photo_path = `${entry.yonetim_id}/${photo_key}`;
      if (had.get(entry.yonetim_id) !== photo_path) {
        const copied = await copyPhoto(photo_url, photo_path);
        if (copied)
          return json(502, {
            error: 'photo-failed',
            step: entry.yonetim_id,
            detail: copied,
            counts,
          });
      }
      // Story fields are optional in the contract; a missing one is stored empty.
      rows.push({
        ...entry,
        sector: entry.sector ?? null,
        story: entry.story ?? null,
        milestones: entry.milestones ?? [],
        photo_path,
      });
    }
    const failed = await mirror('pub_iz_wall', 'yonetim_id', rows);
    if (failed) return failed;
    const used = new Set(rows.map((r) => r.photo_path as string));
    const stale = [...had.values()].filter((path) => !used.has(path));
    if (stale.length > 0) await db.storage.from('iz').remove(stale);
  }

  if (push.investment_totals) {
    const { data, error } = await db.from('pub_investment_totals').select('id').limit(1);
    if (error) return fail('pub_investment_totals', error);
    const write = data?.[0]
      ? db.from('pub_investment_totals').update(push.investment_totals).eq('id', data[0].id)
      : db.from('pub_investment_totals').insert(push.investment_totals);
    const { error: writeError } = await write;
    if (writeError) return fail('pub_investment_totals', writeError);
    counts.pub_investment_totals = 1;
  }

  if (push.startups?.length) {
    const { error } = await db.from('startups').upsert(
      push.startups.map((s) => {
        const row: Partial<typeof s> = { ...s };
        delete row.invite_emails;
        return row;
      }),
      { onConflict: 'yonetim_org_id' },
    );
    if (error) return fail('startups', error);
    counts.startups = push.startups.length;

    // Startup panel (6.2): the invited addresses of every open panel that sent its list.
    const listed = push.startups.filter((s) => s.panel_enabled && s.invite_emails);
    if (listed.length > 0) {
      const { data: ids, error: idError } = await db
        .from('startups')
        .select('id, yonetim_org_id')
        .in(
          'yonetim_org_id',
          listed.map((s) => s.yonetim_org_id),
        );
      if (idError) return fail('startup_invites:startups', idError);
      const byOrg = new Map((ids ?? []).map((s) => [s.yonetim_org_id as string, s.id as string]));
      for (const s of listed) {
        const startupId = byOrg.get(s.yonetim_org_id)!;
        const emails = [...new Set(s.invite_emails)];
        if (emails.length > 0) {
          const { error: upsertError } = await db.from('startup_invites').upsert(
            emails.map((email) => ({ startup_id: startupId, email })),
            { onConflict: 'startup_id,email', ignoreDuplicates: true },
          );
          if (upsertError) return fail('startup_invites', upsertError);
        }
        let gone = db.from('startup_invites').delete().eq('startup_id', startupId);
        if (emails.length > 0)
          gone = gone.not('email', 'in', `(${emails.map((e) => `"${e}"`).join(',')})`);
        const { error: deleteError } = await gone;
        if (deleteError) return fail('startup_invites:delete', deleteError);
      }
    }

    // Roles follow the lists; addresses without an account get the invitation e-mail once.
    const { data: pending, error: applyError } = await db.rpc('apply_startup_invites');
    if (applyError) return fail('startup_invites:apply', applyError);
    const redirectTo = Deno.env.get('PANEL_URL') || undefined;
    let sent = 0;
    for (const invite of (pending ?? []) as { invite_id: string; email: string }[]) {
      const { error: inviteError } = await db.auth.admin.inviteUserByEmail(invite.email, {
        redirectTo,
      });
      await db
        .from('startup_invites')
        .update(
          inviteError
            ? { last_error: inviteError.message.slice(0, 500) }
            : { invited_at: new Date().toISOString(), last_error: null },
        )
        .eq('id', invite.invite_id);
      if (!inviteError) sent += 1;
    }
    counts.startup_invites_sent = sent;
  }

  if (push.referrals?.length) {
    const orgIds = [...new Set(push.referrals.map((r) => r.yonetim_org_id))];
    const { data, error } = await db
      .from('startups')
      .select('id, yonetim_org_id')
      .in('yonetim_org_id', orgIds);
    if (error) return fail('referrals:startups', error);
    const byOrg = new Map((data ?? []).map((s) => [s.yonetim_org_id as string, s.id as string]));
    const unknown = orgIds.filter((id) => !byOrg.has(id));
    if (unknown.length > 0)
      return json(422, { error: 'unknown-startup', yonetim_org_ids: unknown, counts });
    const rows = push.referrals.map(({ yonetim_org_id, ...r }) => ({
      ...r,
      startup_id: byOrg.get(yonetim_org_id),
    }));
    const { error: upsertError } = await db
      .from('referrals')
      .upsert(rows, { onConflict: 'yonetim_id' });
    if (upsertError) return fail('referrals', upsertError);
    counts.referrals = rows.length;
  }

  for (const decision of push.application_decisions ?? []) {
    const { error } = await db
      .from('applications')
      .update({ status: decision.status })
      .eq('id', decision.application_id);
    if (error) return fail('application_decisions', error);
    counts.application_decisions = (counts.application_decisions ?? 0) + 1;
  }

  // Status of members' ideas and founder applications (4B.7); unknown ids are ignored.
  for (const d of push.founding_decisions ?? []) {
    const table = d.kind === 'idea' ? 'idea_submissions' : 'founder_applications';
    const { error } = await db.from(table).update({ status: d.status }).eq('id', d.id);
    if (error) return fail('founding_decisions', error);
    counts.founding_decisions = (counts.founding_decisions ?? 0) + 1;
  }

  // Ek bilgi (12/12/2026): the push carries every open question. An answered one is never
  // overwritten; an open one Yönetim took back is removed.
  if (push.follow_ups) {
    const ids = push.follow_ups.map((f) => f.yonetim_id);
    const { data: answered, error } = await db
      .from('follow_ups')
      .select('yonetim_id')
      .not('answered_at', 'is', null);
    if (error) return fail('follow_ups', error);
    const closed = new Set((answered ?? []).map((r) => r.yonetim_id as string));
    const rows = push.follow_ups.filter((f) => !closed.has(f.yonetim_id));
    if (rows.length > 0) {
      const { error: upsertError } = await db
        .from('follow_ups')
        .upsert(rows, { onConflict: 'yonetim_id' });
      if (upsertError) return fail('follow_ups', upsertError);
    }
    let gone = db.from('follow_ups').delete().is('answered_at', null);
    if (ids.length > 0) gone = gone.not('yonetim_id', 'in', `(${ids.join(',')})`);
    const { error: deleteError } = await gone;
    if (deleteError) return fail('follow_ups:delete', deleteError);
    counts.follow_ups = rows.length;
  }

  return json(200, { ok: true, counts });
});
