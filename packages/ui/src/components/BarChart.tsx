import { cx } from '../cx';
import type { BarChartProps } from '../types';

export function BarChart({ data, title, source }: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure className="m-0 grid max-w-[560px] gap-12">
      {title && <figcaption className="text-label text-ink">{title}</figcaption>}
      <div role="list" className="grid gap-8">
        {data.map((d) => (
          <div
            key={d.label}
            role="listitem"
            className="grid grid-cols-[56px_1fr_56px] items-center gap-12 text-body-s"
          >
            <span className="text-ink-muted">{d.label}</span>
            <span className="block h-16 overflow-hidden rounded-xs bg-surface-subtle">
              <span
                className={cx('block h-full', d.highlight ? 'bg-brand' : 'bg-chart-base')}
                style={{ width: `${(d.value / max) * 100}%` }}
              />
            </span>
            <span className="text-right tabular-nums text-ink">{d.display ?? d.value}</span>
          </div>
        ))}
      </div>
      {source && <p className="m-0 text-caption text-ink-muted">{source}</p>}
    </figure>
  );
}
