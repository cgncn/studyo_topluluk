import { useEffect, useMemo, useState } from 'react';
import { browserClient } from '../lib/browser';
import {
  FOUNDER_PATHS,
  FOUNDER_ROLES,
  FOUNDING_ERRORS,
  cvProblem,
  founderSchema,
  storagePath,
} from '../lib/founding';
import { FIRST_REPLY } from '@topluluk/shared';
import { dbMessage } from './fields';
import { Gate, useFormsOpen, useSession } from './founding';
import { withErrorBoundary } from './ErrorBoundary';
import { Choices, ConsentBox, FIELD, Field, Flow, type Step } from './onboarding/Flow';

/**
 * Kurucu olarak başvur (EIR, Çağan 12/12/2026): which path, then only what that path still needs.
 * Coming from an idea (?fikir=<id>) or a call (?proje=<id>[&rol=<role>]) the path is already set
 * and skipped; a member who already sent an idea picks it instead of writing it again; a call
 * with one role does not ask for the role. Start date, weekly time and working in Eskişehir are
 * talked about in the first meeting.
 */
interface Project {
  id: string;
  title: string;
  roles: string[];
}

interface Props {
  projects: Project[];
}

interface State {
  path: string;
  project: string;
  /** a sent idea's id, or 'new' for a one-sentence summary */
  idea: string;
  idea_summary: string;
  role: string;
  role_note: string;
  cv: File | null;
  kvkk: boolean;
  terms: boolean;
}

interface Existing {
  id: string;
  path: string | null;
  role: string | null;
  role_note: string | null;
  idea_summary: string | null;
  idea_id: string | null;
  interested_projects: string[];
  cv_path: string | null;
}

const COLUMNS = 'id, path, role, role_note, idea_summary, idea_id, interested_projects, cv_path';

