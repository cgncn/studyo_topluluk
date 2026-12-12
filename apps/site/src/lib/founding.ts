import { z } from 'zod';

/** Kuruluş forms (task 4B.7): client-side checks mirroring the database constraints. */

export const STATUS_LABEL: Record<string, string> = {
  new: 'Alındı',
  in_review: 'İnceleniyor',
  projectized: 'Projelendirildi',
  team_forming: 'Ekip kuruluyor',
  closed: 'Kapandı',
};

const text = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, `En fazla ${max} karakter.`);

const consents = {
  kvkk: z.literal(true, { error: 'Devam etmek için KVKK onayı gerekir.' }),
  terms: z.literal(true, { error: 'Devam etmek için kullanım şartlarını kabul etmelisin.' }),
};

/** Fikrini getir (12/12/2026): one choice, then one open question that depends on it. */
export const IDEA_KINDS = [
  {
    value: 'problem',
    label: 'Bir problem',
    question: 'Kim, hangi problemi yaşıyor?',
    lead: 'Aklına gelen somut bir örnek varsa ekle.',
    linkLabel: null,
  },
  {
    value: 'technology',
    label: 'Bir teknoloji veya araştırma',
    question: 'Ne geliştirdiniz ve nerede işe yarayabilir?',
    lead: 'Teknik ayrıntıya girmen gerekmiyor; neyi mümkün kıldığını anlat.',
    linkLabel: 'Paylaşılabilir bir bağlantı (isteğe bağlı)',
  },
  {
    value: 'idea',
    label: 'Bir girişim fikri',
    question: 'Kimin için ne yapmak istiyorsun?',
    lead: 'Varsa şimdiye kadar denediğin bir şeyi de ekle.',
    linkLabel: 'Denediğin şeyin bağlantısı (isteğe bağlı)',
  },
] as const;
export type IdeaKind = (typeof IDEA_KINDS)[number]['value'];

const optionalLink = z
  .string()
  .trim()
  .regex(/^https?:\/\/[^\s/]+\.[^\s]+$/i, 'Bağlantı https:// ile başlamalı.')
  .max(2000)
  .optional()
  .or(z.literal(''));

export const ideaSchema = z.object({
  kind: z.enum(['problem', 'technology', 'idea'], { error: 'Birini seç.' }),
  problem: text(10, 4000, 'Birkaç cümleyle anlat.'),
  link: optionalLink,
  title: text(3, 200, 'Fikrine kısa bir ad ver.'),
  ...consents,
});
export type IdeaInput = z.infer<typeof ideaSchema>;

/** A title from the first sentence of the answer: at most 60 characters, cut at a word. */
export function suggestTitle(answer: string): string {
  const first =
    answer
      .trim()
      .split(/(?<=[.!?])\s|\n/)[0]
      ?.trim() ?? '';
  const clean = first.replace(/[.!?…]+$/, '');
  if (clean.length <= 60) return clean;
  const cut = clean.slice(0, 60);
  const space = cut.lastIndexOf(' ');
  return `${(space > 30 ? cut.slice(0, space) : cut).trim()}…`;
}

/** "a, b, c" → ["a", "b", "c"], trimmed, empty items dropped. */
export const splitList = (value: string): string[] =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

/** Kurucu olarak başvur (12/12/2026): which path, which role, the idea in one sentence. */
export const FOUNDER_PATHS = [
  { value: 'own_idea', label: 'Kendi fikrimle', description: 'Aklındaki fikri birlikte kuralım.' },
  {
    value: 'studio_venture',
    label: "Stüdyo'nun geliştirdiği bir girişimde",
    description: 'Projelendirdiğimiz girişimlerden birinin kurucu ekibine katıl.',
  },
  {
    value: 'call',
    label: 'Belirli bir proje çağrısına',
    description: 'Açık çağrılardan birine başvur.',
  },
] as const;
export type FounderPath = (typeof FOUNDER_PATHS)[number]['value'];

export const FOUNDER_ROLES = [
  {
    value: 'Teknik',
    label: 'Teknik',
    description: 'Yazılım, donanım ya da ürünün kendisini geliştirmek.',
  },
  {
    value: 'Ürün ve tasarım',
    label: 'Ürün ve tasarım',
    description: 'Kullanıcıyı anlamak, ürünü şekillendirmek.',
  },
  {
    value: 'İş geliştirme ve satış',
    label: 'İş geliştirme ve satış',
    description: 'Müşteri bulmak, ortaklık kurmak, satmak.',
  },
  {
    value: 'Operasyon ve finans',
    label: 'Operasyon ve finans',
    description: 'Şirketi işletmek, parayı ve süreçleri yönetmek.',
  },
  {
    value: 'Henüz emin değilim',
    label: 'Henüz emin değilim',
    description: 'İlk görüşmede birlikte bakalım.',
  },
] as const;

export const founderSchema = z.object({
  path: z.enum(['own_idea', 'studio_venture', 'call'], { error: 'Bir yol seç.' }),
  role: z.string().trim().min(1, 'Bir sorumluluk seç.').max(100),
  role_note: z.string().trim().max(500, 'En fazla 500 karakter.').optional(),
  idea_summary: z.string().trim().max(300, 'En fazla 300 karakter.').optional(),
  idea_id: z.uuid().nullable().optional(),
  interested_projects: z.array(z.uuid()).max(20),
  ...consents,
});
export type FounderInput = z.infer<typeof founderSchema>;

export const MAX_CV = 5 * 1024 * 1024;
export const MAX_PORTFOLIO_IMAGE = 2 * 1024 * 1024;
export const PORTFOLIO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Checks a CV file before upload; returns an error message or null. */
export function cvProblem(file: { type: string; size: number; name: string }): string | null {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))
    return 'CV yalnızca PDF olabilir.';
  if (file.size > MAX_CV) return 'CV en fazla 5 MB olabilir.';
  return null;
}

/** Storage path for a member's file: <uid>/<prefix>-<time>.<ext>, safe characters only. */
export const storagePath = (uid: string, prefix: string, ext: string, now = Date.now()) =>
  `${uid}/${prefix}-${now}.${ext.replace(/[^a-z0-9]/gi, '').toLowerCase()}`;

export const portfolioItemSchema = z.object({
  title: text(1, 200, 'İşe bir ad ver.'),
  description: z.string().trim().max(2000, 'En fazla 2000 karakter.').optional(),
  url: z
    .string()
    .trim()
    .regex(/^https?:\/\/[^\s/]+\.[^\s]+$/i, 'Bağlantı https:// ile başlamalı.')
    .optional()
    .or(z.literal('')),
});

/** Maps database errors from the founding tables to a message. */
export const FOUNDING_ERRORS: Record<string, string> = {
  forms_closed: 'Başvurular şu an kapalı.',
  idea_not_yours: 'Bu fikir senin hesabına ait değil.',
};
