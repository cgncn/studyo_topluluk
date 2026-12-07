// @vitest-environment node
/**
 * Home page narrative (task 4B.3), checked on the static build: section order, the call to
 * action in the hero, six steps under #nasil with the separate investment box, and the words
 * the copy rules forbid. Run `pnpm build` first; CI builds before testing.
 */
import { JSDOM } from 'jsdom';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CTA } from '../src/lib/config';
import { HOW } from '../src/lib/content';
import { METRICS } from '../src/lib/numbers';

const INDEX = join(import.meta.dirname, '..', 'dist', 'index.html');

describe.skipIf(!existsSync(INDEX))('home page', () => {
  const doc = existsSync(INDEX) ? new JSDOM(readFileSync(INDEX, 'utf8')).window.document : null!;
  const main = () => doc.querySelector('main') ?? doc.body;

  it('tells the story in the order of site-metinleri.md', () => {
    const headings = [...main().querySelectorAll('h1, h2')].map((h) => h.textContent!.trim());
    const order = [
      'Fikirden şirkete.',
      "Stüdyo'nun işi",
      'Birlikte nasıl kuruyoruz?',
      'Biz kimiz',
      'Ekip aradığımız girişimler',
      'Birlikte kurduklarımız',
      'Kurucuları nerede buluyoruz?',
      'Sayılarla Stüdyo',
      'Bir sonraki buluşma',
      'Neden Eskişehir?',
      'Bir sonraki girişimi birlikte kuralım.',
    ];
    const at = order.map((t) => headings.findIndex((h) => h.startsWith(t)));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('puts the call to action and the #nasil link in the hero', () => {
    const hero = doc.querySelector('[aria-labelledby="hero-title"]')!;
    const cta = [...hero.querySelectorAll('a')].find((a) => a.textContent!.trim() === CTA.label);
    expect(cta?.getAttribute('href')).toBe(CTA.href);
    expect(hero.querySelector('a[href="#nasil"]')).not.toBeNull();
  });

  it('has six steps under #nasil and the investment box apart from them', () => {
    const how = doc.getElementById('nasil')!;
    const steps = how.querySelectorAll('.how__track > li');
    expect(steps).toHaveLength(6);
    expect(HOW.steps).toHaveLength(6);
    const box = doc.getElementById('yatirim-baslik')!;
    expect(box.textContent).toBe('Yatırım geldiğinde');
    expect(box.closest('.how__track')).toBeNull();
  });

  it('shows the numbers scene with Proje first and a call sentence under the threshold', () => {
    const panels = [...doc.querySelectorAll('[data-pin-step]')];
    expect(panels).toHaveLength(4);
    expect(panels[0]!.textContent).toContain('Proje');
    for (const p of panels) {
      const value = p.querySelector('[data-countup]');
      const call = METRICS.find((m) => p.textContent!.includes(m.call));
      expect(Boolean(value) !== Boolean(call)).toBe(true);
    }
  });

  it('has the manifesto at #biz', () => {
    expect(doc.getElementById('biz')?.textContent).toContain('İlk iz insandan.');
  });

  it('avoids the words the copy rules forbid', () => {
    const text = main().textContent!.toLocaleLowerCase('tr');
    for (const word of ['yarat', 'var etmek', 'ödül', 'ne değiliz', 'değerleme', 'yatırım turu'])
      expect(text, word).not.toContain(word);
  });
});
