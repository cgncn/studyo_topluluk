import {
  SUBMIT_ERRORS,
  mapListingSchema,
  toMapSubmission,
  type MapListingRequest,
} from '@topluluk/shared';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ZodType } from 'zod';
import { browserClient } from '../lib/browser';
import { dbMessage } from './fields';
import { withErrorBoundary } from './ErrorBoundary';
import { ConsentBox, Field, Flow, type Step } from './onboarding/Flow';

/**
 * Girişimini haritaya ekle (simplified 12/12/2026): adding only, one question per screen.
 * Updating or removing a listing sits under the card and goes through the owner's corporate
 * e-mail (KayitDegistir), so nobody can remove someone else's startup.
 */
interface State {
  startup_name: string;
  address: string;
  sector: string;
  website: string;
  contact_email: string;
  applicant_name: string;
  email: string;
  consent: boolean;
  hp: string;
}

const EMPTY: State = {
  startup_name: '',
  address: '',
  sector: '',
  website: '',
  contact_email: '',
  applicant_name: '',
  email: '',
  consent: false,
  hp: '',
};

const issue = (field: keyof MapListingRequest, s: State): string | null => {
  const schema = (mapListingSchema.shape as Record<string, ZodType>)[field];
  const r = schema!.safeParse(s[field as keyof State]);
  return r.success ? null : (r.error?.issues[0]?.message ?? 'Bu alanı doldur');
};

function HaritaKaydiForm() {
  const [s, setS] = useState<State>(EMPTY);
  const [code, setCode] = useState<string | null>(null);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    // Filling in the member's name is a convenience: the form works without it.
    let db: ReturnType<typeof browserClient>;
    try {
      db = browserClient();
    } catch {
      return;
    }
    void db.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) return;
      const { data: profile } = await db
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      setS((prev) => ({
        ...prev,
        email: prev.email || user.email || '',
        applicant_name: prev.applicant_name || (profile?.full_name as string | null) || '',
      }));
    });
  }, []);

  const steps: Step<State>[] = [
    {
      id: 'ad',
      question: 'Girişiminin adı nedir?',
      check: (st) => issue('startup_name', st),
      render: (st) => (
        <Field
          id="startup_name"
          label="Girişimin adı"
          hideLabel
          autoComplete="organization"
          value={st.startup_name}
          onChange={(e) => set({ startup_name: e.target.value })}
          maxLength={200}
        />
      ),
    },
    {
      id: 'adres',
      question: 'Haritada nerede görünelim?',
      lead: 'İş adresinizi yazın. Ev adresi yazma.',
      check: (st) => issue('address', st),
      render: (st) => (
        <Field
          id="address"
          label="İş adresi"
          hideLabel
          autoComplete="street-address"
          value={st.address}
          onChange={(e) => set({ address: e.target.value })}
          maxLength={300}
        />
      ),
    },
    {
      id: 'alan',
      question: 'Hangi alanda çalışıyorsunuz?',
      check: (st) => issue('sector', st) ?? issue('website', st) ?? issue('contact_email', st),
      render: (st) => (
        <>
          <Field
            id="sector"
            label="Sektör"
            hideLabel
            placeholder="Örnek: yazılım, sağlık, tarım"
            value={st.sector}
            onChange={(e) => set({ sector: e.target.value })}
            maxLength={120}
          />
          <Field
            id="website"
            label="Web sitesi (isteğe bağlı)"
            type="url"
            inputMode="url"
            placeholder="https://"
            value={st.website}
            onChange={(e) => set({ website: e.target.value })}
            maxLength={300}
          />
          <Field
            id="contact_email"
            label="Kurumsal e-posta (isteğe bağlı)"
            type="email"
            hint="Haritada herkese görünür. Kaydı ileride bu alan adındaki adresle güncelleyebilirsin."
            value={st.contact_email}
            onChange={(e) => set({ contact_email: e.target.value })}
            maxLength={320}
          />
        </>
      ),
    },
    {
      id: 'iletisim',
      question: 'Sana nasıl ulaşalım?',
      lead: 'Bu bilgiler haritada görünmez.',
      check: (st) =>
        issue('applicant_name', st) ??
        issue('email', st) ??
        (st.consent ? null : 'Devam etmek için açık rızanı işaretle'),
      render: (st) => (
        <>
          <Field
            id="applicant_name"
            label="Adın ve soyadın"
            autoComplete="name"
            value={st.applicant_name}
            onChange={(e) => set({ applicant_name: e.target.value })}
            maxLength={200}
          />
          <Field
            id="email"
            label="E-posta adresin"
            type="email"
            autoComplete="email"
            value={st.email}
            onChange={(e) => set({ email: e.target.value })}
            maxLength={320}
          />
          <div
            aria-hidden="true"
            className="absolute left-[-10000px] h-[1px] w-[1px] overflow-hidden"
          >
            <label htmlFor="hp-website">Bu alanı boş bırak</label>
            <input
              id="hp-website"
              tabIndex={-1}
              autoComplete="off"
              value={st.hp}
              onChange={(e) => set({ hp: e.target.value })}
            />
          </div>
          <ConsentBox checked={st.consent} onChange={(v) => set({ consent: v })}>
            <a href="/kvkk" className="underline underline-offset-4">
              KVKK aydınlatma metnini
            </a>{' '}
            okudum; isteğimin değerlendirilmesi için kişisel verilerimin işlenmesine açık rıza
            veriyorum.
          </ConsentBox>
        </>
      ),
    },
  ];

  const submit = async (): Promise<string | null> => {
    const parsed = mapListingSchema.safeParse(s);
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Eksik bir yanıt var.';
    const sub = toMapSubmission(parsed.data);
    const { data, error } = await browserClient().rpc('submit_application', {
      p_type: 'map_listing',
      p_applicant_name: sub.applicant_name,
      p_email: sub.email,
      p_payload: sub.payload,
      p_consent: sub.consent,
      p_honeypot: s.hp,
    });
    if (error) return dbMessage(error.message, SUBMIT_ERRORS);
    setCode(String(data));
    return null;
  };

  return (
    <Flow
      label="Girişimini haritaya ekle"
      steps={steps}
      state={s}
      submitLabel="Haritaya ekle"
      onSubmit={submit}
      done={
        <>
          <p className="m-0 font-display text-h3">İsteğin alındı.</p>
          <p className="m-0 text-body-m">
            Ekibimiz kontrol ettikten sonra {s.startup_name.trim()} haritada görünecek.
          </p>
          {code && (
            <p className="m-0 text-body-s text-ink-muted">
              Takip kodun: <strong className="font-mono tracking-[0.08em]">{code}</strong>.{' '}
              <a href={`/basvuru-durumu?kod=${code}`} className="underline underline-offset-4">
                Durumu buradan izleyebilirsin
              </a>
              .
            </p>
          )}
          <div className="grid gap-12 border-t border-line pt-16">
            <p className="m-0 text-body-m">
              Şirketleşmiş ve aktif çalışıyorsanız Stüdyo'yla birlikte bir şey geliştirebilir ya da
              girişim topluluğuna katılabilirsiniz.
            </p>
            <a
              href={`/basvuru?girisim=${encodeURIComponent(s.startup_name.trim())}`}
              className="glass-btn justify-self-start"
            >
              Girişiminle başvur
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
            </a>
          </div>
        </>
      }
    />
  );
}

export default withErrorBoundary(HaritaKaydiForm);
