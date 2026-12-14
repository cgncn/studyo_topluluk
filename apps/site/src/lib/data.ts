import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Build-time reads from Topluluk's public_* views with the publishable key (RLS-limited, plan K2).
 * Without the two variables (local build, CI) every reader returns empty data, so the build never
 * fails and never shows invented numbers.
 */
let client: SupabaseClient | null | undefined;

export function supabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    console.warn('[site] PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_PUBLISHABLE_KEY yok: veri boş.');
    client = null;
  } else {
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- PostgREST builder types are view-specific
async function read<T>(view: string, build: (q: any) => any): Promise<T[]> {
  const db = supabase();
  if (!db) return [];
  const { data, error } = await build(db.from(view));
  if (error) throw new Error(`${view}: ${error.message}`);
  return (data ?? []) as T[];
}

export interface NewsItem {
  title: string;
  slug: string;
  body_markdown: string | null;
  cover_path: string | null;
  published_at: string | null;
}

export const getNews = () =>
  read<NewsItem>('public_news', (q) =>
    q.select('title, slug, body_markdown, cover_path, published_at').order('published_at', {
      ascending: false,
    }),
  );

export interface Counter {
  metric: string;
  value: number;
  updated_at: string;
}

export const getCounters = () =>
  read<Counter>('public_counters', (q) => q.select('metric, value, updated_at'));

export interface SiteEvent {
  id: string;
  type: string;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  venue: string | null;
  participant_count: number;
  updated_at: string;
  /** detail card (12/12/2026); null until the event has them */
  description: string | null;
  capacity: number | null;
  seats_taken: number | null;
}

// select('*') rather than a column list: the detail fields arrive with a migration, and a build
// against a database that does not have them yet still works, with the fields empty.
export const getEvents = async (): Promise<SiteEvent[]> =>
  (
    await read<Partial<SiteEvent>>('public_events', (q) =>
      q.select('*').not('starts_at', 'is', null).order('starts_at'),
    )
  ).map((e) => ({
    ...(e as SiteEvent),
    description: e.description ?? null,
    capacity: e.capacity ?? null,
    seats_taken: e.seats_taken ?? null,
  }));

export interface ApplicationCount {
  month: string;
  applications: number;
}

export const getApplicationCounts = () =>
  read<ApplicationCount>('public_application_counts', (q) =>
    q.select('month, applications').order('month', { ascending: false }),
  );

export interface StartupListing {
  id: string;
  name: string;
  sector: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  website: string | null;
  contact_email: string | null;
  studio_member: boolean;
  // Venture page fields (task 4B.10); empty until Yönetim fills them and publishes.
  slug: string | null;
  tagline: string | null;
  description: string | null;
  stage: 'research' | 'validation' | 'building' | 'launched' | 'scaling' | null;
  social_urls: string[];
  looking_for_roles: string[];
  /** only members whose site consent is recorded in Yönetim */
  team: { name: string; role: string; linkedin_url: string | null }[];
  activities: {
    date: string;
    kind: 'milestone' | 'event' | 'achievement';
    title: string;
    link_url: string | null;
  }[];
}

/** Map listings. Headquarters records never reach Topluluk: Yönetim's yayinla drops them (4.6). */
export const getStartups = () =>
  read<StartupListing>('public_startups', (q) =>
    q
      .select(
        'id, name, sector, address, lat, lng, website, contact_email, studio_member, slug, tagline, description, stage, social_urls, looking_for_roles, team, activities',
      )
      .order('studio_member', { ascending: false })
      .order('name'),
  );

export interface PublicProfile {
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
  interests: string[];
  provider_avatar_url: string | null;
  /** set only when the member chose to list their GitHub repositories */
  github_username: string | null;
}

/** Open profiles only (the view filters profile_public and suspended); never an e-mail. */
export const getPublicProfiles = () =>
  read<PublicProfile>('public_profiles', (q) =>
    q.select(
      'id, full_name, headline, bio, city, avatar_path, linkedin_url, x_url, instagram_url, github_url, website_url, interests, provider_avatar_url, github_username',
    ),
  );

export interface LibraryProject {
  id: string;
  kind: 'project' | 'library_idea';
  title: string;
  summary: string | null;
  sector: string | null;
  stage: string | null;
  roles: string[];
  source_url: string | null;
  sort: number;
}

/** Kütüphanemiz (task 4B.7): projects looking for a team, published from Yönetim. */
export const getLibraryProjects = () =>
  read<LibraryProject>('public_library_projects', (q) =>
    q
      .select('id, kind, title, summary, sector, stage, roles, source_url, sort')
      .order('sort')
      .order('title'),
  );

/** İz duvarı (4B.12): framed handprints published from Yönetim with the founder's consent. */
export interface IzEntry {
  id: string;
  founder_name: string;
  startup_name: string | null;
  startup_url: string | null;
  year: number | null;
  photo_path: string;
  sort: number;
  sector: string | null;
  story: string | null;
  /** [{ date: 'YYYY-MM-DD', title }], checked again in lib/izler.ts */
  milestones: unknown;
}

const IZ_BASE = 'id, founder_name, startup_name, startup_url, year, photo_path, sort';
const IZ_STORY = `${IZ_BASE}, sector, story, milestones`;

/**
 * The story columns (12/12/2026) arrive with a migration; until it runs on a database the wall
 * is read without them, so a build never fails on the order of deploys.
 */
export async function getIzWall(): Promise<IzEntry[]> {
  const order = (q: any) => q.order('sort').order('founder_name'); // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    return await read<IzEntry>('public_iz_wall', (q) => order(q.select(IZ_STORY)));
  } catch (error) {
    if (!/sector|story|milestones|column/i.test(String(error))) throw error;
    console.warn('[site] public_iz_wall: hikâye sütunları yok, migration bekleniyor.');
    const rows = await read<IzEntry>('public_iz_wall', (q) => order(q.select(IZ_BASE)));
    return rows.map((r) => ({ ...r, sector: null, story: null, milestones: [] }));
  }
}

/** Public address of a photo in the "iz" bucket (only published photos are there). */
export function izPhotoUrl(path: string): string | null {
  const base = import.meta.env.PUBLIC_SUPABASE_URL;
  if (!base || !/^[0-9a-f-]{36}\/[a-z0-9-]{8,80}\.(jpg|jpeg|png|webp)$/.test(path)) return null;
  return `${String(base).replace(/\/$/, '')}/storage/v1/object/public/iz/${path}`;
}

/** Task 6.6: completed investments, cumulative only (no per-company amount, no investor). */
export interface InvestmentTotals {
  cumulative_amount: number;
  investment_count: number;
  updated_at: string;
}

export const getInvestmentTotals = async (): Promise<InvestmentTotals | null> =>
  (
    await read<InvestmentTotals>('public_investment_totals', (q) =>
      q.select('cumulative_amount, investment_count, updated_at').limit(1),
    )
  )[0] ?? null;

export interface InvestedCompany {
  company_name: string;
  closed_year: number;
}

export const getInvestedCompanies = () =>
  read<InvestedCompany>('public_investments', (q) =>
    q.select('company_name, closed_year').order('closed_year', { ascending: false }),
  );
