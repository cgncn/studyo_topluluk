// @vitest-environment node
/**
 * Home page narrative (task 4B.12, site-metinleri v4), checked on the static build: section
 * order, the call to action in the hero, six sketch scenes under #nasil, the short manifesto at
 * #biz, the signature line, and the words the copy rules forbid. The numbers scene now sits on
 * the Girişimler page. Run `pnpm build` first; CI builds before testing.
 */
import { JSDOM } from 'jsdom';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CTA } from '../src/lib/config';
import { CALL, MANIFESTO, SCENES } from '../src/lib/content';

const DIST = join(import.meta.dirname, '..', 'dist');
const INDEX = join(DIST, 'index.html');
const STARTUPS = join(DIST, 'girisimler', 'index.html');
const load = (file: string) =>
  existsSync(file) ? new JSDOM(readFileSync(file, 'utf8')).window.document : null!;

describe.skipIf(!existsSync(INDEX))('home page', () => {
  const doc = load(INDEX);
  const main = () => doc.querySelector('main') ?? doc.body;

  it('tells the story in the order of site-metinleri.md', () => {
    const headings = [...main().querySelectorAll('h1, h2')].map((h) => h.textContent!.trim());
    const order = [
      'Bir iz bırak.',
      'Ne, neden, nasıl',
      'Manifesto',
      SCENES.title,
      CALL.lead,
      'İz duvarı',
      'Ekip aradığımız projeler',
      'Bir sonraki buluşma',
    ];
    const at = order.map((t) => headings.findIndex((h) => h.startsWith(t)));
    expect(
      at.every((i) => i >= 0),
      JSON.stringify(headings),
    ).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('leaves out the sections 4B.12 removed', () => {
    const text = main().textContent!;
    for (const gone of [
      'Kurucuları nerede buluyoruz',
      'Neden Eskişehir?',
      'Sayılarla Stüdyo',
      'Birlikte kurduklarımız',
    ])
      expect(text, gone).not.toContain(gone);
    expect(doc.querySelectorAll('[data-pin-step]')).toHaveLength(0);
  });

  it('puts the call to action and the #nasil link in the hero', () => {
    const hero = doc.querySelector('[aria-labelledby="hero-title"]')!;
    const cta = [...hero.querySelectorAll('a')].find((a) => a.textContent!.trim() === CTA.label);
    expect(cta?.getAttribute('href')).toBe(CTA.href);
    expect(hero.querySelector('a[href="#nasil"]')).not.toBeNull();
  });

  it('has six sketch scenes under #nasil, each drawn as an SVG', () => {
    const how = doc.getElementById('nasil')!;
    const scenes = how.querySelectorAll('[data-scene]');
    expect(scenes).toHaveLength(6);
    expect(SCENES.items).toHaveLength(6);
    for (const [i, s] of [...scenes].entries()) {
      expect(s.textContent).toContain(SCENES.items[i]!.title);
      expect(s.querySelector('svg path')).not.toBeNull();
    }
  });

  it('has the short manifesto at #biz', () => {
    const biz = doc.getElementById('biz')!.textContent!;
    for (const line of MANIFESTO) expect(biz).toContain(line.split(' ')[0]);
    expect(MANIFESTO).toHaveLength(3);
  });

  it('ends the call with the join sentence, the handprint and one glass button', () => {
    const sign = doc.querySelector('.call__sign')!;
    expect(sign.querySelector('.call__accent')!.textContent).toBe(CALL.accent);
    expect(sign.textContent).toContain(CALL.lead);
    expect(sign.textContent).not.toContain('İlk iz insandan');
    expect(sign.hasAttribute('data-scrub')).toBe(true);
    const button = sign.parentElement!.querySelector('a.glass-btn')!;
    expect(button.textContent!.trim()).toBe(CALL.button);
  });

  it('shows the iz wall or its empty state', () => {
    const wall = doc.getElementById('iz-duvari')!;
    const frames = wall.querySelectorAll('figure');
    if (frames.length === 0) expect(wall.textContent).toContain('Duvardaki ilk iz senin olabilir.');
    for (const f of frames) expect(f.querySelector('img')?.getAttribute('alt')).toBeTruthy();
  });

  it('avoids the words the copy rules forbid', () => {
    const text = main().textContent!.toLocaleLowerCase('tr');
    expect(text).not.toMatch(/yarat(?!ıcı)/);
    for (const word of ['var etmek', 'ödül', 'ne değiliz', 'değerleme', 'yatırım turu'])
      expect(text, word).not.toContain(word);
  });
});

describe.skipIf(!existsSync(STARTUPS))('Girişimler page', () => {
  const doc = load(STARTUPS);

  it('opens on one slogan in a glass bubble over three photos, then the three paths', () => {
    const intro = doc.querySelector('[data-intro]')!;
    expect(intro.querySelector('h1')!.textContent).toBe('İlk izi sen bırak.Birlikte kuralım.');
    expect(intro.querySelectorAll('[data-slide]')).toHaveLength(3);
    expect(intro.querySelector('.intro__glass.glass')).not.toBeNull();
    expect(doc.querySelector('[data-pin-step]')).toBeNull();
    const cards = [...doc.querySelectorAll('#kurulus li')];
    expect(cards.map((c) => c.querySelector('h3')!.textContent)).toEqual([
      'Açık çağrılar',
      'Fikrini getir',
      'Kurucu olmak için başvur',
    ]);
    expect(cards.map((c) => c.querySelector('a')!.textContent!.trim())).toEqual([
      'Çağrıları incele',
      'Fikrimi paylaş',
      'Kurucu olarak başvur',
    ]);
    expect(cards.map((c) => c.querySelector('a')!.getAttribute('data-auth-href'))).toEqual([
      '/acik-cagrilar',
      '/fikrini-getir',
      '/profil?devam=kurucu',
    ]);
    // Signed out, every button goes to the account screen and keeps its target.
    expect(cards[1]!.querySelector('a')!.getAttribute('href')).toBe(
      '/giris?kayit=1&next=%2Ffikrini-getir',
    );
    expect(intro.compareDocumentPosition(doc.querySelector('#kurulus')!) & 4).toBe(4);
  });

  it('draws its own static map with one glass add button, no box around it', () => {
    const map = doc.querySelector('#harita')!;
    const add = [...map.querySelectorAll('a.glass.glass-btn')].find(
      (a) => a.textContent!.trim() === 'Girişimini haritaya ekle',
    )!;
    expect(add.getAttribute('href')).toBe('/girisimler/kayit?islem=add');
    expect(add.parentElement!.closest('.glass')).toBeNull();
    expect(map.querySelector('.st-smap svg')).not.toBeNull();
    expect(map.querySelector('.leaflet-container, [data-slot="girisimler-harita"]')).toBeNull();
    const credit = map.querySelector('a[href="https://www.openstreetmap.org/copyright"]')!;
    expect(credit.closest('.glass')).not.toBeNull();
  });
});

describe.skipIf(!existsSync(INDEX))('home iz wall', () => {
  const doc = load(INDEX);

  it('shows at most four glass cards over the wall, each opening its story', () => {
    const wall = doc.getElementById('iz-duvari')!;
    // the office wall photo, or until it exists its drawing of empty frames
    expect(
      wall.querySelector('[data-slot="iz-duvari-arka"], .art-slot, .iz-backdrop'),
    ).not.toBeNull();
    const cards = wall.querySelectorAll('a.iz-card');
    expect(cards.length).toBeLessThanOrEqual(4);
    for (const card of cards) {
      expect(card.getAttribute('href')).toMatch(/^\/izler\/[a-z0-9-]+$/);
      expect(doc.getElementById(card.getAttribute('data-expand')!)).not.toBeNull();
    }
    const all = [...wall.querySelectorAll('a')].find((a) => a.textContent!.trim() === 'Tümünü gör');
    if (cards.length) expect(all?.getAttribute('href')).toBe('/izler');
    else expect(all).toBeUndefined();
  });
});
