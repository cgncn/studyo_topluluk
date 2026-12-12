import { ArrowRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { browserClient } from '../lib/browser';
import { FOUNDING_ERRORS, IDEA_KINDS, ideaSchema, suggestTitle } from '../lib/founding';
import { dbMessage } from './fields';
import { Gate, useFormsOpen, useSession } from './founding';
import { withErrorBoundary } from './ErrorBoundary';
import { Choices, ConsentBox, Field, Flow, type Step } from './onboarding/Flow';

/**
 * Fikrini getir (Çağan, 12/12/2026): what kind of thing to share, then one open question for that
 * choice; the title is suggested from the first sentence. Sector, stage, cost, competitors and IP
 * are asked by the team later, only for ideas worth looking into. Only the Stüdyo team sees it.
 * After sending, the member can carry the idea straight into a founder application.
 */
interface State {
  kind: string;
  problem: string;
  link: string;
  title: string;
  /** the member typed a title of their own; stop suggesting */
  titleTouched: boolean;
  kvkk: boolean;
  terms: boolean;
}

const EMPTY: State = {
  kind: '',
  problem: '',
  link: '',
  title: '',
  titleTouched: false,
  kvkk: false,
  terms: false,
};

const fieldError = (field: 'kind' | 'problem' | 'link' | 'title', s: State) => {
  const r = ideaSchema.shape[field].safeParse(s[field]);
  return r.success ? null : (r.error.issues[0]?.message ?? 'Bu alanı doldur.');
};

function FikirForm() {
  const session = useSession();
  const open = useFormsOpen();
  const [s, setS] = useState<State>(EMPTY);
  const [ideaId, setIdeaId] = useState<string | null>(null);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  if (!session || !open) return <Gate session={session} open={open} action="Fikrini paylaşmak" />;

  const kind = IDEA_KINDS.find((k) => k.value === s.kind);

  const steps: Step<State>[] = [
    {
      id: 'tur',
      question: 'Ne paylaşmak istiyorsun?',
      check: (st) => fieldError('kind', st),
      render: (st) => (
        <Choices
          name="kind"
          labelledBy="soru-tur"
          options={IDEA_KINDS}
          value={st.kind}
          onChange={(v) => set({ kind: v as string })}
        />
      ),
    },
    {
      id: 'cevap',
      question: kind?.question ?? 'Anlat',
      lead: kind?.lead,
      check: (st) => fieldError('problem', st) ?? fieldError('link', st),
      render: (st) => (
        <>
          <Field
            id="problem"
            label={kind?.question ?? 'Anlat'}
            hideLabel
            multiline
            rows={6}
            value={st.problem}
            onChange={(e) => {
              const problem = e.target.value;
              set(st.titleTouched ? { problem } : { problem, title: suggestTitle(problem) });
            }}
            maxLength={4000}
          />
          {kind?.linkLabel && (
            <Field
              id="link"
              label={kind.linkLabel}
              type="url"
              inputMode="url"
              placeholder="https://"
              value={st.link}
              onChange={(e) => set({ link: e.target.value })}
              maxLength={2000}
            />
          )}
        </>
      ),
    },
    {
      id: 'baslik',
      question: 'Fikrine bir ad verelim',
      lead: 'İlk cümlenden bir ad önerdik. İstersen değiştir.',
      check: (st) =>
        fieldError('title', st) ??
        (st.kvkk ? null : 'Devam etmek için KVKK onayı gerekir.') ??
        (st.terms ? null : 'Devam etmek için gizlilik ve fikri haklar şartlarını kabul etmelisin.'),
      render: (st) => (
        <>
          <Field
            id="title"
            label="Fikrinin adı"
            hideLabel
            value={st.title}
            onChange={(e) => set({ title: e.target.value, titleTouched: true })}
            maxLength={200}
          />
          <ConsentBox checked={st.kvkk} onChange={(v) => set({ kvkk: v })}>
            <a href="/kvkk" className="underline underline-offset-4">
              KVKK aydınlatma metnini
            </a>{' '}
            okudum; kişisel verilerimin bu başvuru için işlenmesine açık rıza veriyorum.
          </ConsentBox>
          <ConsentBox checked={st.terms} onChange={(v) => set({ terms: v })}>
            <a href="/kullanim-sartlari#kurulus" className="underline underline-offset-4">
              Gizlilik ve fikri haklar şartlarını
            </a>{' '}
            okudum ve kabul ediyorum.
          </ConsentBox>
        </>
      ),
    },
  ];

  const submit = async (): Promise<string | null> => {
    const parsed = ideaSchema.safeParse(s);
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Eksik bir yanıt var.';
    const d = parsed.data;
    const now = new Date().toISOString();
    const { data, error } = await browserClient()
      .from('idea_submissions')
      .insert({
        kind: d.kind,
        title: d.title,
        problem: d.problem,
        link: d.link || null,
        kvkk_consent_at: now,
        terms_accepted_at: now,
      })
      .select('id')
      .single();
    if (error) return dbMessage(error.message, FOUNDING_ERRORS);
    setIdeaId((data as { id: string }).id);
    return null;
  };

  return (
    <Flow
      label="Fikir formu"
      steps={steps}
      state={s}
      submitLabel="Fikrimi gönder"
      onSubmit={submit}
      intro={
        <p className="m-0 flex items-center gap-8 text-body-s text-ink-muted">
          <Lock aria-hidden="true" size={16} strokeWidth={1.75} /> Yalnızca Stüdyo ekibi görür.
        </p>
      }
      done={
        <>
          <p className="m-0 font-display text-h3">Fikrin bize ulaştı.</p>
          <p className="m-0 text-body-m">
            Yalnızca Stüdyo ekibi görecek. Araştırmaya değer bulursak sana birkaç soru sorarız.
            Durumunu <a href="/profil#basvurularim">profilinde</a> görebilirsin.
          </p>
          {ideaId && (
            <p className="m-0 pt-8">
              <a
                href={`/kurucu-basvurusu?fikir=${ideaId}`}
                className="glass-btn justify-self-start"
              >
                Bu fikirle kurucu olarak ilerlemek istiyorum
                <ArrowRight aria-hidden="true" size={18} strokeWidth={1.75} />
              </a>
            </p>
          )}
        </>
      }
    />
  );
}

export default withErrorBoundary(FikirForm);
