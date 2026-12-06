import type * as React from 'react';
import { cx } from '../cx';

export interface CardProps {
  title?: string;
  children?: React.ReactNode;
  /** Shadow appears on hover; use for clickable cards. */
  hoverable?: boolean;
  className?: string;
}

export function Card({ title, children, hoverable, className }: CardProps) {
  return (
    <section
      className={cx(
        'rounded-md border border-line bg-surface-raised p-24 text-ink',
        hoverable &&
          'transition-shadow duration-(--st-motion-fast) ease-(--st-ease) hover:shadow-sm',
        className,
      )}
    >
      {title && <h3 className="m-0 mb-12 font-display text-h4">{title}</h3>}
      {children}
    </section>
  );
}
