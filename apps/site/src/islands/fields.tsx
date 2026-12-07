import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

/** Form fields in the design-system anatomy (48 px, line-strong border, label 14 px). */
export const INPUT =
  'min-h-[48px] w-full rounded-sm border border-line-strong bg-surface px-16 font-text text-body-m text-ink placeholder:text-ink-muted';

interface FrameProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function Frame({ id, label, error, hint, children }: FrameProps) {
  return (
    <div className="grid gap-8">
      <label htmlFor={id} className="text-label text-ink">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="m-0 text-caption text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="m-0 text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

type Common = { id: string; label: string; error?: string; hint?: string };

export function Input({
  id,
  label,
  error,
  hint,
  ...rest
}: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Frame id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={INPUT}
        {...rest}
      />
    </Frame>
  );
}

export function TextArea({
  id,
  label,
  error,
  hint,
  ...rest
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Frame id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${INPUT} min-h-[120px] resize-y py-12`}
        {...rest}
      />
    </Frame>
  );
}

export function SelectField({
  id,
  label,
  error,
  hint,
  options,
  ...rest
}: Common &
  SelectHTMLAttributes<HTMLSelectElement> & {
    options: readonly { value: string; label: string }[];
  }) {
  return (
    <Frame id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={INPUT}
        {...rest}
      >
        <option value="">Seç</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Frame>
  );
}

/** Off-screen field that people never see or reach; bots fill it in. */
export function Honeypot() {
  return (
    <div
      aria-hidden="true"
      className="absolute left-[-10000px] top-auto h-[1px] w-[1px] overflow-hidden"
    >
      <label htmlFor="hp-website">Bu alanı boş bırak</label>
      <input id="hp-website" name="hp_website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/** Maps a Postgres error message (raise exception 'code') to a user message. */
export const dbMessage = (message: string, table: Record<string, string>): string =>
  table[message] ?? 'Gönderilemedi. Bağlantını kontrol edip yeniden dene.';
