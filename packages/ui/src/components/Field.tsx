import type * as React from 'react';
import { cx } from '../cx';

interface FieldFrameProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export function FieldFrame({ id, label, hint, error, children }: FieldFrameProps) {
  return (
    <div className="grid gap-8 max-w-[420px]">
      <label htmlFor={id} className="font-text text-label text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="m-0 text-body-s text-error">
          <span aria-hidden="true">! </span>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="m-0 text-body-s text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const INPUT_CLASS = (error?: string): string =>
  cx(
    'font-text text-body-m min-h-48 px-[14px] py-12 box-border w-full rounded-sm border bg-surface-raised text-ink',
    'placeholder:text-ink-muted disabled:bg-surface-subtle disabled:text-ink-muted',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
    error ? 'border-error' : 'border-line-strong',
  );
