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
import { METRICS } from '../src/lib/numbers';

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
      'Bize katıl.',
      'İz duvarı',
      'Birlikte kurduklarımız',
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
    for (const gone of ['Kurucuları nerede buluyoruz', 'Neden Eskişehir?', 'Sayılarla Stüdyo'])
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

  it('ends the call with the signature line and the handprint', () => {
    const sign = doc.querySelector('.call__sign')!;
    expect(sign.textContent).toContain(CALL.signature);
    expect(sign.hasAttribute('data-scrub')).toBe(true);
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

  it('opens with the numbers scene, Proje first, call sentence under the threshold', () => {
    const panels = [...doc.querySelectorAll('[data-pin-step]')];
    expect(panels).toHaveLength(4);
    expect(panels[0]!.textContent).toContain('Proje');
    for (const p of panels) {
      const value = p.querySelector('[data-countup]');
      const call = METRICS.find((m) => p.textContent!.includes(m.call));
      expect(Boolean(value) !== Boolean(call)).toBe(true);
    }
  });
});
