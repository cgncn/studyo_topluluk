import { z } from 'zod';

/** Startup stages offered on the application form. */
export const STARTUP_STAGES = [
  { value: 'idea', label: 'Fikir' },
  { value: 'prototype', label: 'Prototip' },
  { value: 'first_customers', label: 'İlk müşteriler' },
  { value: 'growth', label: 'Büyüme' },
] as const;

const blankToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);

/** The year-round startup application form (task 4.3). Shared by the site and the panels. */
export const startupApplicationSchema = z.object({
  applicant_name: z.string().trim().min(2, 'Adını ve soyadını yaz').max(200),
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320),
  startup_name: z.string().trim().min(1, 'Girişimin adını yaz').max(200),
  sector: z.string().trim().min(1, 'Sektörü yaz').max(120),
  stage: z.enum(STARTUP_STAGES.map((s) => s.value) as [string, ...string[]], {
    message: 'Bir aşama seç',
  }),
  team_size: z.coerce
    .number({ message: 'Ekipte kaç kişi olduğunu yaz' })
    .int('Tam sayı yaz')
    .min(1, 'En az 1')
    .max(500, 'En fazla 500'),
  description: z
    .string()
    .trim()
    .min(50, 'Girişimini en az 50 karakterle anlat')
    .max(3000, 'En fazla 3,000 karakter'),
  website: z.preprocess(
    blankToUndefined,
    z
      .string()
      .trim()
      .regex(/^https?:\/\/\S+\.\S+/, 'Adres http:// ya da https:// ile başlamalı')
      .max(300)
      .optional(),
  ),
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
};

export const STATUS_LABEL: Record<string, string> = {
  new: 'Alındı',
  in_review: 'Değerlendiriliyor',
  accepted: 'Kabul edildi',
  rejected: 'Olumlu sonuçlanmadı',
};
