/** Month grids (Monday first) for the static events calendar. Dates are YYYY-MM-DD strings. */

export interface MonthGrid {
  /** YYYY-MM */
  key: string;
  year: number;
  month: number; // 1-12
  /** weeks of 7 cells; null outside the month */
  weeks: (string | null)[][];
}

const pad = (n: number) => String(n).padStart(2, '0');

export function monthGrid(year: number, month: number): MonthGrid {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday = 0
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad(month)}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return { key: `${year}-${pad(month)}`, year, month, weeks };
}

/** Grids from the current month through the month of the last upcoming event (at least 3). */
export function upcomingMonths(today: string, lastEventDay: string | null): MonthGrid[] {
  const [y, m] = today.split('-').map(Number) as [number, number];
  const [ly, lm] = (lastEventDay ?? today).split('-').map(Number) as [number, number];
  const span = Math.max(3, (ly - y) * 12 + (lm - m) + 1);
  return Array.from({ length: Math.min(span, 12) }, (_, i) => {
    const total = m - 1 + i;
    return monthGrid(y + Math.floor(total / 12), (total % 12) + 1);
  });
}

export const MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];
export const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const WEEKDAYS_LONG = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
];
