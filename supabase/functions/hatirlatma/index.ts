// Daily reminders of the startup panel (task 6.3): KPIs on the 1st of the month, milestones 7
// and 1 days before their date. Called by Supabase Cron with the Vault token. Each sent e-mail is
// logged under its key, so a repeated run sends nothing twice. Also refreshes the overdue counts
// that go to Yönetim. Without RESEND_API_KEY it only logs (local stacks) or refuses (hosted).
import { createClient } from '@supabase/supabase-js';
import { json } from '../_shared/http.ts';
import { secretKey } from '../_shared/keys.ts';
import { buildEmail, istanbulDay, type DueReminder } from './template.ts';

const LOCAL_HOSTS = new Set(['kong', 'localhost', '127.0.0.1', 'host.docker.internal']);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method-not-allowed' });
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const apiKey = secretKey();
  if (!apiKey) return json(500, { error: 'not-configured' });
  const db = createClient(supabaseUrl, apiKey, { auth: { persistSession: false } });

  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, '');
  const { data: isCron } = await db.rpc('check_hatirlatma_token', { candidate: token });
  if (isCron !== true) return json(401, { error: 'unauthorized' });

  const local = LOCAL_HOSTS.has(new URL(supabaseUrl).hostname);
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('RESEND_FROM');
  const panelUrl = Deno.env.get('PANEL_URL');
  if (!resendKey && !local)
    return json(500, { error: 'not-configured', missing: 'RESEND_API_KEY' });
  if (resendKey && !from) return json(500, { error: 'not-configured', missing: 'RESEND_FROM' });
  if (!panelUrl && !local) return json(500, { error: 'not-configured', missing: 'PANEL_URL' });

  await db.rpc('refresh_all_startup_progress');

  const today = istanbulDay(new Date());
  const { data, error } = await db.rpc('panel_reminders_due', { p_day: today });
  if (error) return json(500, { error: 'read-failed', detail: error.message });

  let sent = 0;
  let failed = 0;
  for (const r of (data ?? []) as DueReminder[]) {
    const email = buildEmail(r, panelUrl ?? 'http://localhost:5173', today);
    const log = (status: 'sent' | 'failed' | 'logged', err: string | null = null) =>
      db
        .from('panel_reminder_log')
        .upsert(
          { key: r.key, email: r.email, kind: r.kind, status, error: err },
          { onConflict: 'key' },
        );
    if (!resendKey) {
      console.log(`[hatirlatma] log only: to=${email.to} subject=${email.subject}`);
      await log('logged');
      sent++;
      continue;
    }
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${resendKey}`,
          'content-type': 'application/json',
          'idempotency-key': r.key.slice(0, 256),
        },
        body: JSON.stringify({
          from,
          to: [email.to],
          subject: email.subject,
          text: email.text,
          html: email.html,
        }),
      });
      if (!response.ok)
        throw new Error(`resend ${response.status}: ${(await response.text()).slice(0, 300)}`);
      await log('sent');
      sent++;
    } catch (e) {
      await log('failed', e instanceof Error ? e.message : String(e));
      failed++;
    }
    await sleep(600); // Resend allows about two requests a second
  }
  return json(200, { day: today, due: data?.length ?? 0, sent, failed });
});
