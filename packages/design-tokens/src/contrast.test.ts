import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { CompleteTokens } from './generate.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8')) as CompleteTokens;
const doc = readFileSync(join(root, '..', '..', 'docs', 'design-system', '03-renk.md'), 'utf8');

type Theme = 'light' | 'dark';

function colour(name: string, theme: Theme): string {
  const t = tokens.color.tokens.find((x) => x.name === name);
  if (!t) throw new Error(`Unknown colour token: ${name}`);
  const v = t.value as string | { light: string; dark?: string };
  return typeof v === 'string' ? v : theme === 'dark' ? (v.dark ?? v.light) : v.light;
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

interface Row {
  fg: string;
  bg: string;
  light: number | null;
  dark: number | null;
  threshold: number | null;
}

function tableRows(): Row[] {
  const section = doc.slice(doc.indexOf('## Kontrast kontrolü'));
  const rows: Row[] = [];
  for (const line of section.split('\n')) {
    const m = line.match(/^\| `([\w-]+)` \/ `([\w-]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/);
    if (!m) continue;
    const num = (s: string): number | null => {
      const n = s.trim().match(/^(\d+(?:\.\d+)?)(?::1)?$/);
      return n ? Number(n[1]) : null;
    };
    rows.push({ fg: m[1]!, bg: m[2]!, light: num(m[3]!), dark: num(m[4]!), threshold: num(m[5]!) });
  }
  return rows;
}

describe('WCAG contrast (03-renk.md table)', () => {
  const rows = tableRows();

  it('reads every row of the table', () => {
    expect(rows.length).toBe(15);
  });

  it('computes the ratio formula correctly', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  for (const row of rows) {
    for (const theme of ['light', 'dark'] as const) {
      const documented = row[theme];
      if (documented === null) continue;
      it(`${row.fg} / ${row.bg} (${theme})`, () => {
        const ratio = contrastRatio(colour(row.fg, theme), colour(row.bg, theme));
        if (row.threshold !== null) expect(ratio).toBeGreaterThanOrEqual(row.threshold);
        expect(ratio).toBeCloseTo(documented, 1);
      });
    }
  }

  it('keeps mark on brand unusable (below 3:1)', () => {
    const ratio = contrastRatio(colour('mark', 'light'), colour('brand', 'light'));
    expect(ratio).toBeLessThan(3);
  });
});
