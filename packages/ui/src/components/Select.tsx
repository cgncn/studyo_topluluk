import { cx } from '../cx';
import type { SelectProps } from '../types';
import { FieldFrame, INPUT_CLASS } from './Field';

export function Select({ id, label, options, defaultValue, hint, error, disabled }: SelectProps) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <select
          id={id}
          defaultValue={defaultValue}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={cx(INPUT_CLASS(error), 'appearance-none pr-40')}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-16 top-1/2 size-8 -translate-y-[70%] rotate-45 border-r-2 border-b-2 border-ink"
        />
      </div>
    </FieldFrame>
  );
}
