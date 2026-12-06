import { MARK_SRC } from '../logo-assets';
import type { EmptyStateProps } from '../types';

export function EmptyState({
  title = 'Henüz bir iz yok',
  children = 'İlk fikrini ekleyerek başla.',
  action,
}: EmptyStateProps) {
  return (
    <div className="grid max-w-[480px] justify-items-center gap-8 rounded-md border border-dashed border-line-strong px-24 py-48 text-center">
      <img src={MARK_SRC.vermilion} alt="" className="h-48 w-auto" />
      <h3 className="m-0 mt-8 font-display text-h4 text-ink">{title}</h3>
      <p className="m-0 mb-8 text-[15px] text-ink-muted">{children}</p>
      {action}
    </div>
  );
}
