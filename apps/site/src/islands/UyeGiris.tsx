import { Button } from '@topluluk/ui';
import { signInSchema, signUpSchema } from '@topluluk/shared';
import { MailCheck } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import { Input } from './fields';

type Mode = 'signup' | 'signin';
type Errors = Partial<Record<string, string>>;

/** Magic-link sign up and sign in (task 4.7). Sign-up needs the KVKK consent box. */
export default function UyeGiris() {
  const [mode, setMode] = useState<Mode>('signup');
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const data = new FormData(event.currentTarget);
    const raw = { ...Object.fromEntries(data.entries()), consent: data.get('consent') === 'on' };
    const parsed = mode === 'signup' ? signUpSchema.safeParse(raw) : signInSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      const first = String(parsed.error.issues[0]?.path[0]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    const email = parsed.data.email;
    const { error } = await browserClient().auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/profil`,
        shouldCreateUser: mode === 'signup',
        data:
          mode === 'signup' && 'full_name' in parsed.data
            ? { full_name: parsed.data.full_name, kvkk_consent: 'true' }
            : undefined,
      },
    });
    setSending(false);
    if (error) {
      const notFound = /signups not allowed|not found|user not found/i.test(error.message);
      setFailure(
        notFound
          ? 'Bu adresle bir üyelik bulunamadı. "Üye ol" seçeneğiyle kaydolabilirsin.'
          : /rate|seconds/i.test(error.message)
            ? 'Çok sık deneme yapıldı. Biraz bekleyip yeniden dene.'
            : 'Bağlantı gönderilemedi. Bağlantını kontrol edip yeniden dene.',
      );
      return;
    }
    setSentTo(email);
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
          <strong>{sentTo}</strong> adresine bir giriş bağlantısı gönderdik. Bağlantıya tıklayınca
          profil sayfana gelirsin. Gelmediyse gereksiz klasörüne bak.
        </p>
      </div>
    );

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="relative grid gap-20"
      aria-label={mode === 'signup' ? 'Üye ol' : 'Giriş yap'}
    >
      <fieldset className="m-0 flex flex-wrap gap-24 border-0 p-0">
        <legend className="mb-8 text-label text-ink">Ne yapmak istiyorsun?</legend>
        {(
          [
            ['signup', 'Üye ol'],
            ['signin', 'Giriş yap'],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex min-h-[44px] items-center gap-12 text-body-m text-ink">
            <input
              type="radio"
              name="mode"
              value={value}
              checked={mode === value}
              onChange={() => {
                setMode(value);
                setErrors({});
                setFailure(null);
              }}
              className="h-[20px] w-[20px] accent-brand"
            />
            {label}
          </label>
        ))}
      </fieldset>

      {mode === 'signup' && (
        <Input
          id="full_name"
          label="Adın ve soyadın"
          autoComplete="name"
          error={errors.full_name}
        />
      )}
      <Input
        id="email"
        label="E-posta adresin"
        type="email"
        autoComplete="email"
        hint="Şifre yok: bu adrese tek kullanımlık bir giriş bağlantısı göndeririz."
        error={errors.email}
      />

      {mode === 'signup' && (
        <>
          <p className="m-0 text-body-s text-ink-muted">
            Kişisel verilerin <a href="/kvkk">KVKK aydınlatma metninde</a> anlatıldığı şekilde
            işlenir. Profilin sen açmadıkça herkese görünmez; e-posta adresin hiçbir zaman görünmez.
          </p>
          <div className="grid gap-8">
            <label className="flex min-h-[44px] items-start gap-12 text-body-m text-ink">
              <input
                type="checkbox"
                name="consent"
                id="consent"
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
                className="mt-4 h-[20px] w-[20px] flex-none accent-brand"
              />
              <span>Üyeliğim için kişisel verilerimin işlenmesine açık rıza veriyorum.</span>
            </label>
            {errors.consent && (
              <p id="consent-error" className="m-0 text-caption text-error">
                {errors.consent}
              </p>
            )}
          </div>
        </>
      )}

      {failure && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {failure}
        </p>
      )}
      <div>
        <Button type="submit" loading={sending}>
          {mode === 'signup' ? 'Üye ol' : 'Giriş bağlantısı gönder'}
        </Button>
      </div>
    </form>
  );
}
