/**
 * Venture page (task 4B.10): what one /girisimler/<slug> page shows. A section with no data is
 * left out entirely (no empty headings). No valuation, round or share data exists to show.
 */
import type { StartupListing } from './data';
import { pageSlug, safeUrl, slugify } from './startups';

export const STAGE_LABEL = {
  research: 'Araştırma',
  validation: 'Doğrulama',
  building: 'Kuruluş',
  launched: 'Lansman',
  scaling: 'Büyüme',
} as const;

/** Image slot names from docs/site-gorseller.md. */
export const ventureSlots = (s: StartupListing) => {
  const slug = pageSlug(s);
  return {
    cover: `girisim-${slug}-kapak`,
    logo: `girisim-${slug}-logo`,
    member: (name: string) => `girisim-${slug}-ekip-${slugify(name)}`,
  };
};

export interface VentureSections {
  about: boolean;
  team: boolean;
  activities: boolean;
  roles: boolean;
  location: boolean;
  links: boolean;
}

export function sectionsOf(s: StartupListing): VentureSections {
  return {
    about: Boolean(s.description?.trim()),
    team: s.team.length > 0,
    activities: s.activities.length > 0,
    roles: s.looking_for_roles.length > 0,
    location: s.lat != null && s.lng != null,
    links: links(s).length > 0,
  };
}

/** Web site first, then social links; only http(s), no duplicates. */
export function links(s: StartupListing): string[] {
  const all = [s.website, ...s.social_urls].map((u) => safeUrl(u ?? null)).filter(Boolean);
  return [...new Set(all as string[])];
}

/** schema.org Organization. Only public listing data; no people beyond the consented team. */
export function organizationJsonLd(s: StartupListing, pageUrl: string, logoUrl?: string) {
  const sameAs = links(s);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: s.name,
    url: safeUrl(s.website) ?? pageUrl,
    mainEntityOfPage: pageUrl,
    ...(s.tagline || s.description ? { description: s.tagline ?? s.description } : {}),
    ...(logoUrl ? { logo: logoUrl } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(s.address
      ? { address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'TR' } }
      : {}),
    ...(s.lat != null && s.lng != null
      ? {
          location: {
            '@type': 'Place',
            geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng },
          },
        }
      : {}),
    ...(s.team.length
      ? {
          member: s.team.map((m) => ({
            '@type': 'OrganizationRole',
            roleName: m.role,
            member: {
              '@type': 'Person',
              name: m.name,
              ...(m.linkedin_url ? { sameAs: m.linkedin_url } : {}),
            },
          })),
        }
      : {}),
  };
}

/** Pages are built for every listing; two listings must not share an address. */
const RESERVED = ['kayit', 'destek-talepleri'];

export function uniquePages(list: StartupListing[]): StartupListing[] {
  const seen = new Set<string>(RESERVED);
  return list.filter((s) => {
    const slug = pageSlug(s);
    if (!slug || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
}
