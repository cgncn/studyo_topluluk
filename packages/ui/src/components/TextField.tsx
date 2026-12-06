import { cx } from '../cx';
import type { TextFieldProps } from '../types';
import { FieldFrame, INPUT_CLASS } from './Field';

export function TextField({
  id,
  label,
  type = 'text',
  placeholder,
  defaultValue,
  multiline,
  hint,
  error,
  disabled,
}: TextFieldProps) {
  const shared = {
    id,
    placeholder,
    defaultValue,
    disabled,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error || hint ? `${id}-msg` : undefined,
  };
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      {multiline ? (
        <textarea {...shared} className={cx(INPUT_CLASS(error), 'min-h-[120px] resize-y')} />
      ) : (
        <input {...shared} type={type} className={INPUT_CLASS(error)} />
      )}
    </FieldFrame>
  );
}
