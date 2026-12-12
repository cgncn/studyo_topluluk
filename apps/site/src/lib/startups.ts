import type { StartupListing } from './data';
import { MAP_PROJECTION, MAP_VIEW } from './eskisehirMap';

/** Sectors in the listings, alphabetical in Turkish, for the filter. */
export function sectorsOf(list: readonly Pick<StartupListing, 'sector'>[]): string[] {
  const set = new Set(list.map((s) => s.sector?.trim()).filter((s): s is string => !!s));
  return [...set].sort((a, b) => a.localeCompare(b, 'tr'));
}

export const bySector = <T extends Pick<StartupListing, 'sector'>>(
  list: readonly T[],
  sector: string,
) => (sector ? list.filter((s) => s.sector?.trim() === sector) : [...list]);

/** Only links with a web scheme are rendered, whatever came through the sync. */
export const safeUrl = (url: string | null): string | null =>
  url && /^https?:\/\//i.test(url) ? url : null;

export const hostOf = (url: string): string => {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
};

/** Adding is open to anyone; a change goes through the owner's corporate e-mail (12/12/2026). */
export const listingHref = (action: 'add' | 'update' | 'remove', id?: string) =>
  action === 'add'
    ? '/girisimler/kayit'
    : `/girisimler/kayit/duzenle?islem=${action}${id ? `&kayit=${id}` : ''}`;

const TR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };

/** URL- and file-safe name: "Örnek Girişim A.Ş." -> "ornek-girisim-a-s". */
export const slugify = (name: string): string =>
  name
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (c) => TR[c] ?? c)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** The venture's page address segment: its own slug, or one made from its name. */
export const pageSlug = (s: { slug?: string | null; name: string }): string =>
  s.slug || slugify(s.name);

export const ventureHref = (s: { slug?: string | null; name: string }): string =>
  `/girisimler/${pageSlug(s)}`;

/** Activity kinds as the timeline names them. */
export const ACTIVITY_LABEL = {
  milestone: 'Kilometre taşı',
  event: 'Etkinlik ve yarışma',
  achievement: 'Başarı',
} as const;

/** A venture's position on the static Eskişehir map, in map units; null without coordinates. */
export function mapPoint(s: Pick<StartupListing, 'lat' | 'lng'>): { x: number; y: number } | null {
  if (s.lat == null || s.lng == null) return null;
  const { lon0, lat0, kx, ky } = MAP_PROJECTION;
  return {
    x: Math.round((s.lng - lon0) * kx + MAP_VIEW.width / 2),
    y: Math.round((lat0 - s.lat) * ky + MAP_VIEW.height / 2),
  };
}

/** Whether a point falls inside the drawn map (ventures farther out stay in the list only). */
export const inMapView = (p: { x: number; y: number }): boolean =>
  p.x >= 0 && p.x <= MAP_VIEW.width && p.y >= 0 && p.y <= MAP_VIEW.height;
