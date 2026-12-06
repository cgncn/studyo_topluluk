import type * as React from 'react';
import { cx } from '../cx';

export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'id'
> {
  id: string;
  label: React.ReactNode;
  hint?: string;
  error?: string;
}

export function Checkbox({ id, label, hint, error, className, ...rest }: CheckboxProps) {
  const msg = error || hint ? `${id}-msg` : undefined;
  return (
    <div className={cx('grid gap-4', className)}>
      <label
        htmlFor={id}
        className="flex min-h-[44px] cursor-pointer items-center gap-12 text-body-m text-ink"
      >
        <input
          {...rest}
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={msg}
          className="size-24 flex-none cursor-pointer accent-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p id={msg} className="m-0 pl-[36px] text-body-s text-error">
          <span aria-hidden="true">! </span>
          {error}
        </p>
      ) : hint ? (
        <p id={msg} className="m-0 pl-[36px] text-body-s text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
