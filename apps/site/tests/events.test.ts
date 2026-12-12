import { describe, expect, it } from 'vitest';
import { eventHref, eventSlugs, lastSeatsLabel, seats } from '../src/lib/events';

const ev = (id: string, title: string, starts_at: string | null) => ({ id, title, starts_at });

describe('event addresses', () => {
  it('uses the title, and adds the day and then the id only when titles collide', () => {
    const slugs = eventSlugs([
      ev('aaaaaaaa-1', 'Girişim Buluşması', '2026-12-20T15:00:00Z'),
      ev('bbbbbbbb-2', 'Girişim Buluşması', '2027-01-17T15:00:00Z'),
      ev('cccccccc-3', 'Örnek Atölye', '2026-12-22T10:00:00Z'),
      ev('dddddddd-4', 'Çift', '2026-12-23T10:00:00Z'),
      ev('eeeeeeee-5', 'Çift', '2026-12-23T16:00:00Z'),
    ]);
    expect(slugs.get('aaaaaaaa-1')).toBe('girisim-bulusmasi-2026-12-20');
    expect(slugs.get('bbbbbbbb-2')).toBe('girisim-bulusmasi-2027-01-17');
    expect(slugs.get('cccccccc-3')).toBe('ornek-atolye');
    expect(slugs.get('dddddddd-4')).toBe('cift-2026-12-23-dddddddd');
    expect(slugs.get('eeeeeeee-5')).toBe('cift-2026-12-23-eeeeeeee');
    expect(new Set(slugs.values()).size).toBe(5);
    expect(eventHref('ornek-atolye')).toBe('/etkinlikler/ornek-atolye');
  });
});

describe('seats', () => {
  it('shows taken/capacity only when there is a capacity', () => {
    expect(seats({ capacity: 110, seats_taken: 72 })).toEqual({
      taken: 72,
      capacity: 110,
      left: 38,
    });
    expect(seats({ capacity: null, seats_taken: 72 })).toBeNull();
    expect(seats({ capacity: 10, seats_taken: 14 })).toEqual({ taken: 10, capacity: 10, left: 0 });
    expect(seats({ capacity: 10, seats_taken: null })).toEqual({
      taken: 0,
      capacity: 10,
      left: 10,
    });
  });

  it('labels the last ten seats and a full event', () => {
    expect(lastSeatsLabel({ capacity: 110, seats_taken: 72 })).toBeNull();
    expect(lastSeatsLabel({ capacity: 110, seats_taken: 100 })).toBe('Son 10');
    expect(lastSeatsLabel({ capacity: 110, seats_taken: 107 })).toBe('Son 3');
    expect(lastSeatsLabel({ capacity: 110, seats_taken: 110 })).toBe('Doldu');
    expect(lastSeatsLabel({ capacity: null, seats_taken: 5 })).toBeNull();
  });
});
