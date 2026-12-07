import { z } from 'zod';

/** What a map listing request asks for (task 4.4); the panel approves it before it is published. */
export const MAP_ACTIONS = ['add', 'update', 'remove'] as const;
export type MapAction = (typeof MAP_ACTIONS)[number];

const blank = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalText = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());

export const mapListingSchema = z
  .object({
    action: z.enum(MAP_ACTIONS),
    listing_id: z.preprocess(blank, z.uuid().optional()),
    applicant_name: z.string().trim().min(2, 'Adını ve soyadını yaz').max(200),
    email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320),
    startup_name: z.string().trim().min(1, 'Girişimin adını yaz').max(200),
    sector: optionalText(120),
    address: optionalText(300),
    website: z.preprocess(
      blank,
      z
        .string()
        .trim()
        .regex(/^https?:\/\/\S+\.\S+/, 'Adres http:// ya da https:// ile başlamalı')
        .max(300)
        .optional(),
    ),
    contact_email: z.preprocess(
      blank,
      z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320).optional(),
    ),
    note: optionalText(1000),
    consent: z.literal(true, { message: 'Devam etmek için açık rızanı işaretle' }),
  })
  .superRefine((v, ctx) => {
    if (v.action !== 'add' && !v.listing_id)
      ctx.addIssue({ code: 'custom', path: ['listing_id'], message: 'Kaydı listeden seç' });
    if (v.action === 'add' && !v.sector)
      ctx.addIssue({ code: 'custom', path: ['sector'], message: 'Sektörü yaz' });
    if (v.action === 'add' && !v.address)
      ctx.addIssue({ code: 'custom', path: ['address'], message: 'Adresi yaz' });
  });

export type MapListingRequest = z.infer<typeof mapListingSchema>;

export function toMapSubmission(req: MapListingRequest) {
  const { applicant_name, email, consent, ...payload } = req;
  return { applicant_name, email, consent, payload };
}

export const MAP_ACTION_LABEL: Record<MapAction, string> = {
  add: 'Haritaya ekle',
  update: 'Bilgimi güncelle',
  remove: 'Kaydımı kaldır',
};
