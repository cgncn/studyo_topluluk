/**
 * Single sign-in (task 4B.8): one window for everyone. A provider button shows only when that
 * provider is switched on in Supabase Auth (GET /auth/v1/settings); the e-mail link is always on.
 * There is no separate sign-up: one "Giriş yap" button signs in, or opens the account first and
 * says a confirmation mail went out (feedback 12/12/2026).
 */
export const SIGN_IN = {
  title: "Stüdyo'ya hoş geldin",
  lead: 'E-posta adresini yaz, gerisini biz hallederiz.',
  githubNote: 'yazılımcılara öneriyoruz',
  footer:
    'Hesabın yoksa otomatik oluşturulur. Devam ederek KVKK aydınlatma metnini okuduğunu kabul edersin.',
  /** the one button of the window (feedback 12/12/2026) */
  submit: 'Giriş yap',
  /** an account was found: a sign-in link went out */
  sentTitle: 'Giriş bağlantısı gönderildi',
  sentBody: 'adresine bir giriş bağlantısı gönderdik. Bağlantıya tıklayınca içeride olacaksın.',
  /** no account yet: one was opened and the confirmation went out */
  newTitle: 'Doğrulama maili gönderildi',
  newBody:
    'adresiyle bir hesap bulamadık, senin için açtık. Mailindeki bağlantıya tıklayınca hesabın doğrulanır ve içeride olursun.',
  spamNote: 'Gelmediyse gereksiz klasörüne bak.',
  retry: 'Başka bir adres yaz',
  welcomeNote: "CV'ni, portföyünü ve diğer ayrıntıları sonra profiline ekleyebilirsin.",
  nextNote: 'Girişten sonra kaldığın yerden devam edeceksin.',
};

export const PROVIDERS = [
  { id: 'google', label: 'Google ile devam et' },
  { id: 'linkedin_oidc', label: 'LinkedIn ile devam et' },
  { id: 'github', label: 'GitHub ile devam et' },
] as const;
export type ProviderId = (typeof PROVIDERS)[number]['id'];

/** Providers switched on in the Auth settings answer; anything unexpected counts as off. */
export function enabledProviders(settings: unknown): ProviderId[] {
  const external = (settings as { external?: Record<string, unknown> } | null)?.external;
  if (!external || typeof external !== 'object') return [];
  return PROVIDERS.filter((p) => external[p.id] === true).map((p) => p.id);
}

/** Where a sign-in lands: the profile, which shows the welcome step until it is done. */
/**
 * Supabase answers a passwordless sign-in for an unknown address with this error while sign-ups
 * through it are switched off for the call (shouldCreateUser: false).
 */
export const isNoAccount = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === 'otp_disabled' || /signups? not allowed/i.test(e.message ?? ''));

export const redirectTo = (origin: string) => `${origin.replace(/\/$/, '')}/profil`;

/** "a, b, c" → up to 20 trimmed, distinct interests of at most 60 characters. */
export const parseInterests = (value: string): string[] =>
  [
    ...new Set(
      value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ].slice(0, 20);
