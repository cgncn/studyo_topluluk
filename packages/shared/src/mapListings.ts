import { z } from 'zod';

/**
 * Harita kaydı (task 4.4, simplified 12/12/2026). The public form only adds a startup; the panel
 * approves it before it is published. Updating or removing a listing needs a sign-in with an
 * address on the listing's own domain (submit_listing_change checks it in the database), so
 * nobody can remove someone else's startup.
 */
export const MAP_ACTIONS = ['add', 'update', 'remove'] as const;
export type MapAction = (typeof MAP_ACTIONS)[number];

const blank = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalText = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
const optionalUrl = z.preprocess(
  blank,
  z
    .string()
    .trim()
    .regex(/^https?:\/\/\S+\.\S+/, 'Adres http:// ya da https:// ile başlamalı')
    .max(300)
    .optional(),
);
const optionalEmail = z.preprocess(
  blank,
  z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320).optional(),
);

/** Adding a startup: the public form. */
export const mapListingSchema = z.object({
  action: z.literal('add').default('add'),
  startup_name: z.string().trim().min(1, 'Girişiminin adını yaz').max(200),
  sector: z.string().trim().min(1, 'Sektörü yaz').max(120),
  address: z.string().trim().min(1, 'Adresi yaz').max(300),
  website: optionalUrl,
  contact_email: optionalEmail,
  applicant_name: z.string().trim().min(2, 'Adını ve soyadını yaz').max(200),
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320),
  consent: z.literal(true, { message: 'Devam etmek için açık rızanı işaretle' }),
});

export type MapListingRequest = z.infer<typeof mapListingSchema>;

export function toMapSubmission(req: MapListingRequest) {
  const { applicant_name, email, consent, ...payload } = req;
  return { applicant_name, email, consent, payload };
}

/** Changing a listing as its verified owner; only the changed fields are sent. */
export const listingChangeSchema = z.object({
  sector: optionalText(120),
  address: optionalText(300),
  website: optionalUrl,
  contact_email: optionalEmail,
  note: optionalText(1000),
});
export type ListingChange = z.infer<typeof listingChangeSchema>;

export const MAP_ACTION_LABEL: Record<MapAction, string> = {
  add: 'Haritaya ekle',
  update: 'Bilgimi güncelle',
  remove: 'Kaydımı kaldır',
};

/** Free mail domains prove nothing about a company; mirrors private.is_free_mail. */
export const FREE_MAIL = new Set([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'hotmail.com.tr',
  'outlook.com',
  'outlook.com.tr',
  'live.com',
  'msn.com',
  'yahoo.com',
  'yahoo.com.tr',
  'icloud.com',
  'me.com',
  'yandex.com',
  'yandex.com.tr',
  'proton.me',
  'protonmail.com',
  'mail.ru',
  'gmx.com',
  'aol.com',
]);

/** Host of a web address without "www.", lower case; mirrors private.web_host. */
export function webHost(url: string | null | undefined): string | null {
  const m = /^https?:\/\/([^/:?#\s]+)/i.exec(url ?? '');
  return m?.[1] ? m[1].toLowerCase().replace(/^www\./, '') || null : null;
}

const domainOf = (email: string | null | undefined) =>
  (email ?? '').trim().toLowerCase().split('@')[1] ?? '';

/** The domains (or exact address) whose mail can change a listing, for the hint on the form. */
export function ownerDomains(listing: { website: string | null; contact_email: string | null }): {
  domains: string[];
  exact: string | null;
} {
  const domains = [webHost(listing.website), domainOf(listing.contact_email)].filter(
    (d): d is string => !!d && !FREE_MAIL.has(d),
  );
  const contact = listing.contact_email?.trim().toLowerCase() || null;
  return {
    domains: [...new Set(domains)],
    exact: contact && FREE_MAIL.has(domainOf(contact)) ? contact : null,
  };
}

/** Whether an address may change a listing; mirrors private.owns_listing. */
export function ownsListing(
  email: string | null | undefined,
  listing: { website: string | null; contact_email: string | null },
): boolean {
  const e = (email ?? '').trim().toLowerCase();
  if (!e) return false;
  if (e === listing.contact_email?.trim().toLowerCase()) return true;
  return ownerDomains(listing).domains.includes(domainOf(e));
}
