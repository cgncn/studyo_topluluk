import { describe, expect, it } from 'vitest';
import { reportFrom } from './reports';

describe('reportFrom', () => {
  it('reads the period from the file name', () => {
    expect(reportFrom('../content/reports/2026-2-faaliyet-raporu.pdf', '/r.pdf')).toEqual({
      title: '2026 ikinci yarı faaliyet raporu',
      url: '/r.pdf',
      format: 'PDF',
      year: 2026,
    });
  });
  it('falls back to the file name', () => {
    expect(reportFrom('../content/reports/etkinlik_verisi.csv', '/e.csv').title).toBe(
      'etkinlik verisi',
    );
  });
});
