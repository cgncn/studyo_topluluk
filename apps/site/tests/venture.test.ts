import { describe, expect, it } from 'vitest';
import type { StartupListing } from '../src/lib/data';
import { nextScroll } from '../src/lib/showcase';
import { pageSlug, ventureHref } from '../src/lib/startups';
import {
  links,
  organizationJsonLd,
  sectionsOf,
  uniquePages,
  ventureSlots,
} from '../src/lib/venture';

const bare: StartupListing = {
  id: '1',
  name: 'Örnek Girişim Ş',
  sector: null,
  address: null,
  lat: null,
  lng: null,
  website: null,
  contact_email: null,
  studio_member: false,
  slug: null,
  tagline: null,
  description: null,
  stage: null,
  social_urls: [],
  looking_for_roles: [],
  team: [],
  activities: [],
};
const full: StartupListing = {
  ...bare,
  id: '2',
  name: 'Örnek Dolu',
  slug: 'ornek-dolu',
  description: 'Örnek açıklama.',
  tagline: 'Örnek tanım.',
  website: 'https://ornek.example.test',
  social_urls: ['https://example.test/ornek', 'javascript:alert(1)', 'https://ornek.example.test'],
  lat: 39.77,
  lng: 30.52,
  looking_for_roles: ['Örnek rol'],
  team: [{ name: 'Örnek Kişi', role: 'Kurucu', linkedin_url: null }],
  activities: [{ date: '2026-11-01', kind: 'event', title: 'Örnek', link_url: null }],
};

describe('venture pages (4B.10)', () => {
  it('leaves out every section without data', () => {
    expect(Object.values(sectionsOf(bare)).some(Boolean)).toBe(false);
    expect(Object.values(sectionsOf(full)).every(Boolean)).toBe(true);
  });

  it('makes a page address from the name when no slug is set', () => {
    expect(pageSlug(bare)).toBe('ornek-girisim-s');
    expect(ventureHref(full)).toBe('/girisimler/ornek-dolu');
    expect(ventureSlots(full).member('Örnek Kişi')).toBe('girisim-ornek-dolu-ekip-ornek-kisi');
  });

  it('keeps only web links, without duplicates', () => {
    expect(links(full)).toEqual(['https://ornek.example.test', 'https://example.test/ornek']);
  });

  it('builds one page per address and never over a fixed route', () => {
    const pages = uniquePages([full, { ...full, id: '3' }, { ...bare, slug: 'kayit' }]);
    expect(pages.map((p) => p.id)).toEqual(['2']);
  });

  it('describes the venture as a schema.org Organization without money fields', () => {
    const ld = organizationJsonLd(full, 'https://example.test/girisimler/ornek-dolu');
    expect(ld['@type']).toBe('Organization');
    expect(ld.sameAs).toEqual(links(full));
    expect(JSON.stringify(ld)).not.toMatch(/valuation|funding|investor|equity/i);
    expect(organizationJsonLd(bare, 'https://example.test/x')).not.toHaveProperty('member');
  });

  it('showcase scroll starts over at the end', () => {
    expect(nextScroll(10, 100, 1)).toBe(11);
    expect(nextScroll(99.8, 100, 0.4)).toBe(0);
  });
});
