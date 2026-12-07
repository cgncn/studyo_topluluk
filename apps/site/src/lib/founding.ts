import { z } from 'zod';

/** Kuruluş forms (task 4B.7): client-side checks mirroring the database constraints. */

export const STATUS_LABEL: Record<string, string> = {
  new: 'Alındı',
  in_review: 'İnceleniyor',
  projectized: 'Projelendirildi',
  team_forming: 'Ekip kuruluyor',
  closed: 'Kapandı',
};

export const TIME_OPTIONS = [
  { value: 'Haftada birkaç saat', label: 'Haftada birkaç saat' },
  { value: 'Yarı zamanlı', label: 'Yarı zamanlı' },
  { value: 'Tam zamanlı', label: 'Tam zamanlı' },
] as const;

const text = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, `En fazla ${max} karakter.`);

const consents = {
  kvkk: z.literal(true, { error: 'Devam etmek için KVKK onayı gerekir.' }),
  terms: z.literal(true, { error: 'Devam etmek için kullanım şartlarını kabul etmelisin.' }),
};

export const ideaSchema = z.object({
  title: text(3, 200, 'Fikrine kısa bir ad ver.'),
  problem: text(10, 4000, 'Problemi en az 10 karakterle anlat.'),
  audience: text(2, 1000, 'Kimin için olduğunu yaz.'),
  sector: z.string().trim().max(200, 'En fazla 200 karakter.').optional(),
  current_state: text(2, 2000, 'Şu an nerede olduğunu yaz.'),
  owner_role: text(2, 500, 'Bu işte hangi rolü üstlenmek istediğini yaz.'),
  time_commitment: text(1, 200, 'Ayırabileceğin zamanı seç.'),
  ...consents,
});
export type IdeaInput = z.infer<typeof ideaSchema>;

/** "a, b, c" → ["a", "b", "c"], trimmed, empty items dropped. */
export const splitList = (value: string): string[] =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const founderSchema = z.object({
  about: z.string().trim().max(4000, 'En fazla 4000 karakter.').optional(),
  skills: z
    .array(z.string().max(100))
    .min(1, 'En az bir beceri yaz.')
    .max(30, 'En fazla 30 beceri.'),
  sectors: z.array(z.string().max(100)).max(20, 'En fazla 20 sektör.'),
  time_commitment: text(1, 200, 'Ayırabileceğin zamanı seç.'),
  interested_projects: z.array(z.string().uuid()).max(20),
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
};
