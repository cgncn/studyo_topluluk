/**
 * Single sign-in (task 4B.8): one window for everyone. A provider button shows only when that
 * provider is switched on in Supabase Auth (GET /auth/v1/settings); the e-mail link is always on.
 */
export const SIGN_IN = {
  title: "Stüdyo'ya hoş geldin",
  githubNote: 'yazılımcılara öneriyoruz',
  footer:
    'Hesabın yoksa otomatik oluşturulur. Devam ederek KVKK aydınlatma metnini okuduğunu kabul edersin.',
  email: 'E-posta ile bağlantı gönder',
  welcomeNote: "CV'ni, portföyünü ve diğer ayrıntıları sonra profiline ekleyebilirsin.",
  /** account screen opened from a Girişimler card (?kayit=1) */
  signupTitle: 'Hesap oluştur',
  haveAccount: 'Zaten üye misin?',
  signIn: 'Giriş yap',
  noAccount: 'Hesabın yok mu?',
  signUp: 'Hesap oluştur',
  nextNote: 'Hesabın hazır olunca kaldığın yerden devam edeceksin.',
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
