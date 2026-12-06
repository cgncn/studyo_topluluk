import { cx } from '../cx';
import { formatNumber } from '../format';

export interface NumberTextProps {
  value: number;
  fractionDigits?: number;
  /** Currency or unit written after the number: "TL", "%". */
  unit?: string;
  /** Right-align (use in tables and metric lists). */
  alignRight?: boolean;
  className?: string;
}

/** Number with comma thousands separator, dot decimals and tabular digits: 18,810,000 TL. */
export function NumberText({
  value,
  fractionDigits,
  unit,
  alignRight,
  className,
}: NumberTextProps) {
  return (
    <span className={cx('tabular-nums', alignRight && 'block text-right', className)}>
      {formatNumber(value, { fractionDigits, unit })}
    </span>
  );
}
