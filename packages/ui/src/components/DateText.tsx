import { cx } from '../cx';
import { formatDate, toDate } from '../format';

export interface DateTextProps {
  value: Date | string | number;
  className?: string;
}

/** Date shown as DD/MM/YYYY inside a semantic <time> element. */
export function DateText({ value, className }: DateTextProps) {
  const date = toDate(value);
  const text = formatDate(value);
  if (!date || !text) return <span className={className}>—</span>;
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return (
    <time dateTime={iso} className={cx('tabular-nums', className)}>
      {text}
    </time>
  );
}
