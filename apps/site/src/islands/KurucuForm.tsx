import { Button } from '@topluluk/ui';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import {
  FOUNDING_ERRORS,
  TIME_OPTIONS,
  cvProblem,
  founderSchema,
  splitList,
  storagePath,
} from '../lib/founding';
import { INPUT, Input, SelectField, TextArea, dbMessage } from './fields';
import { Consents, Gate, firstErrors, useFormsOpen, useSession } from './founding';
import Portfolyo from './Portfolyo';
import { withErrorBoundary } from './ErrorBoundary';

interface Project {
  id: string;
  title: string;
}

interface Props {
  projects: Project[];
  note: string;
  submit: string;
}

interface Application {
  id: string;
  about: string | null;
  skills: string[];
  sectors: string[];
  time_commitment: string;
  interested_projects: string[];
  cv_path: string | null;
}

/** Kuruluş, tab 3: a member's founder application with CV, portfolio and wished projects. */
function KurucuForm({ projects, note, submit: submitLabel }: Props) {
  const db = browserClient();
  const session = useSession();
  const open = useFormsOpen();
  const [app, setApp] = useState<Application | null | undefined>(undefined);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [preselected] = useState(() =>
    typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('proje'),
  );
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!session) return;
    void db
      .from('founder_applications')
      .select('id, about, skills, sectors, time_commitment, interested_projects, cv_path')
      .maybeSingle()
      .then(({ data }) => setApp((data as Application | null) ?? null));
  }, [db, session]);

  if (!session || (!open && !app)) return <Gate session={session} open={open} action="Başvurmak" />;
  if (app === undefined) return <p className="m-0 text-ink-muted">Yükleniyor…</p>;

  const uid = session.user.id;
  const wished = new Set(app?.interested_projects ?? (preselected ? [preselected] : []));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    setSaved(false);
    const data = new FormData(event.currentTarget);
    const parsed = founderSchema.safeParse({
      about: String(data.get('about') ?? ''),
      skills: splitList(String(data.get('skills') ?? '')),
      sectors: splitList(String(data.get('sectors') ?? '')),
      time_commitment: String(data.get('time_commitment') ?? ''),
      interested_projects: data.getAll('interested_projects').map(String),
      kvkk: data.get('kvkk') === 'on',
      terms: data.get('terms') === 'on',
    });
    const cv = data.get('cv');
    const cvFile = cv instanceof File && cv.size > 0 ? cv : null;
    const next = parsed.success ? {} : firstErrors(parsed.error.issues);
    const cvError = cvFile ? cvProblem(cvFile) : null;
    if (cvError) next.cv = cvError;
    if (!parsed.success || cvError) {
      setErrors(next);
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    let cv_path = app?.cv_path ?? null;
    if (cvFile) {
      const path = storagePath(uid, 'cv', 'pdf');
      const { error } = await db.storage
        .from('cv')
        .upload(path, cvFile, { contentType: 'application/pdf' });
      if (error) {
        setSending(false);
        setFailure('CV yüklenemedi. Bağlantını kontrol edip yeniden dene.');
        return;
      }
      if (cv_path) void db.storage.from('cv').remove([cv_path]);
      cv_path = path;
    }
    const d = parsed.data;
    const now = new Date().toISOString();
    const row = {
      about: d.about || null,
      skills: d.skills,
      sectors: d.sectors,
      time_commitment: d.time_commitment,
      interested_projects: d.interested_projects,
      cv_path,
    };
    const { data: savedRow, error } = app
      ? await db
          .from('founder_applications')
          .update(row)
          .eq('id', app.id)
          .select('id, about, skills, sectors, time_commitment, interested_projects, cv_path')
          .single()
      : await db
          .from('founder_applications')
          .insert({ ...row, kvkk_consent_at: now, terms_accepted_at: now })
          .select('id, about, skills, sectors, time_commitment, interested_projects, cv_path')
          .single();
    setSending(false);
    if (error) {
      setFailure(dbMessage(error.message, FOUNDING_ERRORS));
      return;
    }
    setApp(savedRow as Application);
    setSaved(true);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  return (
    <div className="grid gap-40">
      <form
        ref={formRef}
        noValidate
        onSubmit={submit}
        className="grid gap-20"
        aria-label="Kurucu başvuru formu"
      >
        <TextArea
          id="about"
          label="Kendini kısaca anlat (isteğe bağlı)"
          defaultValue={app?.about ?? ''}
          error={errors.about}
        />
        <Input
          id="skills"
          label="Becerilerin"
          hint="Virgülle ayır. Örnek: yazılım, ürün tasarımı, satış"
          defaultValue={app?.skills.join(', ') ?? ''}
          error={errors.skills}
        />
        <Input
          id="sectors"
          label="İlgilendiğin sektörler (isteğe bağlı)"
          hint="Virgülle ayır."
          defaultValue={app?.sectors.join(', ') ?? ''}
          error={errors.sectors}
        />
        <SelectField
          id="time_commitment"
          label="Ne kadar zaman ayırabilirsin?"
          options={TIME_OPTIONS}
          defaultValue={app?.time_commitment ?? ''}
          error={errors.time_commitment}
        />
        {projects.length > 0 && (
          <fieldset className="m-0 grid gap-8 border-0 p-0">
            <legend className="mb-8 text-label text-ink">
              Kütüphanemizden ilgilendiğin projeler (isteğe bağlı)
            </legend>
            {projects.map((p) => (
              <label key={p.id} className="flex min-h-[44px] items-center gap-12 text-body-m">
                <input
                  type="checkbox"
                  name="interested_projects"
                  value={p.id}
                  defaultChecked={wished.has(p.id)}
                  className="h-[20px] w-[20px] flex-none accent-brand"
                />
                {p.title}
              </label>
            ))}
          </fieldset>
        )}
        <div className="grid gap-8">
          <label htmlFor="cv" className="text-label text-ink">
            CV (PDF, en fazla 5 MB{app?.cv_path ? '; yeni dosya eskisinin yerine geçer' : ''})
          </label>
          <input
            id="cv"
            name="cv"
            type="file"
            accept="application/pdf,.pdf"
            aria-invalid={errors.cv ? true : undefined}
            aria-describedby={errors.cv ? 'cv-error' : app?.cv_path ? 'cv-hint' : undefined}
            className={`${INPUT} py-12`}
          />
          {app?.cv_path && !errors.cv && (
            <p id="cv-hint" className="m-0 text-caption text-ink-muted">
              CV'n yüklü.
            </p>
          )}
          {errors.cv && (
            <p id="cv-error" className="m-0 text-caption text-error">
              {errors.cv}
            </p>
          )}
        </div>
        <Consents errors={errors} />
        <p className="m-0 text-body-s text-ink-muted">{note}</p>
        {failure && (
          <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
            {failure}
          </p>
        )}
        {saved && (
          <div
            ref={doneRef}
            tabIndex={-1}
            role="status"
            className="flex items-center gap-8 rounded-md bg-success-bg p-16 text-success"
          >
            <CheckCircle2 aria-hidden="true" size={20} strokeWidth={1.75} />
            <span>
              Başvurun kaydedildi. Durumunu <a href="/profil#basvurularim">profilinde</a>{' '}
              görebilirsin.
            </span>
          </div>
        )}
        <div>
          <Button type="submit" variant="glass" loading={sending} disabled={!open && !app}>
            {submitLabel}
          </Button>
        </div>
      </form>
      <Portfolyo uid={uid} />
    </div>
  );
}

export default withErrorBoundary(KurucuForm);
