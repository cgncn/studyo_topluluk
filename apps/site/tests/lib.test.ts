import { describe, expect, it } from 'vitest';
import { monthGrid, upcomingMonths } from '../src/lib/calendar';
import { date, isoDay, time } from '../src/lib/format';
import { buildIcs, escapeText, fold } from '../src/lib/ics';

describe('dates in Türkiye time', () => {
  it('formats timestamps as DD/MM/YYYY in Europe/Istanbul whatever the build machine zone', () => {
    // 22:30 UTC on 31/12 is 01:30 on 01/01 in Türkiye.
    expect(date('2026-12-31T22:30:00Z')).toBe('01/01/2027');
    expect(time('2026-12-31T22:30:00Z')).toBe('01:30');
    expect(isoDay('2026-12-31T22:30:00Z')).toBe('2027-01-01');
    expect(date('2026-03-05')).toBe('05/03/2026');
    expect(date(null)).toBe('');
  });
});

describe('ics feed', () => {
  const ics = buildIcs(
    [
      {
        id: 'e1',
        title: 'Örnek, buluşma; atölye',
        starts_at: '2026-12-21T07:00:00Z',
        ends_at: null,
        venue: 'Eskişehir',
        updated_at: '2026-12-07T10:00:00Z',
      },
    ],
    { host: 'example.test', now: new Date('2026-12-07T12:00:00Z') },
  );

  it('is a valid calendar with CRLF line endings', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics.split('\r\n').every((l) => !l.includes('\n'))).toBe(true);
  });

  it('writes UTC times, a stable UID and a two-hour default end', () => {
    expect(ics).toContain('UID:e1@example.test');
    expect(ics).toContain('DTSTART:20261221T070000Z');
    expect(ics).toContain('DTEND:20261221T090000Z');
    expect(ics).toContain('DTSTAMP:20261207T120000Z');
    expect(ics).toContain('SUMMARY:Örnek\\, buluşma\\; atölye');
  });

  it('escapes text and folds long lines at 75 octets', () => {
    expect(escapeText('a\\b\nc')).toBe('a\\\\b\\nc');
    const long = 'SUMMARY:' + 'ş'.repeat(80);
    const folded = fold(long).split('\r\n');
    expect(folded.length).toBeGreaterThan(1);
    for (const line of folded)
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(folded.slice(1).every((l) => l.startsWith(' '))).toBe(true);
  });
});

describe('calendar grid', () => {
  it('starts weeks on Monday', () => {
    const dec = monthGrid(2026, 12); // 01/12/2026 is a Tuesday
    expect(dec.weeks[0]).toEqual([
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(dec.weeks.flat().filter(Boolean)).toHaveLength(31);
  });
  it('shows at least three months and up to the last event, across the year end', () => {
    expect(upcomingMonths('2026-12-07', null).map((m) => m.key)).toEqual([
      '2026-12',
      '2027-01',
      '2027-02',
    ]);
    expect(upcomingMonths('2026-12-07', '2027-04-10').map((m) => m.key)).toHaveLength(5);
  });
});
