/**
 * İz duvarı story cards (Çağan, 12/12/2026). Each published entry is a glass "tombstone" card:
 * the founder's framed handprint, the venture's name and, small under it, its sector. A card
 * opens in place to the venture's story and key milestones; every card also has its own page
 * at /izler/<slug> for links and visitors without JavaScript.
 *
 * Branch previews (Cloudflare Pages builds of a branch other than main) show clearly marked
 * sample cards while the wall is still empty, so the layout can be reviewed; production never
 * shows them.
 */
import { getIzWall, izPhotoUrl, type IzEntry } from './data';
import { safeUrl, slugify } from './startups';

export interface IzMilestone {
  /** YYYY-MM-DD */
  date: string;
  title: string;
}

export interface IzCard {
  id: string;
  slug: string;
  founder: string;
  /** the venture's name, or the founder's when no venture is given */
  name: string;
  sector: string | null;
  year: number | null;
  /** paragraphs of the story, already split on blank lines */
  story: string[];
  milestones: IzMilestone[];
  /** handprint photo; null on sample cards (the handprint mark stands in) */
  src: string | null;
  link: string | null;
  sample: boolean;
}

const milestonesOf = (value: unknown): IzMilestone[] =>
  (Array.isArray(value) ? value : [])
    .filter(
      (m): m is IzMilestone =>
        !!m &&
        typeof m === 'object' &&
        /^\d{4}-\d{2}-\d{2}$/.test(String(m.date)) &&
        typeof m.title === 'string' &&
        m.title.trim() !== '',
    )
    .map((m) => ({ date: m.date, title: m.title.trim() }))
    .sort((a, b) => a.date.localeCompare(b.date));

export const paragraphs = (text: string | null | undefined): string[] =>
  (text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Gives each card a readable, unique address. */
function withSlugs<T extends { id: string; name: string }>(rows: T[]): (T & { slug: string })[] {
  const seen = new Set<string>();
  return rows.map((r) => {
    let slug = slugify(r.name) || r.id.slice(0, 8);
    if (seen.has(slug)) slug = `${slug}-${r.id.slice(0, 8)}`;
    seen.add(slug);
    return { ...r, slug };
  });
}

export function toCards(entries: IzEntry[]): IzCard[] {
  return withSlugs(
    entries.flatMap((e) => {
      const src = izPhotoUrl(e.photo_path);
      if (!src) return [];
      return [
        {
          id: e.id,
          founder: e.founder_name,
          name: e.startup_name || e.founder_name,
          sector: e.sector ?? null,
          year: e.year,
          story: paragraphs(e.story),
          milestones: milestonesOf(e.milestones),
          src,
          link: safeUrl(e.startup_url),
          sample: false,
        },
      ];
    }),
  );
}

/** True on a Cloudflare Pages build of a branch other than main, or with PUBLIC_IZ_ORNEK=1. */
export function isPreviewBuild(): boolean {
  const branch = process.env.CF_PAGES_BRANCH;
  return (
    (!!branch && branch !== 'main') ||
    process.env.PUBLIC_IZ_ORNEK === '1' ||
    import.meta.env.PUBLIC_IZ_ORNEK === '1'
  );
}

const SAMPLE_STORY = [
  'Örnek metin: bu kart, iz duvarının nasıl görüneceğini göstermek için konuldu. Gerçek girişimlerin hikâyeleri, kurucunun yazılı izniyle Yönetim’den yayınlanınca bunun yerini alır.',
  'Hikâye burada birkaç paragrafla anlatılır: fikir nereden çıktı, ekip nasıl kuruldu, Eskişehir’in hangi imkânları kullanıldı ve bugün nerede.',
];

const SAMPLES: Omit<IzCard, 'slug'>[] = [
  {
    name: 'Örnek Girişim 1',
    sector: 'Enerji',
    milestones: [
      { date: '2025-02-10', title: 'Fikir kütüphaneden seçildi' },
      { date: '2025-05-02', title: 'Kurucu ekip tamamlandı' },
      { date: '2025-09-15', title: 'İlk prototip' },
      { date: '2026-03-01', title: 'İlk müşteri' },
    ],
  },
  {
    name: 'Örnek Girişim 2',
    sector: 'Havacılık',
    milestones: [
      { date: '2025-04-01', title: 'Şirket kuruldu' },
      { date: '2026-01-20', title: 'İlk test uçuşu' },
    ],
  },
  {
    name: 'Örnek Girişim 3',
    sector: 'Seramik ve malzeme',
    milestones: [{ date: '2025-11-05', title: 'Pilot üretim' }],
  },
  {
    name: 'Örnek Girişim 4',
    sector: 'Tarım teknolojisi',
    milestones: [
      { date: '2025-06-12', title: 'Saha denemesi' },
      { date: '2026-02-08', title: 'İlk satış' },
    ],
  },
  {
    name: 'Örnek Girişim 5',
    sector: 'Yazılım',
    milestones: [{ date: '2026-04-18', title: 'Beta sürüm' }],
  },
  {
    name: 'Örnek Girişim 6',
    sector: 'Sağlık',
    milestones: [{ date: '2026-05-30', title: 'Klinik iş birliği' }],
  },
].map((s, i) => ({
  ...s,
  id: `ornek-${i + 1}`,
  founder: `Örnek Kurucu ${i + 1}`,
  year: 2026,
  story: SAMPLE_STORY,
  src: null,
  link: null,
  sample: true,
}));

/** Cards for the wall: the published entries, or sample cards on a branch preview. */
export async function getIzCards(): Promise<IzCard[]> {
  const cards = toCards(await getIzWall());
  if (cards.length > 0 || !isPreviewBuild()) return cards;
  return withSlugs(SAMPLES);
}

/** How many cards the home page shows before "Tümünü gör". */
export const IZ_PREVIEW_COUNT = 4;
