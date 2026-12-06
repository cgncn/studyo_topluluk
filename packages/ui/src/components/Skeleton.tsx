import { cx } from '../cx';
import type { SkeletonProps } from '../types';

const BLOCK = 'bg-surface-subtle rounded-xs motion-safe:animate-pulse';

export function Skeleton({ lines = 3, media, label = 'Yükleniyor' }: SkeletonProps) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="grid max-w-[380px] gap-12">
      {media && <div className={cx(BLOCK, 'aspect-video rounded-md')} />}
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className={cx(BLOCK, 'h-[14px]')}
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}
