import { Button } from '@topluluk/ui';
import { SOCIAL_FIELDS, profileSchema } from '@topluluk/shared';
import type { Session } from '@supabase/supabase-js';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { avatarUrl, initials } from '../lib/avatar';
import { browserClient } from '../lib/browser';
import { FOUNDING } from '../lib/content';
import { accountHref, takeNext } from '../lib/next';
import { parseInterests } from '../lib/signin';
import { Input, TextArea } from './fields';
import Karsilama from './Karsilama';
import Portfolyo from './Portfolyo';
import { withErrorBoundary } from './ErrorBoundary';

interface ProfileRow {
  id: string;
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  city: string | null;
  avatar_path: string | null;
  linkedin_url: string | null;
  x_url: string | null;
  instagram_url: string | null;
  github_url: string | null;
  website_url: string | null;
  profile_public: boolean;
  interests: string[];
  onboarded_at: string | null;
  provider_avatar_url: string | null;
  github_username: string | null;
  show_github_repos: boolean;
}

type Errors = Partial<Record<string, string>>;
const COLUMNS =
  'id, full_name, headline, bio, city, avatar_path, linkedin_url, x_url, instagram_url, github_url, website_url, profile_public, interests, onboarded_at, provider_avatar_url, github_username, show_github_repos';
const MAX_PHOTO = 2 * 1024 * 1024;

