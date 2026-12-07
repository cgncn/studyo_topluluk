import { formatDate, formatNumber } from '@topluluk/ui/src/format';
import { Marked } from 'marked';

export { formatDate, formatNumber };

const TZ = 'Europe/Istanbul';
const dayFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/**
 * DD/MM/YYYY in Türkiye time, or an empty string. The site is built on a UTC machine, so
 * timestamps are never formatted in the build machine's zone. Date-only strings stay as they are.
 */
export const date = (value: string | null | undefined): string => {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value) ?? '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : dayFmt.format(d);
};

/** HH:MM in Türkiye time. */
export const time = (value: string | null | undefined): string =>
  value ? timeFmt.format(new Date(value)) : '';

/** YYYY-MM-DD of a timestamp in Türkiye time. */
export const isoDay = (value: string): string => {
  const [dd, mm, yyyy] = dayFmt.format(new Date(value)).split('/');
  return `${yyyy}-${mm}-${dd}`;
};

const md = new Marked({ gfm: true });
// News is written by the admin, but raw HTML is still dropped: only Markdown reaches the page.
md.use({ renderer: { html: () => '' } });

export const markdown = (text: string | null | undefined): string =>
  text ? (md.parse(text, { async: false }) as string) : '';
