/**
 * Event detail card (Çağan 12/12/2026): every event and competition has its own address
 * /etkinlikler/<slug>, a seat count shown as "72/110" and, from the last ten seats on, a
 * "Son X" badge on its list card. Seats are entered by the admin until a ticket system exists.
 */
import { slugify } from './startups';
import { isoDay } from './format';

interface Sluggable {
  id: string;
  title: string;
  starts_at: string | null;
}

/** The badge appears once this many seats or fewer are left. */
export const LAST_SEATS = 10;

/**
 * One slug per event, from its title. Two events with the same title (a monthly meetup) get the
 * day added, and the id's start if they also share the day, so every address stays unique and
 * stable while the title and date stay the same.
 */
export function eventSlugs<T extends Sluggable>(events: T[]): Map<string, string> {
  const base = (e: T) => slugify(e.title) || 'etkinlik';
  const count = new Map<string, number>();
  for (const e of events) count.set(base(e), (count.get(base(e)) ?? 0) + 1);
  const withDay = (e: T) => (e.starts_at ? `${base(e)}-${isoDay(e.starts_at)}` : base(e));
  const dayCount = new Map<string, number>();
  for (const e of events)
    if (count.get(base(e))! > 1) dayCount.set(withDay(e), (dayCount.get(withDay(e)) ?? 0) + 1);
  const slugs = new Map<string, string>();
  for (const e of events) {
    let slug = base(e);
    if (count.get(slug)! > 1) {
      slug = withDay(e);
      if (dayCount.get(slug)! > 1) slug = `${slug}-${e.id.slice(0, 8)}`;
    }
    slugs.set(e.id, slug);
  }
  return slugs;
}

export const eventHref = (slug: string): string => `/etkinlikler/${slug}`;

interface Seated {
  capacity: number | null;
  seats_taken: number | null;
}

/** Seats taken and capacity, or null when the event has no capacity. */
export function seats(e: Seated): { taken: number; capacity: number; left: number } | null {
  if (!e.capacity) return null;
  const taken = Math.min(Math.max(e.seats_taken ?? 0, 0), e.capacity);
  return { taken, capacity: e.capacity, left: e.capacity - taken };
}

/** "Son 7" from the last ten seats on, "Doldu" when none is left, otherwise nothing. */
export function lastSeatsLabel(e: Seated): string | null {
  const s = seats(e);
  if (!s || s.left > LAST_SEATS) return null;
  return s.left === 0 ? 'Doldu' : `Son ${s.left}`;
}
