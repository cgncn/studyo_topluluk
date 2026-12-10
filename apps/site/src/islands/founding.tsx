import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { browserClient } from '../lib/browser';
import { accountHref } from '../lib/next';

/** Shared parts of the Kuruluş forms (task 4B.7). */

/** undefined while loading, null when signed out. */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const db = browserClient();
    void db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

/** Whether the forms accept submissions (founding_settings.forms_open); undefined while loading. */
export function useFormsOpen(): boolean | undefined {
  const [open, setOpen] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    void browserClient()
      .from('founding_settings')
      .select('forms_open')
      .maybeSingle()
      .then(({ data }) => setOpen(Boolean(data?.forms_open)));
  }, []);
  return open;
}

export function Gate({
  session,
  open,
  action,
}: {
  session: Session | null | undefined;
  open: boolean | undefined;
  action: string;
}) {
  if (session === undefined || open === undefined)
    return <p className="m-0 text-ink-muted">Yükleniyor…</p>;
  if (!open)
    return (
      <p role="status" className="m-0 rounded-sm bg-surface-subtle p-16 text-body-m text-ink">
        Başvurular şu an kapalı.
      </p>
    );
  return (
    <p className="m-0">
      {action} için{' '}
      <a href={accountHref(`${location.pathname}${location.search}`)}>
        hesap oluştur ya da giriş yap
      </a>
      .
    </p>
  );
}

interface ConsentProps {
  errors: Partial<Record<string, string>>;
}

/** Mandatory KVKK and terms checkboxes. */
export function Consents({ errors }: ConsentProps) {
  const box = (name: 'kvkk' | 'terms', label: React.ReactNode) => (
    <div className="grid gap-8">
      <label className="flex min-h-[44px] items-start gap-12 text-body-m text-ink">
        <input
          type="checkbox"
          name={name}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
          className="mt-4 h-[20px] w-[20px] flex-none accent-brand"
        />
        <span>{label}</span>
      </label>
      {errors[name] && (
        <p id={`${name}-error`} className="m-0 text-caption text-error">
          {errors[name]}
        </p>
      )}
    </div>
  );
  return (
    <>
      {box(
        'kvkk',
        <>
          <a href="/kvkk">KVKK aydınlatma metnini</a> okudum; kişisel verilerimin bu başvuru için
          işlenmesine açık rıza veriyorum.
        </>,
      )}
      {box(
        'terms',
        <>
          <a href="/kullanim-sartlari#kurulus">Gizlilik ve fikri haklar şartlarını</a> okudum ve
          kabul ediyorum.
        </>,
      )}
    </>
  );
}

export const firstErrors = (
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
) => {
  const next: Record<string, string> = {};
  for (const issue of issues) next[String(issue.path[0])] ??= issue.message;
  return next;
};
