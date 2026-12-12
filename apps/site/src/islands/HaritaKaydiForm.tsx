import { Button } from '@topluluk/ui';
import {
  MAP_ACTIONS,
  MAP_ACTION_LABEL,
  SUBMIT_ERRORS,
  mapListingSchema,
  toMapSubmission,
  type MapAction,
} from '@topluluk/shared';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import { Honeypot, Input, SelectField, TextArea, dbMessage } from './fields';
import { withErrorBoundary } from './ErrorBoundary';

interface Props {
  listings: { id: string; name: string }[];
}

type Errors = Partial<Record<string, string>>;

const isAction = (v: string | null): v is MapAction => MAP_ACTIONS.includes(v as MapAction);

function HaritaKaydiForm({ listings }: Props) {
  const [action, setAction] = useState<MapAction>('add');
  const [listingId, setListingId] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const islem = params.get('islem');
    if (isAction(islem)) setAction(islem);
    const kayit = params.get('kayit');
    if (kayit && listings.some((l) => l.id === kayit)) setListingId(kayit);
  }, [listings]);

  const selected = listings.find((l) => l.id === listingId);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const data = new FormData(event.currentTarget);
    const parsed = mapListingSchema.safeParse({
      ...Object.fromEntries(data.entries()),
      action,
      listing_id: action === 'add' ? '' : listingId,
      startup_name: action === 'add' ? data.get('startup_name') : (selected?.name ?? ''),
      consent: data.get('consent') === 'on',
    });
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
    const sub = toMapSubmission(parsed.data);
    const { data: tracking, error } = await browserClient().rpc('submit_application', {
      p_type: 'map_listing',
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
        <p className="m-0 flex items-center gap-8 font-display text-h4">
          <CheckCircle2 aria-hidden="true" size={22} strokeWidth={1.75} /> İsteğin alındı
        </p>
        <p className="m-0 text-body-m text-ink">
          Takip kodun: <strong className="font-mono text-h4 tracking-[0.08em]">{code}</strong>
        </p>
        <p className="m-0 text-body-s text-ink">
          Durumu <a href={`/basvuru-durumu?kod=${code}`}>başvuru durumu sayfasında</a> görebilirsin.
        </p>
      </div>
    );

  const editing = action !== 'add';

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="relative grid gap-20"
      aria-label="Harita kaydı formu"
    >
      <fieldset className="m-0 grid gap-8 border-0 p-0">
        <legend className="mb-8 text-label text-ink">Ne yapmak istiyorsun?</legend>
        {MAP_ACTIONS.map((a) => (
          <label key={a} className="flex min-h-[44px] items-center gap-12 text-body-m text-ink">
            <input
              type="radio"
              name="action"
              value={a}
              checked={action === a}
              onChange={() => setAction(a)}
              className="h-[20px] w-[20px] accent-brand"
            />
            {MAP_ACTION_LABEL[a]}
          </label>
        ))}
      </fieldset>

      {editing ? (
        <SelectField
          id="listing_id"
          label="Kayıt"
          options={listings.map((l) => ({ value: l.id, label: l.name }))}
          value={listingId}
          onChange={(e) => setListingId(e.target.value)}
          error={errors.listing_id}
        />
      ) : (
        <Input id="startup_name" label="Girişimin adı" error={errors.startup_name} />
      )}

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
        hint={editing ? 'Kaydın sahibi olduğunu bu adresten doğrulayacağız.' : undefined}
        error={errors.email}
      />

      {action !== 'remove' && (
        <>
          <Input
            id="sector"
            label={editing ? 'Sektör (değişecekse)' : 'Sektör'}
            hint="Örnek: yazılım, sağlık, tarım"
            error={errors.sector}
          />
          <Input
            id="address"
            label={editing ? 'Adres (değişecekse)' : 'Adres'}
            hint="Haritada gösterilecek iş adresi. Ev adresi yazma."
            error={errors.address}
          />
          <Input
            id="website"
            label="Web sitesi (isteğe bağlı)"
            type="url"
            placeholder="https://"
            error={errors.website}
          />
          <Input
            id="contact_email"
            label="Kurumsal e-posta (isteğe bağlı)"
            type="email"
            hint="Sayfada herkese görünür. Kişisel adresini yazma."
            error={errors.contact_email}
          />
        </>
      )}
      <TextArea
        id="note"
        label={action === 'remove' ? 'Kaldırma nedeni (isteğe bağlı)' : 'Not (isteğe bağlı)'}
        error={errors.note}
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
            İsteğimin değerlendirilmesi için kişisel verilerimin işlenmesine açık rıza veriyorum.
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
          {MAP_ACTION_LABEL[action]}
        </Button>
      </div>
    </form>
  );
}

export default withErrorBoundary(HaritaKaydiForm);
