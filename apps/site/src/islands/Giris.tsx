import { Loader2, MailCheck } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  PROVIDERS,
  SIGN_IN,
  enabledProviders,
  isNoAccount,
  redirectTo,
  type ProviderId,
} from '../lib/signin';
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

/** The one glass button of the window: the same clear pane as the bar and the footer. */
function GlassButton({
  loading,
  children,
  ...rest
}: { loading?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      aria-busy={loading || undefined}
      className="giris-btn glass glass--dark inline-flex min-h-[48px] w-full items-center justify-center gap-8 rounded-sm px-20 font-text text-[15px] font-semibold"
    >
      {loading && (
        <Loader2 aria-hidden="true" size={18} strokeWidth={1.75} className="animate-spin" />
      )}
      {children}
    </button>
  );
}

type Sent = { to: string; created: boolean };

/**
 * Single sign-in window (task 4B.8, feedback 12/12/2026): one e-mail field and one "Giriş yap"
 * button. The address is tried as a sign-in first; when there is no account yet, the account is
 * opened and the window says a confirmation mail went out. Providers that are switched on in
 * Supabase Auth show above the field in the same glass language.
 */
function Giris() {
  const [providers, setProviders] = useState<ProviderId[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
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
      setFailure('Bağlanılamadı. Yeniden dene ya da e-posta adresinle giriş yap.');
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
    const auth = (await signInClient()).auth;
    const options = { emailRedirectTo: redirectTo(window.location.origin) };
    // 1) sign in to an account that exists; 2) none yet: open it, the mail confirms it.
    let { error: e } = await auth.signInWithOtp({
      email: parsed.data,
      options: { ...options, shouldCreateUser: false },
    });
    let created = false;
    if (isNoAccount(e)) {
      created = true;
      ({ error: e } = await auth.signInWithOtp({
        email: parsed.data,
        options: { ...options, shouldCreateUser: true },
      }));
    }
    setBusy(null);
    if (e) {
      setFailure(
        /rate|seconds/i.test(e.message)
          ? 'Çok sık deneme yapıldı. Biraz bekleyip yeniden dene.'
          : 'Mail gönderilemedi. Bağlantını kontrol edip yeniden dene.',
      );
      return;
    }
    setSent({ to: parsed.data, created });
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  if (sent)
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="grid gap-16">
        <p className="m-0 flex items-center gap-8 font-display text-h4">
          <MailCheck aria-hidden="true" size={22} strokeWidth={1.75} />
          {sent.created ? SIGN_IN.newTitle : SIGN_IN.sentTitle}
        </p>
        <p className="m-0 text-body-m">
          <strong>{sent.to}</strong> {sent.created ? SIGN_IN.newBody : SIGN_IN.sentBody}
        </p>
        <p className="m-0 text-body-s text-ink-muted">{SIGN_IN.spamNote}</p>
        <button
          type="button"
          onClick={() => setSent(null)}
          className="justify-self-start bg-transparent p-0 text-body-s text-inherit underline underline-offset-4"
        >
          {SIGN_IN.retry}
        </button>
      </div>
    );

  return (
    <div className="grid gap-24">
      {providers && providers.length > 0 && (
        <ul className="m-0 grid list-none gap-12 p-0">
          {PROVIDERS.filter((p) => providers.includes(p.id)).map((p) => (
            <li key={p.id} className="flex items-center gap-12">
              <div className="min-w-0 flex-1">
                <GlassButton
                  type="button"
                  loading={busy === p.id}
                  disabled={busy !== null && busy !== p.id}
                  onClick={() => void withProvider(p.id)}
                >
                  {p.label}
                </GlassButton>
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
      <form noValidate onSubmit={withEmail} className="grid gap-16" aria-label="Giriş">
        <Input
          id="email"
          label="E-posta adresin"
          type="email"
          autoComplete="email"
          error={error ?? undefined}
          className="giris-field min-h-[48px] w-full rounded-sm px-16 font-text text-body-m"
        />
        <GlassButton type="submit" loading={busy === 'email'} disabled={busy !== null}>
          {SIGN_IN.submit}
        </GlassButton>
      </form>
      {failure && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {failure}
        </p>
      )}
      <p className="m-0 text-body-s text-ink-muted">
        {SIGN_IN.footer.split('KVKK aydınlatma metnini')[0]}
        <a href="/kvkk" className="underline underline-offset-4">
          KVKK aydınlatma metnini
        </a>
        {SIGN_IN.footer.split('KVKK aydınlatma metnini')[1]}
      </p>
    </div>
  );
}

export default withErrorBoundary(Giris);
