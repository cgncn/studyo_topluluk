import { Button } from '@topluluk/ui';
import { useRef, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { browserClient } from '../lib/browser';
import { SIGN_IN, parseInterests } from '../lib/signin';
import { Input } from './fields';

const schema = z.object({
  full_name: z.string().trim().min(2, 'Adını ve soyadını yaz.').max(120, 'En fazla 120 karakter.'),
  headline: z.string().trim().max(120, 'En fazla 120 karakter.'),
  interests: z
    .array(z.string().max(60, 'Her ilgi alanı en fazla 60 karakter.'))
    .max(20, 'En fazla 20 ilgi alanı.'),
  kvkk: z.literal(true, { error: 'Hesabını tamamlamak için KVKK onayı gerekir.' }),
});

interface Props {
  fullName: string | null;
  headline: string | null;
  onDone: () => void;
}

/** First sign-in (task 4B.8): name, headline, interests and KVKK consent, then the profile. */
export default function Karsilama({ fullName, headline, onDone }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const data = new FormData(event.currentTarget);
    const parsed = schema.safeParse({
      full_name: String(data.get('full_name') ?? ''),
      headline: String(data.get('headline') ?? ''),
      interests: parseInterests(String(data.get('interests') ?? '')),
      kvkk: data.get('kvkk') === 'on',
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${String(parsed.error.issues[0]?.path[0])}"]`)
        ?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    const { error } = await browserClient().rpc('complete_onboarding', {
      p_full_name: parsed.data.full_name,
      p_headline: parsed.data.headline,
      p_interests: parsed.data.interests,
      p_kvkk: true,
    });
    setSending(false);
    if (error) {
      setFailure('Kaydedilemedi. Yeniden dene.');
      return;
    }
    onDone();
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="grid gap-20"
      aria-labelledby="karsilama-baslik"
    >
      <h2 id="karsilama-baslik" className="m-0 font-display text-h3 text-ink">
        {SIGN_IN.title}
      </h2>
      <Input
        id="full_name"
        label="Adın ve soyadın"
        autoComplete="name"
        defaultValue={fullName ?? ''}
        error={errors.full_name}
      />
      <Input
        id="headline"
        label="Başlık (isteğe bağlı)"
        hint="Örnek: Yazılım geliştirici, öğrenci"
        defaultValue={headline ?? ''}
        error={errors.headline}
      />
      <Input
        id="interests"
        label="İlgi alanların (isteğe bağlı)"
        hint="Virgülle ayır. Örnek: yazılım, tarım, tasarım"
        error={errors.interests}
      />
      <div className="grid gap-8">
        <label className="flex min-h-[44px] items-start gap-12 text-body-m text-ink">
          <input
            type="checkbox"
            name="kvkk"
            aria-invalid={errors.kvkk ? true : undefined}
            aria-describedby={errors.kvkk ? 'kvkk-error' : undefined}
            className="mt-4 h-[20px] w-[20px] flex-none accent-brand"
          />
          <span>
            <a href="/kvkk">KVKK aydınlatma metnini</a> okudum; üyeliğim için kişisel verilerimin
            işlenmesine açık rıza veriyorum.
          </span>
        </label>
        {errors.kvkk && (
          <p id="kvkk-error" className="m-0 text-caption text-error">
            {errors.kvkk}
          </p>
        )}
      </div>
      <p className="m-0 text-body-s text-ink-muted">{SIGN_IN.welcomeNote}</p>
      {failure && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {failure}
        </p>
      )}
      <div>
        <Button type="submit" variant="glass" loading={sending}>
          Devam et
        </Button>
      </div>
    </form>
  );
}
