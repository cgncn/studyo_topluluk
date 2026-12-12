import { Button } from '@topluluk/ui';
import { CheckCircle2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import { FOUNDING_ERRORS, TIME_OPTIONS, ideaSchema } from '../lib/founding';
import { Input, SelectField, TextArea, dbMessage } from './fields';
import { Consents, Gate, firstErrors, useFormsOpen, useSession } from './founding';
import { withErrorBoundary } from './ErrorBoundary';

interface Props {
  note: string;
  submit: string;
}

/** Kuruluş, tab 2: a signed-in member sends an idea; only the Stüdyo team sees it. */
function FikirForm({ note, submit: submitLabel }: Props) {
  const session = useSession();
  const open = useFormsOpen();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  if (!session || !open) return <Gate session={session} open={open} action="Fikrini göndermek" />;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const data = new FormData(event.currentTarget);
    const parsed = ideaSchema.safeParse({
      ...Object.fromEntries(data.entries()),
      kvkk: data.get('kvkk') === 'on',
      terms: data.get('terms') === 'on',
    });
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      const first = String(parsed.error.issues[0]?.path[0]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    const d = parsed.data;
    const now = new Date().toISOString();
    const { error } = await browserClient()
      .from('idea_submissions')
      .insert({
        title: d.title,
        problem: d.problem,
        audience: d.audience,
        sector: d.sector || null,
        current_state: d.current_state,
        owner_role: d.owner_role,
        time_commitment: d.time_commitment,
        kvkk_consent_at: now,
        terms_accepted_at: now,
      });
    setSending(false);
    if (error) {
      setFailure(dbMessage(error.message, FOUNDING_ERRORS));
      return;
    }
    setDone(true);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  if (done)
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="grid gap-12 rounded-md bg-success-bg p-24 text-success"
      >
        <p className="m-0 flex items-center gap-8 text-h4 font-display">
          <CheckCircle2 aria-hidden="true" size={22} strokeWidth={1.75} /> Fikrin alındı
        </p>
        <p className="m-0 text-body-s text-ink">
          Durumunu <a href="/profil#basvurularim">profilinde</a> görebilirsin.
        </p>
      </div>
    );

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="grid gap-20"
      aria-label="Fikir formu"
    >
      <Input id="title" label="Fikrinin adı" error={errors.title} />
      <TextArea id="problem" label="Hangi problemi çözüyor?" error={errors.problem} />
      <Input id="audience" label="Kimin için?" error={errors.audience} />
      <Input id="sector" label="Sektör (isteğe bağlı)" error={errors.sector} />
      <TextArea
        id="current_state"
        label="Şu an nerede?"
        hint="Örnek: yalnızca fikir, ilk görüşmeler yapıldı, bir taslak var."
        error={errors.current_state}
      />
      <Input
        id="owner_role"
        label="Bu işte hangi rolü üstlenmek istersin?"
        error={errors.owner_role}
      />
      <SelectField
        id="time_commitment"
        label="Ne kadar zaman ayırabilirsin?"
        options={TIME_OPTIONS}
        error={errors.time_commitment}
      />
      <Consents errors={errors} />
      <p className="m-0 text-body-s text-ink-muted">{note}</p>
      {failure && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {failure}
        </p>
      )}
      <div>
        <Button type="submit" variant="glass" loading={sending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default withErrorBoundary(FikirForm);
