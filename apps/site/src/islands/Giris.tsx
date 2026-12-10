import { Button } from '@topluluk/ui';
import { MailCheck } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PROVIDERS, SIGN_IN, enabledProviders, redirectTo, type ProviderId } from '../lib/signin';
import { Input } from './fields';
import { withErrorBoundary } from './ErrorBoundary';

/** The Supabase client loads only when a sign-in starts, keeping the first screen light (4B.6). */
const signInClient = () => import('../lib/browser').then((m) => m.browserClient());

/** zod loads on submit too. */
const parseEmail = (value: string) =>
  import('zod').then(({ z }) =>
    z.email({ error: 'Geçerli bir e-posta adresi yaz.' }).max(320).safeParse(value),
  );

/** A loose, hand-drawn arrow pointing left at the GitHub button (design system: human arrow). */
function HandArrow() {
  return (
    <svg
      aria-hidden="true"
      width="56"
      height="28"
      viewBox="0 0 56 28"
      fill="none"
      className="flex-none text-brand"
    >
      <path
        d="M54 20c-9 4-22 5-33-1-6-3-10-7-13-12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M3 11c1.5-2.8 3-5.4 5-7.5M3 11c3 .3 6 .1 9-.8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Single sign-in window (task 4B.8): providers that are switched on, then the e-mail link. */
function Giris() {
  const [providers, setProviders] = useState<ProviderId[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const url = import.meta.env.PUBLIC_SUPABASE_URL;
    const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      setProviders([]);
      return;
    }
    void fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => setProviders(enabledProviders(s)))
      .catch(() => setProviders([]));
  }, []);

  const withProvider = async (provider: ProviderId) => {
    setFailure(null);
    setBusy(provider);
    const { error: e } = await (
      await signInClient()
    ).auth.signInWithOAuth({
      provider,
      options: { redirectTo: redirectTo(window.location.origin) },
    });
    if (e) {
      setBusy(null);
      setFailure('Bağlanılamadı. Yeniden dene ya da e-posta bağlantısını kullan.');
    }
  };

  const withEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const form = event.currentTarget;
    const parsed = await parseEmail(String(new FormData(form).get('email') ?? '').trim());
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Geçerli bir e-posta adresi yaz.');
      form.querySelector<HTMLInputElement>('[name="email"]')?.focus();
      return;
    }
    setError(null);
    setBusy('email');
    const { error: e } = await (
      await signInClient()
    ).auth.signInWithOtp({
      email: parsed.data,
      options: { emailRedirectTo: redirectTo(window.location.origin), shouldCreateUser: true },
    });
    setBusy(null);
    if (e) {
      setFailure(
        /rate|seconds/i.test(e.message)
          ? 'Çok sık deneme yapıldı. Biraz bekleyip yeniden dene.'
          : 'Bağlantı gönderilemedi. Bağlantını kontrol edip yeniden dene.',
      );
      return;
    }
    setSentTo(parsed.data);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  if (sentTo)
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="grid gap-12 rounded-md bg-success-bg p-24 text-success"
      >
        <p className="m-0 flex items-center gap-8 font-display text-h4">
          <MailCheck aria-hidden="true" size={22} strokeWidth={1.75} /> E-postanı kontrol et
        </p>
        <p className="m-0 text-body-m text-ink">
          <strong>{sentTo}</strong> adresine bir giriş bağlantısı gönderdik. Gelmediyse gereksiz
          klasörüne bak.
        </p>
      </div>
    );

  return (
    <div className="grid gap-24">
      {providers && providers.length > 0 && (
        <ul className="m-0 grid list-none gap-12 p-0">
          {PROVIDERS.filter((p) => providers.includes(p.id)).map((p) => (
            <li key={p.id} className="flex items-center gap-12">
              <div className="min-w-0 flex-1 [&>button]:w-full">
                <Button
                  type="button"
                  variant="secondary"
                  loading={busy === p.id}
                  disabled={busy !== null && busy !== p.id}
                  onClick={() => void withProvider(p.id)}
                >
                  {p.label}
                </Button>
              </div>
              {p.id === 'github' && (
                <span className="hidden items-center gap-4 font-text text-body-s italic text-ink-muted tablet:flex">
                  <HandArrow />
                  {SIGN_IN.githubNote}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <form noValidate onSubmit={withEmail} className="grid gap-16" aria-label="E-posta ile giriş">
        <Input
          id="email"
          label="E-posta adresin"
          type="email"
          autoComplete="email"
          error={error ?? undefined}
        />
        <div className="[&>button]:w-full">
          <Button type="submit" loading={busy === 'email'}>
            {SIGN_IN.email}
          </Button>
        </div>
      </form>
      {failure && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {failure}
        </p>
      )}
      <p className="m-0 text-body-s text-ink-muted">
        {SIGN_IN.footer.split('KVKK aydınlatma metnini')[0]}
        <a href="/kvkk">KVKK aydınlatma metnini</a>
        {SIGN_IN.footer.split('KVKK aydınlatma metnini')[1]}
      </p>
    </div>
  );
}

export default withErrorBoundary(Giris);
