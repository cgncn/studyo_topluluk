/**
 * İz duvarı story cards (Çağan, 12/12/2026): entries become glass cards with a readable address,
 * the story in paragraphs and milestones oldest first; sample cards appear only on branch
 * previews of an empty wall, never in production.
 */
import {
  FRAMES,
  hasWallPhoto,
  matOf,
  wallPaths,
  wallTile,
  wallTileUrl,
} from '../src/lib/izBackdrop';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IzEntry } from '../src/lib/data';
import { isPreviewBuild, paragraphs, toCards } from '../src/lib/izler';

const entry = (over: Partial<IzEntry> = {}): IzEntry => ({
  id: '33333333-3333-4333-8333-333333333333',
  founder_name: 'Örnek Girişimci',
  startup_name: 'Örnek Girişim',
  startup_url: 'https://example.test',
  year: 2026,
  photo_path: '33333333-3333-4333-8333-333333333333/0f8b6a2e-1c3d-4e5f-8a9b.jpg',
  sort: 1,
  sector: 'Enerji',
  story: 'Birinci paragraf.\n\nİkinci paragraf.',
  milestones: [
    { date: '2026-05-01', title: 'İlk satış' },
    { date: '2025-01-10', title: 'Kuruluş' },
    { date: '10/01/2025', title: 'Bozuk tarih' },
    { date: '2026-06-01', title: '  ' },
  ],
  ...over,
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('iz cards', () => {
  it('turn entries into cards with story, sector and milestones', () => {
    vi.stubEnv('PUBLIC_SUPABASE_URL', 'https://db.example.test');
    const [card] = toCards([entry()]);
    expect(card).toMatchObject({
      slug: 'ornek-girisim',
      name: 'Örnek Girişim',
      founder: 'Örnek Girişimci',
      sector: 'Enerji',
      story: ['Birinci paragraf.', 'İkinci paragraf.'],
      link: 'https://example.test',
      sample: false,
    });
    expect(card!.milestones.map((m) => m.title)).toEqual(['Kuruluş', 'İlk satış']);
    expect(card!.src).toMatch(/^https:\/\/db\.example\.test\/storage\/v1\/object\/public\/iz\//);
  });

  it('give each card a unique address and fall back to the founder name', () => {
    vi.stubEnv('PUBLIC_SUPABASE_URL', 'https://db.example.test');
    const other = '44444444-4444-4444-8444-444444444444';
    const cards = toCards([
      entry(),
      entry({ id: other, photo_path: `${other}/abcdefgh.jpg` }),
      entry({ id: other, startup_name: null, photo_path: `${other}/abcdefgh.jpg` }),
    ]);
    expect(cards.map((c) => c.slug)).toEqual([
      'ornek-girisim',
      'ornek-girisim-44444444',
      'ornek-girisimci',
    ]);
    expect(cards[2]!.name).toBe('Örnek Girişimci');
  });

  it('leave out entries whose photo path is not a published photo', () => {
    vi.stubEnv('PUBLIC_SUPABASE_URL', 'https://db.example.test');
    expect(toCards([entry({ photo_path: '../x.jpg' })])).toEqual([]);
  });

  it('tolerate missing story fields', () => {
    vi.stubEnv('PUBLIC_SUPABASE_URL', 'https://db.example.test');
    const [card] = toCards([entry({ sector: null, story: null, milestones: null })]);
    expect(card).toMatchObject({ sector: null, story: [], milestones: [] });
    expect(paragraphs('  \n\n ')).toEqual([]);
  });

  it('show samples only on branch previews', () => {
    vi.stubEnv('CF_PAGES_BRANCH', 'main');
    vi.stubEnv('PUBLIC_IZ_ORNEK', '');
    expect(isPreviewBuild()).toBe(false);
    vi.stubEnv('CF_PAGES_BRANCH', 'iz-wall-stories');
    expect(isPreviewBuild()).toBe(true);
  });
});

describe('iz wall backdrop', () => {
  it('draws the same wall on every build', () => {
    expect(wallPaths()).toEqual(wallPaths());
    expect(wallPaths()).toHaveLength(FRAMES.length * 4);
    expect(wallPaths().every((d) => d.startsWith('M') && !d.includes('NaN'))).toBe(true);
  });

  it('keeps every frame on the wall', () => {
    for (const f of FRAMES) {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.y - 32).toBeGreaterThanOrEqual(0);
      expect(f.x + f.w).toBeLessThanOrEqual(1600);
      expect(f.y + f.h).toBeLessThanOrEqual(860);
      const mat = matOf(f);
      expect(mat.w).toBeGreaterThan(0);
      expect(mat.h).toBeGreaterThan(0);
    }
  });

  it('switches to the photo only when the file is there', () => {
    expect(hasWallPhoto({ '../assets/gorseller/hero-eskisehir.jpg': {} })).toBe(false);
    expect(hasWallPhoto({ '../assets/gorseller/iz-duvari-arka.jpg': {} })).toBe(true);
    expect(hasWallPhoto({ '../assets/gorseller/iz-duvari-arka-mobil.jpg': {} })).toBe(false);
  });
});

describe('iz wall tile', () => {
  it('is a self-contained svg without colour codes', () => {
    const svg = wallTile();
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(/i);
    expect(wallTileUrl()).toMatch(/^url\("data:image\/svg\+xml,/);
  });
});
