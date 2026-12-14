import { describe, expect, it } from 'vitest';
import { buildEmail, dayText, istanbulDay } from './template.ts';

describe('panel reminder e-mails', () => {
  it('asks for last month’s KPIs on the 1st', () => {
    const e = buildEmail(
      {
        key: 'k',
        email: 'a@ornek.test',
        kind: 'kpi',
        startup_name: 'Örnek',
        title: null,
        due_date: null,
      },
      'https://panel.ornek.test/',
      '2027-01-01',
    );
    expect(e.subject).toBe("Örnek: Aralık 2026 KPI'larını girme zamanı");
    expect(e.text).toContain('https://panel.ornek.test/kpi');
  });
  it('names the milestone and the day', () => {
    const e = buildEmail(
      {
        key: 'k',
        email: 'a@ornek.test',
        kind: 'milestone',
        startup_name: 'Örnek',
        title: 'MVP <beta>',
        due_date: '2027-02-08',
      },
      'https://panel.ornek.test',
      '2027-02-01',
    );
    expect(e.subject).toContain('7 gün sonra');
    expect(e.text).toContain('08/02/2027');
    expect(e.html).not.toContain('<beta>');
    expect(
      buildEmail(
        {
          ...e,
          key: 'k',
          email: 'a',
          kind: 'milestone',
          startup_name: 'Ö',
          title: 'X',
          due_date: '2027-02-08',
        },
        'p',
        '2027-02-07',
      ).subject,
    ).toContain('yarın');
  });
  it('formats days', () => {
    expect(dayText('2027-02-08')).toBe('08/02/2027');
    expect(istanbulDay(new Date('2026-12-31T22:30:00Z'))).toBe('2027-01-01');
  });
});
