import type { APIRoute } from 'astro';
import { getEvents } from '../lib/data';
import { buildIcs } from '../lib/ics';

/** Subscribable calendar of all events: /events.ics (static file, refreshed on every build). */
export const GET: APIRoute = async ({ site }) => {
  const events = (await getEvents()).filter((e) => e.starts_at);
  const host = site?.host ?? 'example.test';
  const body = buildIcs(
    events.map((e) => ({ ...e, starts_at: e.starts_at! })),
    { host, url: site ? new URL('/etkinlikler', site).toString() : undefined },
  );
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
