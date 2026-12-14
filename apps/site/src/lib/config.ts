/** Public build-time settings. Every value is public (PUBLIC_ prefix); none is a secret. */
const env = import.meta.env;

export const ANGEL_SITE_URL: string = env.PUBLIC_ANGEL_SITE_URL || '';
export const PANEL_URL: string = env.PUBLIC_PANEL_URL || '';
export const CF_ANALYTICS_TOKEN: string = env.PUBLIC_CF_ANALYTICS_TOKEN || '';

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Top bar (liquid glass redesign): the logo alone in a glass bubble on the left, a two-way glass
 * switch in the middle, a round glass profile button on the right. Kuruluş lives inside
 * Girişimler now. On the home page the switch shows Girişimler as the default side.
 */
export const NAV: NavItem[] = [
  { label: 'Girişimler', href: '/girisimler' },
  { label: 'Etkinlikler', href: '/etkinlikler' },
];
/** Switch side that is selected on the home page. */
export const NAV_DEFAULT = 0;
/** Round profile button: Giriş for visitors, Profilim once a session is stored in the browser. */
export const LOGIN: NavItem = { label: 'Giriş yap', href: '/giris' };
export const PROFILE: NavItem = { label: 'Profilim', href: '/profil' };

/** Pages that belong to a switch side without living under its address. */
const SIDE_PAGES: Record<string, number> = {
  '/acik-cagrilar': 0,
  '/fikrini-getir': 0,
  '/kurucu-basvurusu': 0,
};

/** Index of the switch side for a path, or -1 when the page belongs to neither side. */
export const navSide = (path: string): number => {
  if (path === '/') return NAV_DEFAULT;
  const clean = path.replace(/\/$/, '');
  if (clean in SIDE_PAGES) return SIDE_PAGES[clean]!;
  return NAV.findIndex((item) => path === item.href || path.startsWith(`${item.href}/`));
};

/** Main call to action: home page hero and the call section (sections 1 and 5). */
export const CTA: NavItem = { label: 'Beraber kuralım', href: '/girisimler#kurulus' };

/** Section tabs: Yarışmalar under Etkinlikler. (Destek talepleri gave way to Kuruluş, 4B.7.) */
export const SECTION_TABS: Record<string, NavItem[]> = {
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
  { label: 'Yatırımlar', href: '/yatirimlar' },
  { label: 'Raporlar', href: '/raporlar' },
  { label: 'Açık veri', href: '/acik-veri' },
  { label: 'Açık kaynak', href: '/acik-kaynak' },
];
export const FOOTER_LEGAL: NavItem[] = [
  { label: 'KVKK aydınlatma metni', href: '/kvkk' },
  { label: 'Kullanım şartları', href: '/kullanim-sartlari' },
];
export const SOCIAL: NavItem = { label: 'Sosyal medya hesaplarımız', href: '/sosyal-medya' };

/** docs/site-metinleri.md (4. sürüm), section 10. */
export const FOOTER_SIGNATURE = 'İlk iz insandan.';
export const FOOTER_ABOUT =
  "Stüdyo, Eskişehir'den bir girişim stüdyosu. Fikirleri ve girişimcileri buluşturuyor, girişimlere ortak oluyoruz.";

/** Old addresses and where they went (public/_redirects mirrors this, 301). */
export const REDIRECTS: [from: string, to: string][] = [
  ['/hakkimizda', '/#biz'],
  ['/destek-talepleri', '/girisimler#kurulus'],
  ['/girisimler/destek-talepleri', '/girisimler#kurulus'],
  ['/kurulus', '/girisimler#kurulus'],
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
