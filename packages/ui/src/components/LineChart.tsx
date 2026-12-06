import { useId } from 'react';
import { cx } from '../cx';

export interface LineChartSeries {
  label: string;
  points: { x: string; y: number }[];
  /** At most one series is highlighted (brand); the rest use chart-base. */
  highlight?: boolean;
}

export interface LineChartProps {
  series: LineChartSeries[];
  title?: string;
  /** Required: unit of the values, e.g. "kullanıcı" or "TL". */
  unit: string;
  /** Required: period covered, e.g. "Ocak - Haziran 2026". */
  period: string;
  /** Required: where the numbers come from. */
  source: string;
}

const W = 560;
const H = 260;
const PAD = { top: 16, right: 16, bottom: 32, left: 48 };
const DASH = ['', '6 4', '2 3'];

function niceMax(max: number): number {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

export function LineChart({ series, title, unit, period, source }: LineChartProps) {
  const titleId = useId();
  const labels = series[0]?.points.map((p) => p.x) ?? [];
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.points.map((p) => p.y))));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const px = (i: number) =>
    PAD.left + (labels.length <= 1 ? innerW / 2 : (i / (labels.length - 1)) * innerW);
  const py = (y: number) => PAD.top + innerH - (y / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);

  return (
    <figure className="m-0 grid max-w-[560px] gap-12">
      {title && (
        <figcaption id={titleId} className="text-label text-ink">
          {title}
        </figcaption>
      )}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title ?? 'Çizgi grafik'}. Birim: ${unit}. Dönem: ${period}.`}
        className="h-auto w-full"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={py(t)}
              y2={py(t)}
              className="stroke-line"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={py(t)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-ink-muted text-[11px]"
            >
              {t.toLocaleString('en-US')}
            </text>
          </g>
        ))}
        {labels.map((l, i) => (
          <text
            key={l}
            x={px(i)}
            y={H - 10}
            textAnchor="middle"
            className="fill-ink-muted text-[11px]"
          >
            {l}
          </text>
        ))}
        {series.map((s, si) => {
          const stroke = s.highlight ? 'stroke-brand' : 'stroke-chart-base';
          const fill = s.highlight ? 'fill-brand' : 'fill-chart-base';
          const d = s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(i)},${py(p.y)}`).join(' ');
          return (
            <g key={s.label}>
              <path
                d={d}
                fill="none"
                strokeWidth={s.highlight ? 3 : 2}
                strokeDasharray={DASH[si % DASH.length] || undefined}
                className={stroke}
              />
              {s.points.map((p, i) =>
                si % 2 === 0 ? (
                  <circle key={p.x} cx={px(i)} cy={py(p.y)} r={4} className={fill} />
                ) : (
                  <rect
                    key={p.x}
                    x={px(i) - 4}
                    y={py(p.y) - 4}
                    width={8}
                    height={8}
                    className={fill}
                  />
                ),
              )}
            </g>
          );
        })}
      </svg>
      <ul className="m-0 flex list-none flex-wrap gap-16 p-0 text-body-s text-ink">
        {series.map((s, si) => (
          <li key={s.label} className="flex items-center gap-8">
            <span
              aria-hidden="true"
              className={cx(
                'inline-block h-[3px] w-24',
                s.highlight ? 'bg-brand' : 'bg-chart-base',
                si % 2 === 1 && 'h-8 w-8',
              )}
            />
            {s.label}
          </li>
        ))}
      </ul>
      <p className="m-0 text-caption text-ink-muted">
        Birim: {unit}. Dönem: {period}. Kaynak: {source}.
      </p>
      <table className="sr-only">
        <caption>{title ?? 'Çizgi grafik verisi'}</caption>
        <thead>
          <tr>
            <th scope="col">Dönem</th>
            {series.map((s) => (
              <th key={s.label} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.label}>{s.points[i]?.y}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
