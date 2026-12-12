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
        {/* Native input on top (invisible) keeps keyboard, form and screen-reader behaviour;
            the box under it draws its tick (12/12/2026, .st-checkbox in the site styles). */}
        <span className="st-checkbox relative grid size-24 flex-none place-items-center">
          <input
            {...rest}
            id={id}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={msg}
            className="st-checkbox__input absolute inset-0 m-0 size-full cursor-pointer opacity-0"
          />
          <span aria-hidden="true" className="st-checkbox__box">
            <svg viewBox="0 0 24 24" fill="none">
              <path pathLength={1} d="M6.5 12.6l3.6 3.7 7.6-8.4" />
            </svg>
          </span>
        </span>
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
