import { Button } from '@topluluk/ui';
import {
  SUBMIT_ERRORS,
  STARTUP_STAGES,
  startupApplicationSchema,
  toSubmission,
} from '@topluluk/shared';
import { CheckCircle2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import { Honeypot, Input, SelectField, TextArea, dbMessage } from './fields';
import { withErrorBoundary } from './ErrorBoundary';

type Errors = Partial<Record<string, string>>;

function BasvuruForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const data = new FormData(event.currentTarget);
    const raw = Object.fromEntries(data.entries());
    const parsed = startupApplicationSchema.safeParse({
      ...raw,
      consent: data.get('consent') === 'on',
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      const first = parsed.error.issues[0]?.path[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${String(first)}"]`)?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    const sub = toSubmission(parsed.data);
    const { data: tracking, error } = await browserClient().rpc('submit_application', {
      p_type: 'startup',
      p_applicant_name: sub.applicant_name,
      p_email: sub.email,
      p_payload: sub.payload,
      p_consent: sub.consent,
      p_honeypot: String(data.get('hp_website') ?? ''),
    });
    setSending(false);
    if (error) {
      setFailure(dbMessage(error.message, SUBMIT_ERRORS));
      return;
    }
    setCode(String(tracking));
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  if (code)
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="grid gap-12 rounded-md bg-success-bg p-24 text-success"
      >
        <p className="m-0 flex items-center gap-8 text-h4 font-display">
          <CheckCircle2 aria-hidden="true" size={22} strokeWidth={1.75} /> Başvurun alındı
        </p>
        <p className="m-0 text-body-m text-ink">
          Durum takip kodun: <strong className="font-mono text-h4 tracking-[0.08em]">{code}</strong>
        </p>
        <p className="m-0 text-body-s text-ink">
          Bu kodu sakla. Başvurunun durumunu{' '}
          <a href={`/basvuru-durumu?kod=${code}`}>başvuru durumu sayfasında</a> görebilirsin.
        </p>
      </div>
    );

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="relative grid gap-20"
      aria-label="Girişim başvuru formu"
    >
      <Input
        id="applicant_name"
        label="Adın ve soyadın"
        autoComplete="name"
        error={errors.applicant_name}
      />
      <Input
        id="email"
        label="E-posta adresin"
        type="email"
        autoComplete="email"
        error={errors.email}
      />
      <Input id="startup_name" label="Girişimin adı" error={errors.startup_name} />
      <Input
        id="sector"
        label="Sektör"
        hint="Örnek: yazılım, sağlık, tarım"
        error={errors.sector}
      />
      <SelectField id="stage" label="Aşama" options={STARTUP_STAGES} error={errors.stage} />
      <Input
        id="team_size"
        label="Ekipte kaç kişisiniz?"
        type="number"
        min={1}
        max={500}
        inputMode="numeric"
        error={errors.team_size}
      />
      <TextArea
        id="description"
        label="Girişimini anlat"
        hint="Hangi sorunu çözüyorsun, kimin için, şu an neredesin? En az 50 karakter."
        error={errors.description}
      />
      <Input
        id="website"
        label="Web sitesi (isteğe bağlı)"
        type="url"
        placeholder="https://"
        error={errors.website}
      />
      <Honeypot />
      <p className="m-0 text-body-s text-ink-muted">
        Kişisel verilerin <a href="/kvkk">KVKK aydınlatma metninde</a> anlatıldığı şekilde işlenir.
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
          <span>
            Başvurumun değerlendirilmesi için kişisel verilerimin işlenmesine açık rıza veriyorum.
          </span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="m-0 text-caption text-error">
            {errors.consent}
          </p>
        )}
      </div>
      {failure && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {failure}
        </p>
      )}
      <div>
        <Button type="submit" variant="glass" loading={sending}>
          Başvuruyu gönder
        </Button>
      </div>
    </form>
  );
}

export default withErrorBoundary(BasvuruForm);
