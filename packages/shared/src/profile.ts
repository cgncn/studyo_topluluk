import { z } from 'zod';

/**
 * Member profile (task 4.7). The link rules are the same as the database CHECK constraints in
 * 20261207130000_member_profiles.sql: https only and the platform's own domain or a subdomain.
 */
export const SOCIAL_PATTERNS = {
  linkedin_url: /^https:\/\/([a-z0-9-]+\.)*linkedin\.com(\/\S*)?$/i,
  x_url: /^https:\/\/([a-z0-9-]+\.)*(x|twitter)\.com(\/\S*)?$/i,
  instagram_url: /^https:\/\/([a-z0-9-]+\.)*instagram\.com(\/\S*)?$/i,
  github_url: /^https:\/\/([a-z0-9-]+\.)*github\.com(\/\S*)?$/i,
  website_url: /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i,
} as const;

export type SocialField = keyof typeof SOCIAL_PATTERNS;

export const SOCIAL_FIELDS: { name: SocialField; label: string; example: string }[] = [
  { name: 'linkedin_url', label: 'LinkedIn', example: 'https://www.linkedin.com/in/kullanici' },
  { name: 'x_url', label: 'X', example: 'https://x.com/kullanici' },
  { name: 'instagram_url', label: 'Instagram', example: 'https://www.instagram.com/kullanici' },
  { name: 'github_url', label: 'GitHub', example: 'https://github.com/kullanici' },
  { name: 'website_url', label: 'Web sitesi', example: 'https://ornek.com' },
];

const blankToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);
const optional = (max: number, message: string) =>
  z.preprocess(blankToNull, z.string().trim().max(max, message).nullable());
const social = (field: SocialField, label: string) =>
  z.preprocess(
    blankToNull,
    z
      .string()
      .trim()
      .max(300, 'En fazla 300 karakter')
      .regex(SOCIAL_PATTERNS[field], `https:// ile başlayan bir ${label} adresi yaz`)
      .nullable(),
  );

export const profileSchema = z.object({
  full_name: optional(120, 'En fazla 120 karakter'),
  headline: optional(120, 'En fazla 120 karakter'),
  bio: optional(600, 'En fazla 600 karakter'),
  city: optional(80, 'En fazla 80 karakter'),
  linkedin_url: social('linkedin_url', 'LinkedIn'),
  x_url: social('x_url', 'X'),
  instagram_url: social('instagram_url', 'Instagram'),
  github_url: social('github_url', 'GitHub'),
  website_url: social('website_url', 'web sitesi'),
  profile_public: z.boolean(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const signUpSchema = z.object({
  full_name: z.string().trim().min(2, 'Adını ve soyadını yaz').max(120),
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320),
  consent: z.literal(true, { message: 'Üye olmak için açık rızanı işaretle' }),
});

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi yaz').max(320),
});
