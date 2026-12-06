import type * as React from 'react';
import { cx } from '../cx';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'info';

export interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
}

const TONE: Record<BadgeTone, { box: string; dot: string }> = {
  neutral: { box: 'bg-surface-subtle text-ink', dot: 'bg-ink-muted' },
  brand: { box: 'bg-surface-tint text-brand', dot: 'bg-brand' },
  success: { box: 'bg-success-bg text-success', dot: 'bg-success' },
  warning: { box: 'bg-warning-bg text-warning', dot: 'bg-warning' },
  error: { box: 'bg-error-bg text-error', dot: 'bg-error' },
  info: { box: 'bg-info-bg text-info', dot: 'bg-info' },
};

/** Free-text label in the StageBadge look: dot, word, radius-xs. Colour never carries meaning alone. */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  const t = TONE[tone];
  return (
    <span
      className={cx(
        'inline-flex items-center gap-[6px] rounded-xs px-8 py-[3px] font-text text-[12px] font-semibold leading-4',
        t.box,
      )}
    >
      <span aria-hidden="true" className={cx('size-8 rounded-full', t.dot)} />
      {children}
    </span>
  );
}
