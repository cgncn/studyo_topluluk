import { z } from 'zod';

/**
 * Girişiminle başvur (/basvuru), rewritten as a two-part onboarding flow (Çağan, 12/12/2026).
 * For incorporated, active startups of any sector. A startup picks one or both ways of working
 * with Stüdyo: building something together, or joining the startup community (the latter is the
 * door to the independent startup panel, task 6.7). Details such as stage, team or revenue are
 * asked later, only when needed.
 */
export const STARTUP_TRACKS = [
  {
    value: 'codevelop',
    label: 'Birlikte bir şey geliştirelim',
    description:
      "Stüdyo'yla yeni bir ürün, pilot veya iş hattı üzerine görüşün. İş birliğinin kapsamına göre pay dahil farklı ortaklık modellerini görüşebiliriz.",
  },
  {
    value: 'community',
    label: 'Girişim topluluğuna katılalım',
    description: "Eskişehir'de faaliyet gösteren girişimlerle bağlantı kurun.",
  },
] as const;
export type StartupTrack = (typeof STARTUP_TRACKS)[number]['value'];

export const ESKISEHIR_TIES = [
  { value: 'active', label: 'Burada aktif çalışıyoruz' },
  { value: 'planning', label: 'Burada faaliyet başlatmayı planlıyoruz' },
  { value: 'exploring', label: 'Bu olasılığı araştırıyoruz' },
] as const;
export type EskisehirTie = (typeof ESKISEHIR_TIES)[number]['value'];

const blankToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const enumOf = <T extends readonly { value: string }[]>(list: T) =>
  list.map((x) => x.value) as unknown as [T[number]['value'], ...T[number]['value'][]];

export const webUrl = z
  .string()
  .trim()
  .regex(/^https?:\/\/\S+\.\S+/, 'Adres http:// ya da https:// ile başlamalı')
  .max(300);

/** Each step of the flow checks its own part; the whole object is checked again on submit. */
export const startupApplicationSchema = z.object({
  tracks: z
    .array(z.enum(enumOf(STARTUP_TRACKS)))
    .min(1, 'En az bir yol seç')
    .max(STARTUP_TRACKS.length),
  startup_name: z.string().trim().min(1, 'Girişiminin adını yaz').max(200),
  website: z.preprocess(blankToUndefined, webUrl.optional()),
  description: z
    .string()
    .trim()
    .min(20, 'Birkaç cümleyle anlat')
    .max(3000, 'En fazla 3,000 karakter'),
  eskisehir: z.enum(enumOf(ESKISEHIR_TIES), { message: 'Birini seç' }),
  /** the map listing the visitor came from, when any */
  listing_id: z.preprocess(blankToUndefined, z.uuid().optional()),
  applicant_name: z.string().trim().min(2, 'Adını ve soyadını yaz').max(200),
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320),
  consent: z.literal(true, { message: 'Devam etmek için açık rızanı işaretle' }),
});

export type StartupApplication = z.infer<typeof startupApplicationSchema>;

/** Splits a valid form into the RPC arguments; the payload holds everything but name and e-mail. */
export function toSubmission(app: StartupApplication) {
  const { applicant_name, email, consent, ...payload } = app;
  return { applicant_name, email, consent, payload };
}

/** Database error codes from submit_application, as messages for the applicant. */
export const SUBMIT_ERRORS: Record<string, string> = {
  rate_limited: 'Aynı e-posta adresinden günde en fazla 3 başvuru yapılabilir. Yarın yeniden dene.',
  consent_required: 'Devam etmek için açık rızanı işaretle.',
  invalid_email: 'Geçerli bir e-posta adresi yaz.',
  invalid_name: 'Adını ve soyadını yaz.',
  listing_change_needs_sign_in: 'Kaydı değiştirmek için kurumsal e-postanla giriş yapmalısın.',
  not_listing_owner: 'Bu e-posta adresi kaydın alan adıyla eşleşmiyor.',
  listing_not_found: 'Bu kayıt artık haritada değil.',
  sign_in_required: 'Devam etmek için giriş yapmalısın.',
};

export const STATUS_LABEL: Record<string, string> = {
  new: 'Alındı',
  in_review: 'Değerlendiriliyor',
  accepted: 'Kabul edildi',
  rejected: 'Olumlu sonuçlanmadı',
};

/** The first answer promised after a startup or founder application (Çağan, 12/12/2026). */
export const FIRST_REPLY =
  'Başvurun bize ulaştı. 2 iş günü içinde senden ek bilgi isteyeceğiz, seni görüşmeye davet edeceğiz veya değerlendirme sonucunu paylaşacağız.';
