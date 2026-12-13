import type { ReactNode } from 'react';

export const INPUT =
  'min-h-[48px] w-full rounded-sm border border-line-strong bg-surface px-16 font-text text-body-m text-ink ' +
  'placeholder:text-ink-muted disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/** Label, control and an error or hint line, same look as the other panels. */
export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-8">
      <label htmlFor={id} className="text-label text-ink">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p
          id={`${id}-msg`}
          className={`m-0 text-caption ${error ? 'text-error' : 'text-ink-muted'}`}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function PageTitle({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <div className="grid gap-8">
      <h1 className="m-0 font-display text-h2 text-ink">{title}</h1>
      {lead && <p className="m-0 max-w-[720px] text-body-m text-ink">{lead}</p>}
    </div>
  );
}
