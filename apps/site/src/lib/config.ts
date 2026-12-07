/** Public build-time settings. Every value is public (PUBLIC_ prefix); none is a secret. */
const env = import.meta.env;

export const ANGEL_SITE_URL: string = env.PUBLIC_ANGEL_SITE_URL || '';
export const PANEL_URL: string = env.PUBLIC_PANEL_URL || '';
export const CF_ANALYTICS_TOKEN: string = env.PUBLIC_CF_ANALYTICS_TOKEN || '';

export interface NavItem {
  label: string;
  href: string;
}

/** Main menu (06-arayuz-ve-web.md, task 4.1). "Birlikte kuralım" goes to the application form. */
export const NAV: NavItem[] = [
  { label: 'Girişimler', href: '/girisimler' },
  { label: 'Etkinlikler', href: '/etkinlikler' },
  { label: 'Destek talepleri', href: '/destek-talepleri' },
  { label: 'Yazılar', href: '/haberler' },
  { label: 'Hakkında', href: '/hakkimizda' },
];
export const CTA: NavItem = { label: 'Birlikte kuralım', href: '/basvuru' };
export const LOGIN: NavItem = { label: 'Giriş', href: '/giris' };

export const FOOTER_LINKS: NavItem[] = [
  { label: 'Hakkımızda', href: '/hakkimizda' },
  { label: 'Yazılar', href: '/haberler' },
  { label: 'Sosyal medya', href: '/sosyal-medya' },
  { label: 'İnovasyon merkezi', href: '/inovasyon-merkezi' },
  { label: 'Açık veri', href: '/acik-veri' },
  { label: 'Açık kaynak', href: '/acik-kaynak' },
  { label: 'KVKK aydınlatma metni', href: '/kvkk' },
  { label: 'Kullanım şartları', href: '/kullanim-sartlari' },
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
