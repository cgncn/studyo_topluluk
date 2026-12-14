/**
 * Task 6.6: activity reports are files in src/content/reports (PDF or CSV). A file name such as
 * "2026-2-faaliyet-raporu.pdf" gives the period: year and half (1 or 2).
 */
const files = import.meta.glob('../content/reports/*.{pdf,csv}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface Report {
  title: string;
  url: string;
  format: 'PDF' | 'CSV';
  year: number | null;
}

export function reportFrom(path: string, url: string): Report {
  const name = path.split('/').pop() ?? path;
  const format = name.toLowerCase().endsWith('.csv') ? 'CSV' : 'PDF';
  const match = /^(\d{4})-([12])-/.exec(name);
  const year = match ? Number(match[1]) : null;
  const title = match
    ? `${match[1]} ${match[2] === '1' ? 'ilk' : 'ikinci'} yarı faaliyet raporu`
    : name.replace(/\.(pdf|csv)$/i, '').replace(/[-_]+/g, ' ');
  return { title, url, format, year };
}

export const reports = (): Report[] =>
  Object.entries(files)
    .map(([path, url]) => reportFrom(path, url))
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.title.localeCompare(a.title, 'tr'));