function KurucuForm({ projects }: Props) {
  const db = browserClient();
  const session = useSession();
  const open = useFormsOpen();
  const [ideas, setIdeas] = useState<{ id: string; title: string }[] | undefined>(undefined);
  const [existing, setExisting] = useState<Existing | null | undefined>(undefined);
  const [s, setS] = useState<State>({
    path: '',
    project: '',
    idea: '',
    idea_summary: '',
    role: '',
    role_note: '',
    cv: null,
    kvkk: false,
    terms: false,
  });
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  // What the visitor arrived with; these steps are not asked again.
  const given = useMemo(() => {
    const p = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
    const project = projects.find((x) => x.id === p?.get('proje'));
    const role =
      p?.get('rol')?.slice(0, 100) || (project?.roles.length === 1 ? project.roles[0] : '');
    return { idea: p?.get('fikir') ?? '', project: project?.id ?? '', role: role ?? '' };
  }, [projects]);

  useEffect(() => {
    if (!session) return;
    void Promise.all([
      db.from('founder_applications').select(COLUMNS).maybeSingle(),
      db.from('idea_submissions').select('id, title').order('created_at', { ascending: false }),
    ]).then(([app, sent]) => {
      const mine = ((sent.data ?? []) as { id: string; title: string }[]).slice(0, 10);
      const prev = (app.data as Existing | null) ?? null;
      setIdeas(mine);
      setExisting(prev);
      const ideaFromUrl = mine.some((i) => i.id === given.idea) ? given.idea : '';
      setS((st) => ({
        ...st,
        path: ideaFromUrl ? 'own_idea' : given.project ? 'call' : (prev?.path ?? ''),
        project: given.project || (prev?.interested_projects[0] ?? ''),
        idea: ideaFromUrl || prev?.idea_id || (prev?.idea_summary ? 'new' : ''),
        idea_summary: prev?.idea_summary ?? '',
        role: given.role || (prev?.role ?? ''),
        role_note: prev?.role_note ?? '',
      }));
    });
  }, [db, session, given]);

  if (!session || (!open && !existing))
    return <Gate session={session} open={open} action="Başvurmak" />;
  if (ideas === undefined || existing === undefined)
    return <p className="m-0 text-ink-muted">Yükleniyor…</p>;

  const ideaGiven = !!given.idea && ideas.some((i) => i.id === given.idea);
  const project = projects.find((p) => p.id === s.project);
  const roleOptions =
    s.path === 'call' && project && project.roles.length > 0
      ? project.roles.map((r) => ({ value: r, label: r }))
      : FOUNDER_ROLES;

  const steps: Step<State>[] = [
    {
      id: 'yol',
      question: 'Hangi yoldan başvuruyorsun?',
      skip: () => ideaGiven || !!given.project,
      check: (st) => (st.path ? null : 'Bir yol seç.'),
      render: (st) => (
        <Choices
          name="path"
          labelledBy="soru-yol"
          options={FOUNDER_PATHS}
          value={st.path}
          onChange={(v) => set({ path: v as string, role: given.role })}
        />
      ),
    },
    {
      id: 'cagri',
      question: 'Hangi çağrıya başvuruyorsun?',
      skip: (st) => st.path !== 'call' || !!given.project,
      check: (st) =>
        projects.length === 0
          ? 'Şu an açık çağrı yok. Başka bir yol seçebilirsin.'
          : st.project
            ? null
            : 'Bir çağrı seç.',
      render: (st) =>
        projects.length === 0 ? (
          <p className="m-0 text-body-m">
            Şu an açık çağrı yok. Geri dönüp başka bir yol seçebilirsin.
          </p>
        ) : (
          <Choices
            name="project"
            labelledBy="soru-cagri"
            options={projects.map((p) => ({ value: p.id, label: p.title }))}
            value={st.project}
            onChange={(v) => set({ project: v as string, role: '' })}
          />
        ),
    },
    {
      id: 'fikir',
      question:
        ideas.length > 0 ? 'Hangi fikrinle geliyorsun?' : 'Fikrini tek cümleyle anlatır mısın?',
      lead:
        ideas.length > 0
          ? 'Daha önce paylaştığın bir fikri seçebilirsin; yeniden yazman gerekmez.'
          : 'Ayrıntısını ilk görüşmede konuşuruz.',
      skip: (st) => st.path !== 'own_idea' || ideaGiven,
      check: (st) => {
        if (ideas.length > 0 && !st.idea) return 'Bir fikir seç.';
        if (ideas.length > 0 && st.idea !== 'new') return null;
        const n = st.idea_summary.trim().length;
        return n < 5 ? 'Fikrini bir cümleyle yaz.' : n > 300 ? 'En fazla 300 karakter.' : null;
      },
      render: (st) => (
        <>
          {ideas.length > 0 && (
            <Choices
              name="idea"
              labelledBy="soru-fikir"
              options={[
                ...ideas.map((i) => ({ value: i.id, label: i.title })),
                { value: 'new', label: 'Başka bir fikir' },
              ]}
              value={st.idea}
              onChange={(v) => set({ idea: v as string })}
            />
          )}
          {(ideas.length === 0 || st.idea === 'new') && (
            <Field
              id="idea_summary"
              label="Fikrin, tek cümleyle"
              hideLabel={ideas.length === 0}
              value={st.idea_summary}
              onChange={(e) => set({ idea_summary: e.target.value, idea: 'new' })}
              maxLength={300}
            />
          )}
        </>
      ),
    },
    {
      id: 'rol',
      question: 'Bir kurucu ekipte hangi sorumluluğu üstlenmek istersin?',
      skip: () => s.path === 'call' && !!given.role,
      check: (st) => (st.role ? null : 'Bir sorumluluk seç.'),
      render: (st) => (
        <>
          <Choices
            name="role"
            labelledBy="soru-rol"
            options={roleOptions}
            value={st.role}
            onChange={(v) => set({ role: v as string })}
          />
          <Field
            id="role_note"
            label="Kısa bir açıklama (isteğe bağlı)"
            value={st.role_note}
            onChange={(e) => set({ role_note: e.target.value })}
            maxLength={500}
          />
        </>
      ),
    },
    {
      id: 'cv',
      question: "CV'ni yükle",
      lead: existing?.cv_path
        ? "CV'n zaten yüklü. Yeni bir dosya seçersen eskisinin yerine geçer."
        : 'PDF, en fazla 5 MB.',
      check: (st) =>
        (st.cv ? cvProblem(st.cv) : existing?.cv_path ? null : 'CV yüklemen gerekiyor (PDF).') ??
        (st.kvkk ? null : 'Devam etmek için KVKK onayı gerekir.') ??
        (st.terms ? null : 'Devam etmek için gizlilik ve fikri haklar şartlarını kabul etmelisin.'),
      render: (st) => (
        <>
          <label htmlFor="cv" className="sr-only">
            CV (PDF)
          </label>
          <input
            id="cv"
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => set({ cv: e.target.files?.[0] ?? null })}
            className={`${FIELD} py-12 file:mr-12 file:rounded-sm file:border-0 file:bg-transparent file:font-semibold file:text-inherit`}
          />
          {st.cv && <p className="m-0 text-caption text-ink-muted">{st.cv.name}</p>}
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
    const ownIdea = s.path === 'own_idea';
    const ideaId = ownIdea && s.idea && s.idea !== 'new' ? s.idea : null;
    const parsed = founderSchema.safeParse({
      path: s.path,
      role: s.role,
      role_note: s.role_note,
      idea_summary: ownIdea && !ideaId ? s.idea_summary : undefined,
      idea_id: ideaId,
      interested_projects: s.path === 'call' && s.project ? [s.project] : [],
      kvkk: s.kvkk,
      terms: s.terms,
    });
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Eksik bir yanıt var.';

    let cv_path = existing?.cv_path ?? null;
    if (s.cv) {
      const path = storagePath(session.user.id, 'cv', 'pdf');
      const { error } = await db.storage
        .from('cv')
        .upload(path, s.cv, { contentType: 'application/pdf' });
      if (error) return 'CV yüklenemedi. Bağlantını kontrol edip yeniden dene.';
      if (cv_path) void db.storage.from('cv').remove([cv_path]);
      cv_path = path;
    }
    const d = parsed.data;
    const row = {
      path: d.path,
      role: d.role,
      role_note: d.role_note || null,
      idea_summary: d.idea_summary || null,
      idea_id: d.idea_id ?? null,
      interested_projects: d.interested_projects,
      cv_path,
    };
    const now = new Date().toISOString();
    const { error } = existing
      ? await db.from('founder_applications').update(row).eq('id', existing.id)
      : await db
          .from('founder_applications')
          .insert({ ...row, kvkk_consent_at: now, terms_accepted_at: now });
    return error ? dbMessage(error.message, FOUNDING_ERRORS) : null;
  };

  return (
    <Flow
      label="Kurucu başvurusu"
      steps={steps}
      state={s}
      submitLabel={existing ? 'Başvurumu güncelle' : 'Başvurumu gönder'}
      onSubmit={submit}
      intro={
        ideaGiven ? (
          <p className="m-0 text-body-s text-ink-muted">
            Fikrini başvuruna ekledik; yeniden yazman gerekmiyor.
          </p>
        ) : project && given.project ? (
          <p className="m-0 text-body-s text-ink-muted">Çağrı: {project.title}</p>
        ) : null
      }
      done={
        <>
          <p className="m-0 font-display text-h3">Teşekkürler.</p>
          <p className="m-0 text-body-m">{FIRST_REPLY}</p>
          <p className="m-0 text-body-s text-ink-muted">
            İstersen işlerini <a href="/profil#portfolyo">profilindeki portfolyona</a>{' '}
            ekleyebilirsin. Durumunu da orada görürsün.
          </p>
        </>
      }
    />
  );
}

export default withErrorBoundary(KurucuForm);
