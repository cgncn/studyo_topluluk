import { cx } from '../cx';
import type { Stage, StageBadgeProps } from '../types';

export const STAGE_LABEL: Record<Stage, string> = {
  research: 'Araştırma',
  validation: 'Doğrulama',
  building: 'Kuruluş',
  launched: 'Lansman',
  scaling: 'Büyüme',
};

const STAGE_CLASS: Record<Stage, { box: string; dot: string }> = {
  research: { box: 'bg-surface-subtle text-ink', dot: 'bg-ink-muted' },
  validation: { box: 'bg-warning-bg text-warning', dot: 'bg-warning' },
  building: { box: 'bg-surface-tint text-brand', dot: 'bg-brand' },
  launched: { box: 'bg-success-bg text-success', dot: 'bg-success' },
  scaling: { box: 'bg-info-bg text-info', dot: 'bg-info' },
};

export function StageBadge({ stage = 'research', children }: StageBadgeProps) {
  const c = STAGE_CLASS[stage];
  return (
    <span
      className={cx(
        'inline-flex items-center gap-[6px] font-text text-[12px] font-semibold leading-4 px-8 py-[3px] rounded-xs',
        c.box,
      )}
    >
      <span aria-hidden="true" className={cx('size-8 rounded-full', c.dot)} />
      {children ?? STAGE_LABEL[stage]}
    </span>
  );
}
