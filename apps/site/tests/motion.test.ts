import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ART_SLOTS, cssRatio, slotSpec } from '../src/lib/artSlots';
import { clamp, ease, formatCount, litWords, pinProgress, viewProgress } from '../src/lib/motion';

describe('motion helpers (4B.2)', () => {
  it('measures progress through the viewport and through a pinned section', () => {
    expect(viewProgress(800, 400, 800)).toBe(0);
    expect(viewProgress(-400, 400, 800)).toBe(1);
    expect(viewProgress(200, 400, 800)).toBe(0.5);
    expect(pinProgress(0, 2400, 800)).toBe(0);
    expect(pinProgress(-800, 2400, 800)).toBe(0.5);
    expect(pinProgress(-5000, 2400, 800)).toBe(1);
  });

  it('follows the design-system ease and counts with comma thousands', () => {
    expect(ease(0)).toBeCloseTo(0, 5);
    expect(ease(1)).toBeCloseTo(1, 5);
    expect(ease(0.5)).toBeGreaterThan(0.5); // ease-out shape
    expect(formatCount(18810000)).toBe('18,810,000');
    expect(formatCount(999.6)).toBe('1,000');
    expect(clamp(3)).toBe(1);
  });

  it('lights words one by one and all of them at the end', () => {
    expect(litWords(0, 5)).toBe(0);
    expect(litWords(0.5, 5)).toBe(3);
    expect(litWords(1, 5)).toBe(5);
  });
});

describe('motion styles', () => {
  const css = readFileSync(join(import.meta.dirname, '..', 'src', 'styles.css'), 'utf8');
  const start = css.indexOf('@media (prefers-reduced-motion: no-preference)');
  const block = css.slice(start, css.indexOf('@keyframes st-reveal'));

  it('hides or pins content only when motion is allowed and the script has run', () => {
    expect(start).toBeGreaterThan(-1);
    const outside = css.slice(0, start) + css.slice(css.indexOf('@keyframes st-reveal'));
    // Outside the block nothing starts hidden or sticky (keyframes run only inside it).
    expect(outside.replace(/@keyframes[\s\S]*?\n}\n/g, '')).not.toMatch(
      /opacity:\s*0[;.]|position:\s*sticky/,
    );
    const selectors = block.replace(/\/\*[\s\S]*?\*\//g, '').match(/^\s+[.[][^{};]*(?=\{)/gm);
    expect(selectors?.length).toBeGreaterThan(5);
    for (const selector of selectors ?? [])
      for (const part of selector.split(',')) expect(part).toMatch(/\.motion-(on|css)/);
  });

  it('uses only motion tokens for durations and the curve', () => {
    expect(block).not.toMatch(/\d+m?s\s/);
    expect(block).toMatch(/var\(--st-ease\)/);
  });
});

describe('art slots', () => {
  const doc = readFileSync(
    join(import.meta.dirname, '..', '..', '..', 'docs', 'site-gorseller.md'),
    'utf8',
  );

  it('match docs/site-gorseller.md: every slot listed with its ratio', () => {
    for (const s of ART_SLOTS) {
      const row = doc.split('\n').find((l) => l.startsWith(`| \`${s.name}\``));
      expect(row, s.name).toBeDefined();
      expect(row).toContain(`| ${s.ratio}`);
      if (s.mobileRatio) expect(row).toContain(`${s.mobileRatio} mobil`);
    }
  });

  it('resolves template slots and CSS ratios', () => {
    expect(slotSpec('girisim-ornek-kapak')?.ratio).toBe('3:2');
    expect(slotSpec('girisim-ornek-ekip-ayse')?.ratio).toBe('1:1');
    expect(slotSpec('yok-boyle-bir-yuva')).toBeUndefined();
    expect(cssRatio('21:9')).toBe('21 / 9');
  });
});

describe('built motion CSS', () => {
  const dir = join(import.meta.dirname, '..', 'dist', '_astro');
  it.skipIf(!existsSync(dir))('keeps view() out of the animation shorthand', () => {
    const css = readdirSync(dir)
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(dir, f), 'utf8'))
      .join('');
    expect(css).toMatch(/animation-timeline:\s*view\(\)/);
    expect(css).not.toMatch(/animation:[^;}]*view\(\)/);
  });
});

describe('sketch scenes and scrub (4B.12)', () => {
  it('draws each scene in, wipes it before the next, and keeps the last drawn', async () => {
    const { sceneAt } = await import('../src/lib/sketch');
    expect(sceneAt(0, 6)).toEqual({ index: 0, draw: 0 });
    expect(sceneAt(0.55 / 6, 6).draw).toBeCloseTo(1);
    expect(sceneAt(0.999 / 6, 6).draw).toBeLessThan(0.05);
    expect(sceneAt(2.5 / 6, 6).index).toBe(2);
    expect(sceneAt(1, 6)).toEqual({ index: 5, draw: 1 });
    expect(sceneAt(5.99 / 6, 6).draw).toBe(1);
  });

  it('runs the scrub from 0 to 1 within the viewport', async () => {
    const { scrubProgress } = await import('../src/lib/motion');
    expect(scrubProgress(900, 800)).toBe(0);
    expect(scrubProgress(-100, 800)).toBe(1);
    const mid = scrubProgress(400, 800);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });
});
