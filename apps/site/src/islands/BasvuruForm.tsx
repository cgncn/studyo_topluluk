import {
  ESKISEHIR_TIES,
  FIRST_REPLY,
  STARTUP_TRACKS,
  SUBMIT_ERRORS,
  startupApplicationSchema,
  toSubmission,
} from '@topluluk/shared';
import { useEffect, useState } from 'react';
import type { ZodType } from 'zod';
import { browserClient } from '../lib/browser';
import { dbMessage } from './fields';
import { withErrorBoundary } from './ErrorBoundary';
import { Choices, ConsentBox, Field, Flow, type Step } from './onboarding/Flow';

/**
 * Girişiminle başvur (/basvuru), Çağan's two-part flow (12/12/2026) one question per screen:
 * how to work with Stüdyo, then the startup's name, what it does and wants, and its tie to
 * Eskişehir; last, how to reach the person. Open to anyone; a signed-in member finds name and
 * e-mail filled in. Coming from the map (?kayit=<listing>) fills in the startup's name.
 */
interface State {
  tracks: string[];
  startup_name: string;
  website: string;
  description: string;
  eskisehir: string;
  listing_id: string;
  applicant_name: string;
  email: string;
  consent: boolean;
  hp: string;
}

interface Props {
  listings: { id: string; name: string }[];
}

const EMPTY: State = {
  tracks: [],
  startup_name: '',
  website: '',
  description: '',
  eskisehir: '',
  listing_id: '',
  applicant_name: '',
  email: '',
  consent: false,
  hp: '',
};

const issue = (field: keyof State, s: State): string | null => {
  const schema = (startupApplicationSchema.shape as Record<string, ZodType>)[field];
  const r = schema!.safeParse(s[field]);
  return r.success ? null : (r.error?.issues[0]?.message ?? 'Bu alanı doldur');
};

function BasvuruForm({ listings }: Props) {
  const [s, setS] = useState<State>(EMPTY);
  const [code, setCode] = useState<string | null>(null);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const kayit = listings.find((l) => l.id === params.get('kayit'));
    const name = kayit?.name ?? params.get('girisim')?.slice(0, 200) ?? '';
    if (name) set({ startup_name: name, listing_id: kayit?.id ?? '' });
    const yol = params.get('yol');
    if (yol && STARTUP_TRACKS.some((t) => t.value === yol)) set({ tracks: [yol] });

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
  }, [listings]);

  const codevelop = s.tracks.includes('codevelop');

  const steps: Step<State>[] = [
    {
      id: 'yol',
      question: "Stüdyo'yla nasıl ilerlemek istersiniz?",
      lead: 'Şirketleşmiş ve aktif çalışan girişimler için. Tüm sektörlere açık.',
      check: (st) => issue('tracks', st),
      render: (st) => (
        <>
          <Choices
            name="tracks"
            multiple
            labelledBy="soru-yol"
            options={STARTUP_TRACKS}
            value={st.tracks}
            onChange={(v) => set({ tracks: v as string[] })}
          />
          <p className="m-0 text-body-s text-ink-muted">
            İkisini de seçebilirsin. Şirketin henüz kurulmadı mı?{' '}
            <a href="/kurucu-basvurusu" className="underline underline-offset-4">
              Kurucu olarak başvur
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: 'ad',
      question: 'Girişiminizin adı nedir?',
      check: (st) => issue('startup_name', st) ?? issue('website', st),
      render: (st) => (
        <>
          <Field
            id="startup_name"
            label="Girişimin adı"
            hideLabel
            autoComplete="organization"
            value={st.startup_name}
            onChange={(e) => set({ startup_name: e.target.value, listing_id: '' })}
            maxLength={200}
          />
          <Field
            id="website"
            label="Web siteniz (isteğe bağlı)"
            type="url"
            inputMode="url"
            placeholder="https://"
            value={st.website}
            onChange={(e) => set({ website: e.target.value })}
            maxLength={300}
          />
        </>
      ),
    },
    {
      id: 'ne',
      question: "Bugün ne yapıyorsunuz ve Stüdyo'yla ne yapmak istersiniz?",
      lead: codevelop
        ? 'Birkaç cümle yeter. Birlikte yapabileceğimiz işi öne çıkar: bir ürün, bir pilot ya da bir iş hattı.'
        : 'Birkaç cümle yeter. Girişiminin bugün ne yaptığını öne çıkar.',
      check: (st) => issue('description', st),
      render: (st) => (
        <Field
          id="description"
          label="Kısaca anlat"
          hideLabel
          multiline
          rows={5}
          value={st.description}
          onChange={(e) => set({ description: e.target.value })}
          maxLength={3000}
        />
      ),
    },
    {
      id: 'eskisehir',
      question: 'Eskişehir ile bağınız nedir?',
      check: (st) => issue('eskisehir', st),
      render: (st) => (
        <Choices
          name="eskisehir"
          labelledBy="soru-eskisehir"
          options={ESKISEHIR_TIES}
          value={st.eskisehir}
          onChange={(v) => set({ eskisehir: v as string })}
        />
      ),
    },
    {
      id: 'iletisim',
      question: 'Sana nasıl ulaşalım?',
      lead: 'İlk dönüşümüz bu adrese gelir.',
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
            okudum; başvurumun değerlendirilmesi için kişisel verilerimin işlenmesine açık rıza
            veriyorum.
          </ConsentBox>
        </>
      ),
    },
  ];

  const submit = async (): Promise<string | null> => {
    const parsed = startupApplicationSchema.safeParse(s);
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Eksik bir yanıt var.';
    const sub = toSubmission(parsed.data);
    const { data, error } = await browserClient().rpc('submit_application', {
      p_type: 'startup',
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
      label="Girişim başvurusu"
      steps={steps}
      state={s}
      submitLabel="Başvuruyu gönder"
      onSubmit={submit}
      done={
        <>
          <p className="m-0 font-display text-h3">Teşekkürler, {s.startup_name.trim()}.</p>
          <p className="m-0 text-body-m">{FIRST_REPLY}</p>
          {code && (
            <p className="m-0 text-body-s text-ink-muted">
              Takip kodun: <strong className="font-mono tracking-[0.08em]">{code}</strong>.{' '}
              <a href={`/basvuru-durumu?kod=${code}`} className="underline underline-offset-4">
                Başvuru durumunu buradan izleyebilirsin
              </a>
              .
            </p>
          )}
        </>
      }
    />
  );
}

export default withErrorBoundary(BasvuruForm);
