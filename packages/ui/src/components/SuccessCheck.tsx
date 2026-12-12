import { cx } from '../cx';

export interface SuccessCheckProps {
  /** px, default 56 */
  size?: number;
  /** accessible name; pass an empty string when the text next to it already says it */
  label?: string;
  className?: string;
}

/**
 * Success check (12/12/2026): a hand-drawn ring that closes with a small overshoot, then the tick
 * draws itself, like a pen mark on paper. Brand colour (Porsuk), never the mark colour. Under
 * prefers-reduced-motion it is simply drawn. Styles: .st-check in apps/site/src/styles.css.
 */
export function SuccessCheck({ size = 56, label = 'Tamamlandı', className }: SuccessCheckProps) {
  return (
    <svg
      viewBox="0 0 56 56"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('st-check text-brand', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <path
        className="st-check__ring"
        pathLength={1}
        d="M31 6.2C43.6 7 51.2 16.6 50.6 28.6 50 41 40.4 50.4 27.8 50 15.4 49.6 5.6 40 6.1 27.4 6.6 15.2 15.8 6.4 27.2 5.9c3.2-.1 6.3.6 9 1.8"
      />
      <path className="st-check__tick" pathLength={1} d="M18 28.8l7.2 7.4L39.4 20.6" />
    </svg>
  );
}
