import { Button } from '@topluluk/ui';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import {
  FOUNDING_ERRORS,
  MAX_PORTFOLIO_IMAGE,
  PORTFOLIO_TYPES,
  TIME_OPTIONS,
  cvProblem,
  founderSchema,
  portfolioItemSchema,
  splitList,
  storagePath,
} from '../lib/founding';
import { INPUT, Input, SelectField, TextArea, dbMessage } from './fields';
import { Consents, Gate, firstErrors, useFormsOpen, useSession } from './founding';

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

interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  image_path: string | null;
}

/** Kuruluş, tab 3: a member's founder application with CV, portfolio and wished projects. */
export default function KurucuForm({ projects, note, submit: submitLabel }: Props) {
  const db = browserClient();
  const session = useSession();
  const open = useFormsOpen();
  const [app, setApp] = useState<Application | null | undefined>(undefined);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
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
    void db
      .from('portfolio_items')
      .select('id, title, description, url, image_path')
      .order('sort')
      .order('created_at')
      .then(({ data }) => setPortfolio((data as PortfolioItem[] | null) ?? []));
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
          <Button type="submit" loading={sending} disabled={!open && !app}>
            {submitLabel}
          </Button>
        </div>
      </form>
      <Portfolio uid={uid} items={portfolio} onChange={setPortfolio} />
    </div>
  );
}

function Portfolio({
  uid,
  items,
  onChange,
}: {
  uid: string;
  items: PortfolioItem[];
  onChange: (items: PortfolioItem[]) => void;
}) {
  const db = browserClient();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = portfolioItemSchema.safeParse({
      title: String(data.get('p_title') ?? ''),
      description: String(data.get('p_description') ?? ''),
      url: String(data.get('p_url') ?? ''),
    });
    const image = data.get('p_image');
    const file = image instanceof File && image.size > 0 ? image : null;
    const next = parsed.success ? {} : firstErrors(parsed.error.issues);
    if (file && !PORTFOLIO_TYPES.includes(file.type))
      next.image = 'Görsel JPEG, PNG ya da WebP olabilir.';
    else if (file && file.size > MAX_PORTFOLIO_IMAGE) next.image = 'Görsel en fazla 2 MB olabilir.';
    if (!parsed.success || next.image) {
      setErrors(next);
      return;
    }
    setErrors({});
    setSending(true);
    let image_path: string | null = null;
    if (file) {
      const path = storagePath(uid, 'is', file.type.split('/')[1] ?? 'jpg');
      const { error } = await db.storage
        .from('portfolio')
        .upload(path, file, { contentType: file.type });
      if (error) {
        setSending(false);
        setFailure('Görsel yüklenemedi. Bağlantını kontrol edip yeniden dene.');
        return;
      }
      image_path = path;
    }
    const { data: row, error } = await db
      .from('portfolio_items')
      .insert({
        title: parsed.data.title,
        description: parsed.data.description || null,
        url: parsed.data.url || null,
        image_path,
        sort: items.length,
      })
      .select('id, title, description, url, image_path')
      .single();
    setSending(false);
    if (error) {
      setFailure(dbMessage(error.message, FOUNDING_ERRORS));
      return;
    }
    onChange([...items, row as PortfolioItem]);
    form.reset();
  };

  const remove = async (item: PortfolioItem) => {
    const { error } = await db.from('portfolio_items').delete().eq('id', item.id);
    if (error) {
      setFailure('Silinemedi. Yeniden dene.');
      return;
    }
    if (item.image_path) void db.storage.from('portfolio').remove([item.image_path]);
    onChange(items.filter((i) => i.id !== item.id));
  };

  return (
    <section aria-labelledby="portfolyo-baslik" className="grid gap-16">
      <h3 id="portfolyo-baslik" className="m-0 font-display text-h4 text-ink">
        İşlerin
      </h3>
      {items.length > 0 && (
        <ul className="m-0 grid list-none gap-8 p-0">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-16 rounded-sm border border-line p-16"
            >
              <div className="grid gap-4">
                <span className="text-body-m text-ink">{item.title}</span>
                {item.url && (
                  <a href={item.url} rel="noopener" target="_blank" className="text-body-s">
                    {item.url}
                  </a>
                )}
                {item.description && (
                  <span className="text-body-s text-ink-muted">{item.description}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => void remove(item)}
                aria-label={`${item.title} işini sil`}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent text-ink-muted hover:text-ink"
              >
                <Trash2 aria-hidden="true" size={18} strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form noValidate onSubmit={add} className="grid gap-16" aria-label="İş ekle">
        <Input id="p_title" label="İşin adı" error={errors.title} />
        <Input
          id="p_url"
          label="Bağlantı (isteğe bağlı)"
          type="url"
          placeholder="https://"
          error={errors.url}
        />
        <TextArea
          id="p_description"
          label="Kısa açıklama (isteğe bağlı)"
          error={errors.description}
        />
        <div className="grid gap-8">
          <label htmlFor="p_image" className="text-label text-ink">
            Görsel (isteğe bağlı; JPEG, PNG ya da WebP, en fazla 2 MB)
          </label>
          <input
            id="p_image"
            name="p_image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-invalid={errors.image ? true : undefined}
            aria-describedby={errors.image ? 'p_image-error' : undefined}
            className={`${INPUT} py-12`}
          />
          {errors.image && (
            <p id="p_image-error" className="m-0 text-caption text-error">
              {errors.image}
            </p>
          )}
        </div>
        {failure && (
          <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
            {failure}
          </p>
        )}
        <div>
          <Button type="submit" variant="secondary" loading={sending}>
            İşi ekle
          </Button>
        </div>
      </form>
    </section>
  );
}
