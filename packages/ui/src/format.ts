/** Formats a date as DD/MM/YYYY. Date-only ISO strings (YYYY-MM-DD) are read as local dates. */
export function formatDate(value: Date | string | number): string | null {
  const date = toDate(value);
  if (!date) return null;
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

export function toDate(value: Date | string | number): Date | null {
  let date: Date;
  if (typeof value === 'string') {
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    date = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
  } else {
    date = new Date(value);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}

export interface NumberFormatOptions {
  /** Digits after the decimal point (fixed). Default 0. */
  fractionDigits?: number;
  /** Currency or unit written after the number, e.g. "TL" or "%". */
  unit?: string;
}

/** 18810000 -> "18,810,000"; thousands separator comma, decimal point dot; unit after the number. */
export function formatNumber(
  value: number,
  { fractionDigits = 0, unit }: NumberFormatOptions = {},
): string {
  const text = value.toLocaleString('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return unit ? `${text} ${unit}` : text;
}
