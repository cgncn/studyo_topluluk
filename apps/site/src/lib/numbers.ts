/**
 * Numbers scene (task 4B.4). Texts and thresholds are from docs/site-metinleri.md section 8, in
 * its order (the venture work first, then the community). Below its threshold a number is not
 * shown; its call sentence takes its place.
 */
import type { Counter } from './data';

export interface MetricSpec {
  metric: string;
  label: string;
  context: string;
  threshold: number;
  call: string;
  slot: string;
}

export const METRICS: MetricSpec[] = [
  {
    metric: 'projects',
    label: 'Proje',
    context: 'fikir ekibini buldu.',
    threshold: 3,
    call: 'İlk projeler bu dönem başlıyor.',
    slot: 'sayi-proje',
  },
  {
    metric: 'members',
    label: 'Üye',
    context: 'kişi bu masaya oturdu.',
    threshold: 100,
    call: 'İlk 100 kurucu üyeden biri ol.',
    slot: 'sayi-uye',
  },
  {
    metric: 'events',
    label: 'Etkinlik',
    context: 'buluşma, yarışma ve atölye.',
    threshold: 5,
    call: 'İlk etkinliğimiz yolda. Takvime ekle.',
    slot: 'sayi-etkinlik',
  },
  {
    metric: 'participants',
    label: 'Katılımcı',
    context: 'kişi bir şey denemek için geldi.',
    threshold: 100,
    call: 'İlk yarışmaya katılanlardan biri ol.',
    slot: 'sayi-katilimci',
  },
];

export interface SceneItem extends MetricSpec {
  /** the number, or null when it is missing or under the threshold */
  value: number | null;
}

export function scene(rows: readonly Counter[]): { items: SceneItem[]; updated: string | null } {
  const items = METRICS.map((m) => {
    const row = rows.find((r) => r.metric === m.metric);
    const n = row ? Number(row.value) : NaN;
    return { ...m, value: Number.isFinite(n) && n >= m.threshold ? n : null };
  });
  const times = rows
    .filter((r) => METRICS.some((m) => m.metric === r.metric))
    .map((r) => r.updated_at)
    .sort();
  return { items, updated: times.at(-1) ?? null };
}
