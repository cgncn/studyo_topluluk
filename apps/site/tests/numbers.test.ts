import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { activeStep } from '../src/lib/motion';
import { METRICS, scene } from '../src/lib/numbers';

const row = (metric: string, value: number, updated_at = '2026-12-07T17:50:00Z') => ({
  metric,
  value,
  updated_at,
});

describe('numbers scene (4B.4)', () => {
  it('follows site-metinleri.md section 8: order, thresholds and call sentences', () => {
    const doc = readFileSync(
      join(import.meta.dirname, '..', '..', '..', 'docs', 'site-metinleri.md'),
      'utf8',
    );
    const table = doc
      .split('\n')
      .filter((l) => /^\| (Proje|Üye|Etkinlik|Katılımcı) \|/.test(l))
      .map((l) =>
        l
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      );
    expect(table.map((r) => r[0])).toEqual(METRICS.map((m) => m.label));
    for (const [i, [, context, threshold, call]] of table.entries()) {
      expect(METRICS[i]!.context).toBe(context);
      expect(METRICS[i]!.threshold).toBe(Number(threshold));
      expect(METRICS[i]!.call).toBe(call);
    }
  });

  it('shows a number only at or above its threshold', () => {
    const { items } = scene([row('projects', 2), row('members', 100), row('events', 5)]);
    expect(items.map((m) => m.value)).toEqual([null, 100, 5, null]);
  });

  it('reports the latest update of the shown metrics', () => {
    const { updated } = scene([
      row('members', 1, '2026-12-01T10:00:00Z'),
      row('events', 1, '2026-12-05T10:00:00Z'),
      row('applications', 1, '2026-12-09T10:00:00Z'),
    ]);
    expect(updated).toBe('2026-12-05T10:00:00Z');
    expect(scene([]).updated).toBeNull();
  });

  it('moves through the pinned steps one by one', () => {
    expect([0, 0.24, 0.25, 0.5, 0.99, 1].map((p) => activeStep(p, 4))).toEqual([0, 0, 1, 2, 3, 3]);
  });
});
