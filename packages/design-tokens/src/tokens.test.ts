import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { generate, MOTION, SEMANTIC_COLORS, type CompleteTokens } from './generate.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = readFileSync(join(root, 'tokens.json'), 'utf8');
const tokens = JSON.parse(raw) as CompleteTokens;
const out = generate(tokens);

/** Reads `--st-x: value;` declarations from a CSS block that starts at `selector {`. */
function declarations(css: string, selector: string): Map<string, string> {
  const start = css.indexOf(`${selector} {`);
  const end = css.indexOf('\n}', start);
  const map = new Map<string, string>();
  for (const m of css.slice(start, end).matchAll(/^\s+(--st-[\w-]+): (.+);$/gm)) {
    map.set(m[1]!, m[2]!);
  }
  return map;
}

describe('tokens.json', () => {
  it('is identical to docs/design-system/tokens.json', () => {
    const source = readFileSync(
      join(root, '..', '..', 'docs', 'design-system', 'tokens.json'),
      'utf8',
    );
    expect(raw).toBe(source);
  });
});

describe('tokens.css', () => {
  const light = declarations(out.tokensCss, ':root, [data-theme="light"]');
  const dark = declarations(out.tokensCss, '[data-theme="dark"]');

  it('has every colour token in both themes', () => {
    for (const t of tokens.color.tokens) {
      const value = t.value as string | { light: string; dark?: string };
      const l = typeof value === 'string' ? value : value.light;
      expect(light.get(`--st-${t.name}`), t.name).toBe(l);
      if (typeof value !== 'string' && value.dark)
        expect(dark.get(`--st-${t.name}`), t.name).toBe(value.dark);
    }
  });

  it('has spacing, radius, shadow, breakpoint and z-index values', () => {
    for (const group of ['spacing', 'radius', 'shadow', 'breakpoint', 'zIndex'] as const) {
      for (const t of tokens[group].tokens) {
        const value = t.value as string | { light: string; dark?: string };
        expect(light.get(`--st-${t.name}`), t.name).toBe(
          typeof value === 'string' ? value : value.light,
        );
        if (typeof value !== 'string' && value.dark)
          expect(dark.get(`--st-${t.name}`), t.name).toBe(value.dark);
      }
    }
  });

  it('has every text style', () => {
    for (const g of tokens.type.groups) {
      for (const s of g.styles) {
        expect(light.get(`--st-text-${s.name}-size`)).toBe(s.fontSize);
        expect(light.get(`--st-text-${s.name}-line`)).toBe(s.lineHeight);
        expect(light.get(`--st-text-${s.name}-weight`)).toBe(String(s.fontWeight));
        expect(light.get(`--st-text-${s.name}-tracking`)).toBe(s.letterSpacing);
      }
    }
  });

  it('has the motion scale, easing, and zero durations for reduced motion', () => {
    for (const [name, ms] of Object.entries(MOTION)) {
      expect(light.get(`--st-motion-${name}`)).toBe(`${ms}ms`);
    }
    expect(light.get('--st-ease')).toBe('cubic-bezier(0.2, 0, 0, 1)');
    const reduced = out.tokensCss.slice(out.tokensCss.indexOf('prefers-reduced-motion'));
    expect(reduced.match(/: 0ms;/g)).toHaveLength(Object.keys(MOTION).length);
  });

  it('shrinks display-xl to 40px and display-l to 32px on mobile', () => {
    const mobile = out.tokensCss.slice(out.tokensCss.indexOf('@media (max-width: 767px)'));
    expect(mobile).toContain('--st-text-display-xl-size: 40px;');
    expect(mobile).toContain('--st-text-display-l-size: 32px;');
  });
});

describe('theme.css', () => {
  it('exposes only semantic colours and no raw scales', () => {
    const names = [...out.themeCss.matchAll(/--color-([\w-]+): var/g)].map((m) => m[1]);
    expect(names.sort()).toEqual([...SEMANTIC_COLORS].sort());
    expect(out.themeCss).not.toMatch(/porsuk-|neutral-|vermilion-/);
  });

  it('exposes only the allowed spacing steps', () => {
    const steps = [...out.themeCss.matchAll(/--spacing-(\d+):/g)].map((m) => Number(m[1]));
    expect(steps).toEqual([0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128]);
  });

  it('has breakpoints and the dark variant', () => {
    expect(out.themeCss).toContain('--breakpoint-tablet: 768px;');
    expect(out.themeCss).toContain('--breakpoint-desktop: 1024px;');
    expect(out.themeCss).toContain('@custom-variant dark');
  });
});
