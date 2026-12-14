/** Pure helpers of the startup panel (tasks 6.3 and 6.4), tested with Vitest. */

export interface Milestone {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  done_at: string | null;
  sort: number;
  source: 'template' | 'custom' | 'referral';
}

export type MilestoneState = 'done' | 'overdue' | 'soon' | 'open';

/** `today` is YYYY-MM-DD (Istanbul). "soon": within the next 7 days. */
export function milestoneState(
  m: Pick<Milestone, 'due_date' | 'done_at'>,
  today: string,
): MilestoneState {
  if (m.done_at) return 'done';
  if (!m.due_date) return 'open';
  if (m.due_date < today) return 'overdue';
  return daysBetween(today, m.due_date) <= 7 ? 'soon' : 'open';
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Today in Istanbul as YYYY-MM-DD. */
export function istanbulToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

const MONTHS = [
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

/** "2026-11-01" -> "Kasım 2026". */
export function periodLabel(period: string): string {
  const [y, m] = period.split('-').map(Number) as [number, number];
  return `${MONTHS[m - 1]} ${y}`;
}

/** "2026-11-01" -> "11/2026", short axis label. */
export const periodShort = (period: string) => {
  const [y, m] = period.split('-');
  return `${m}/${y}`;
};

/** The last `count` months up to and including today's, newest first, as first days. */
export function recentPeriods(today: string, count = 12): string[] {
  let [y, m] = today.split('-').map(Number) as [number, number];
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(`${y}-${String(m).padStart(2, '0')}-01`);
    m -= 1;
    if (m === 0) {
      m = 12;
      y -= 1;
    }
  }
  return out;
}

/** The month a KPI entry is normally for: last month (the reminder goes out on the 1st). */
export const defaultPeriod = (today: string) => recentPeriods(today, 2)[1]!;

/** A value typed in the form: digits with optional comma thousands and a dot decimal. */
export function parseAmount(raw: string): number | null {
  const text = raw.trim().replace(/,/g, '');
  if (!/^\d{1,14}(\.\d{1,2})?$/.test(text)) return null;
  return Number(text);
}

export type Unit = 'count' | 'currency' | 'people' | 'percent';
export const UNIT_LABEL: Record<Unit, string> = {
  count: 'adet',
  currency: 'TL',
  people: 'kişi',
  percent: '%',
};

export type ReferralStatus = 'will_apply' | 'passed' | 'applied' | 'accepted' | 'rejected';
export const REFERRAL_STATUS_LABEL: Record<ReferralStatus, string> = {
  will_apply: 'Başvuracağız',
  passed: 'Geçiyoruz',
  applied: 'Başvurduk',
  accepted: 'Kabul',
  rejected: 'Ret',
};
export const REFERRAL_STATUSES = Object.keys(REFERRAL_STATUS_LABEL) as ReferralStatus[];

/** What a status change does, shown before the startup picks it. */
export function referralEffect(status: ReferralStatus, hasDeadline: boolean): string | null {
  if (status === 'will_apply')
    return hasDeadline
      ? 'Son başvuru tarihi yol haritana adım olarak eklenir.'
      : 'Yol haritana tarihsiz bir adım olarak eklenir.';
  if (status === 'accepted')
    return 'Başarılarına taslak olarak eklenir; sitede göstermek senin onayınla.';
  return null;
}