function Profil() {
  const db = browserClient();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    void db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [db]);

  // ?devam=kurucu: the "Kurucu olarak başvur" card sent the visitor here first.
  const [resume, setResume] = useState(
    () => new URLSearchParams(location.search).get('devam') === 'kurucu',
  );
  const resumeRef = useRef<HTMLAnchorElement>(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!session) return;
    void db
      .from('profiles')
      .select(COLUMNS)
      .eq('id', session.user.id)
      .single()
      .then(({ data, error }) => {
        if (error) setFailure('Profilin yüklenemedi. Sayfayı yenile.');
        else setProfile(data as ProfileRow);
      });
  }, [db, session, reload]);

  // Once the account and the welcome step are done, go where the visitor was heading.
  const onboarded = Boolean(profile?.onboarded_at);
  useEffect(() => {
    if (!onboarded) return;
    const next = takeNext(localStorage);
    if (next && next !== `${location.pathname}${location.search}`) {
      if (next.startsWith('/profil')) {
        history.replaceState(null, '', next);
        setResume(new URLSearchParams(next.split('?')[1] ?? '').get('devam') === 'kurucu');
      } else {
        location.replace(next);
      }
    }
  }, [onboarded]);
  useEffect(() => {
    if (onboarded && resume) {
      resumeRef.current?.scrollIntoView({ block: 'center' });
      resumeRef.current?.focus({ preventScroll: true });
    }
  }, [onboarded, resume]);

  if (session === undefined) return <p className="m-0 text-ink-muted">Yükleniyor…</p>;
  if (!session)
    return (
      <p className="m-0">
        Profilini görmek için{' '}
        <a href={accountHref(`${location.pathname}${location.search}`, false)}>giriş yap</a>.
      </p>
    );
  if (!profile)
    return failure ? (
      <p role="alert" className="m-0 text-error">
        {failure}
      </p>
    ) : (
      <p className="m-0 text-ink-muted">Yükleniyor…</p>
    );

  // The account is complete only after the welcome step (name, interests, KVKK consent).
  if (!profile.onboarded_at)
    return (
      <Karsilama
        fullName={profile.full_name}
        headline={profile.headline}
        onDone={() => setReload((n) => n + 1)}
      />
    );

  const photo =
    avatarUrl(profile.avatar_path, import.meta.env.PUBLIC_SUPABASE_URL) ??
    profile.provider_avatar_url;

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    setFailure(null);
    const data = new FormData(event.currentTarget);
    // profileSchema strips the fields it does not know (interests, show_github_repos).
    const fields = Object.fromEntries(data.entries());
    const rawInterests = fields.interests;
    const parsed = profileSchema.safeParse({
      ...fields,
      profile_public: data.get('profile_public') === 'on',
    });
    const interests = parseInterests(String(rawInterests ?? ''));
    if (parsed.success && interests.some((i) => i.length > 60)) {
      setErrors({ interests: 'Her ilgi alanı en fazla 60 karakter.' });
      return;
    }
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      const first = String(parsed.error.issues[0]?.path[0]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    const { data: row, error } = await db
      .from('profiles')
      .update({
        ...parsed.data,
        interests,
        show_github_repos: data.get('show_github_repos') === 'on',
      })
      .eq('id', profile.id)
      .select(COLUMNS)
      .single();
    setSaving(false);
    if (error) {
      setFailure(
        error.code === '23514'
          ? 'Bir bağlantı kabul edilmedi. Adreslerin https:// ile başladığını kontrol et.'
          : 'Kaydedilemedi. Yeniden dene.',
      );
      return;
    }
    setProfile(row as ProfileRow);
    setSaved(true);
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFailure(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > MAX_PHOTO) {
      setErrors((e) => ({ ...e, photo: 'JPG, PNG ya da WebP, en fazla 2 MB.' }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${profile.id}/foto-${Date.now()}.${ext}`;
    const { error } = await db.storage.from('avatars').upload(path, file, { upsert: false });
    if (error) {
      setFailure('Fotoğraf yüklenemedi. Yeniden dene.');
      return;
    }
    const old = profile.avatar_path;
    const { data: row } = await db
      .from('profiles')
      .update({ avatar_path: path })
      .eq('id', profile.id)
      .select(COLUMNS)
      .single();
    if (row) setProfile(row as ProfileRow);
    if (old) await db.storage.from('avatars').remove([old]);
  };

  const removePhoto = async () => {
    if (!profile.avatar_path) return;
    await db.storage.from('avatars').remove([profile.avatar_path]);
    const { data: row } = await db
      .from('profiles')
      .update({ avatar_path: null })
      .eq('id', profile.id)
      .select(COLUMNS)
      .single();
    if (row) setProfile(row as ProfileRow);
  };

  const signOut = async () => {
    await db.auth.signOut();
    window.location.assign('/');
  };

  return (
    <div className="grid gap-32">
      <section
        aria-labelledby="kurucu-devam-baslik"
        className={`grid gap-12 rounded-md border p-24 ${resume ? 'border-ink' : 'border-line'}`}
      >
        <h2 id="kurucu-devam-baslik" className="m-0 font-display text-h3 text-ink">
          Kurucu başvurusu
        </h2>
        <p className="m-0 text-body-m text-ink-muted">{FOUNDING.founder.text}</p>
        <p className="m-0">
          <a
            ref={resumeRef}
            href={FOUNDING.founder.form}
            className="inline-flex min-h-[48px] items-center rounded-sm bg-brand px-20 font-text text-[15px] font-semibold text-on-brand no-underline hover:bg-brand-hover"
          >
            {FOUNDING.founder.resume}
          </a>
        </p>
      </section>
      <section className="flex flex-wrap items-center gap-16" aria-label="Profil fotoğrafı">
        {photo ? (
          <img
            src={photo}
            alt=""
            width={96}
            height={96}
            className="h-[96px] w-[96px] rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-[96px] w-[96px] items-center justify-center rounded-full bg-surface-tint font-display text-h3 text-brand"
          >
            {initials(profile.full_name)}
          </span>
        )}
        <div className="grid gap-8">
          <label htmlFor="photo" className="text-label text-ink">
            Profil fotoğrafı
          </label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={upload}
            aria-describedby={errors.photo ? 'photo-error' : 'photo-hint'}
            className="text-body-s"
          />
          {errors.photo ? (
            <p id="photo-error" className="m-0 text-caption text-error">
              {errors.photo}
            </p>
          ) : (
            <p id="photo-hint" className="m-0 text-caption text-ink-muted">
              JPG, PNG ya da WebP, en fazla 2 MB.
            </p>
          )}
          {profile.avatar_path && (
            <button
              type="button"
              onClick={removePhoto}
              className="justify-self-start text-body-s text-brand underline"
            >
              Fotoğrafı kaldır
            </button>
          )}
        </div>
      </section>

      <form ref={formRef} noValidate onSubmit={save} className="grid gap-20" aria-label="Profil">
        <Input
          id="full_name"
          label="Adın ve soyadın"
          defaultValue={profile.full_name ?? ''}
          error={errors.full_name}
        />
        <Input
          id="headline"
          label="Başlık"
          hint="Örnek: Yazılım geliştirici, öğrenci"
          defaultValue={profile.headline ?? ''}
          error={errors.headline}
        />
        <TextArea
          id="bio"
          label="Kısa bio"
          hint="En fazla 600 karakter."
          defaultValue={profile.bio ?? ''}
          error={errors.bio}
        />
        <Input id="city" label="Şehir" defaultValue={profile.city ?? ''} error={errors.city} />
        <Input
          id="interests"
          label="İlgi alanların"
          hint="Virgülle ayır."
          defaultValue={profile.interests.join(', ')}
          error={errors.interests}
        />
        {SOCIAL_FIELDS.map((f) => (
          <Input
            key={f.name}
            id={f.name}
            label={`${f.label} (isteğe bağlı)`}
            type="url"
            placeholder={f.example}
            defaultValue={profile[f.name] ?? ''}
            error={errors[f.name]}
          />
        ))}
        <label className="flex min-h-[44px] items-start gap-12 text-body-m text-ink">
          <input
            type="checkbox"
            name="profile_public"
            defaultChecked={profile.profile_public}
            className="mt-4 h-[20px] w-[20px] flex-none accent-brand"
          />
          <span>
            Profilim herkese açık olsun.
            <span className="block text-body-s text-ink-muted">
              Açıkken adın, başlığın, bio'n, şehrin, fotoğrafın ve bağlantıların herkese açık
              kartında görünür. E-posta adresin hiçbir zaman görünmez.
            </span>
          </span>
        </label>
        {profile.github_username && (
          <label className="flex min-h-[44px] items-start gap-12 text-body-m text-ink">
            <input
              type="checkbox"
              name="show_github_repos"
              defaultChecked={profile.show_github_repos}
              className="mt-4 h-[20px] w-[20px] flex-none accent-brand"
            />
            <span>
              GitHub'daki herkese açık depolarım ({profile.github_username}) kartımda listelensin.
            </span>
          </label>
        )}
        {failure && (
          <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
            {failure}
          </p>
        )}
        {saved && (
          <p role="status" className="m-0 flex items-center gap-8 text-body-s text-success">
            <CheckCircle2 aria-hidden="true" size={18} strokeWidth={1.75} /> Kaydedildi.
            {profile.profile_public && (
              <span className="text-ink">
                Herkese açık kartın: <a href={`/uye/${profile.id}`}>/uye/{profile.id}</a> (yeni kart
                bir sonraki site derlemesinde yayına girer).
              </span>
            )}
          </p>
        )}
        <div className="flex flex-wrap gap-16">
          <Button type="submit" loading={saving}>
            Kaydet
          </Button>
          <Button type="button" variant="secondary" onClick={signOut}>
            Çıkış yap
          </Button>
        </div>
      </form>
      <Cv />
      <Portfolyo uid={profile.id} headingLevel="h2" />
    </div>
  );
}

/** The CV sent with the founder application; only the member and the Stüdyo team see it. */
function Cv() {
  const db = browserClient();
  const [path, setPath] = useState<string | null | undefined>(undefined);
  const [failure, setFailure] = useState<string | null>(null);
  useEffect(() => {
    void db
      .from('founder_applications')
      .select('cv_path')
      .maybeSingle()
      .then(({ data }) => setPath((data?.cv_path as string | null | undefined) ?? null));
  }, [db]);
  if (path === undefined) return null;
  const open = async () => {
    setFailure(null);
    const { data } = await db.storage.from('cv').createSignedUrl(path!, 60);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener');
    else setFailure('CV açılamadı. Yeniden dene.');
  };
  return (
    <section aria-labelledby="cv-baslik" className="grid gap-12">
      <h2 id="cv-baslik" className="m-0 font-display text-h4 text-ink">
        CV
      </h2>
      {path ? (
        <div>
          <Button type="button" variant="secondary" onClick={() => void open()}>
            CV'ni aç
          </Button>
        </div>
      ) : (
        <p className="m-0 text-body-m text-ink-muted">
          CV'ni <a href="/kurucu-basvurusu">kurucu başvurusuyla</a> ekleyebilirsin.
        </p>
      )}
      {failure && (
        <p role="alert" className="m-0 text-body-s text-error">
          {failure}
        </p>
      )}
    </section>
  );
}

export default withErrorBoundary(Profil);
