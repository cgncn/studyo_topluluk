/** Public build-time settings. Every value is public (PUBLIC_ prefix); none is a secret. */
const env = import.meta.env;

export const ANGEL_SITE_URL: string = env.PUBLIC_ANGEL_SITE_URL || '';
export const PANEL_URL: string = env.PUBLIC_PANEL_URL || '';
export const CF_ANALYTICS_TOKEN: string = env.PUBLIC_CF_ANALYTICS_TOKEN || '';

export interface NavItem {
  label: string;
  href: string;
}

/** Top bar (task 4B.1): at most three links in the middle, "Giriş" on the right. */
export const NAV: NavItem[] = [
  { label: 'Girişimler', href: '/girisimler' },
  { label: 'Etkinlikler', href: '/etkinlikler' },
  { label: 'Yazılar', href: '/haberler' },
];
export const LOGIN: NavItem = { label: 'Giriş', href: '/giris' };

/** Main call to action, on the home page hero and closing section (task 4B.3). */
export const CTA: NavItem = { label: 'Gel, beraber kuralım', href: '/basvuru' };

/** Section tabs: Destek talepleri under Girişimler, Yarışmalar under Etkinlikler. */
export const SECTION_TABS: Record<string, NavItem[]> = {
  girisimler: [
    { label: 'Girişimler', href: '/girisimler' },
    { label: 'Destek talepleri', href: '/girisimler/destek-talepleri' },
  ],
  etkinlikler: [
    { label: 'Etkinlikler', href: '/etkinlikler' },
    { label: 'Yarışmalar', href: '/etkinlikler/yarismalar' },
  ],
};

/** Footer: two link columns (corporate and legal); the angel network link is added when set. */
export const FOOTER_CORPORATE: NavItem[] = [
  { label: 'Biz kimiz', href: '/#biz' },
  { label: 'Yazılar', href: '/haberler' },
  { label: 'İnovasyon merkezi', href: '/inovasyon-merkezi' },
  { label: 'Açık veri', href: '/acik-veri' },
  { label: 'Açık kaynak', href: '/acik-kaynak' },
];
export const FOOTER_LEGAL: NavItem[] = [
  { label: 'KVKK aydınlatma metni', href: '/kvkk' },
  { label: 'Kullanım şartları', href: '/kullanim-sartlari' },
];
export const SOCIAL: NavItem = { label: 'Sosyal medya hesaplarımız', href: '/sosyal-medya' };

/** docs/site-metinleri.md (3. sürüm), section 14. */
export const FOOTER_SIGNATURE = 'İlk iz insandan.';
export const FOOTER_ABOUT =
  'Stüdyo, Eskişehir merkezli bir girişim stüdyosu. Fikirleri projelendiriyor, kurucu ekipleri kuruyor ve girişimlere ortak oluyoruz.';

/** Old addresses and where they went (public/_redirects mirrors this, 301). */
export const REDIRECTS: [from: string, to: string][] = [
  ['/hakkimizda', '/#biz'],
  ['/destek-talepleri', '/girisimler/destek-talepleri'],
  ['/yarismalar', '/etkinlikler/yarismalar'],
];

/** True when `href` is the current page or one of its children. */
export const isActive = (href: string, path: string): boolean =>
  href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);

/** Repositories listed on the Açık kaynak page ("owner/name", comma separated). */
export const OPEN_SOURCE_REPOS: string[] = (
  (import.meta.env.PUBLIC_GITHUB_REPOS as string | undefined) || 'cgncn/studyo_topluluk'
)
  .split(',')
  .map((r: string) => r.trim())
  .filter(Boolean);
