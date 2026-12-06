import { cx, FOCUS, TRANSITION } from '../cx';
import type { ButtonProps } from '../types';

const VARIANT = {
  primary: 'border-transparent bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-active',
  secondary: 'bg-transparent text-ink border-line-strong hover:border-ink',
  tertiary:
    'border-transparent bg-transparent text-brand px-0 min-h-[44px] hover:underline hover:underline-offset-4',
} as const;

export function Button({
  variant = 'primary',
  icon,
  loading,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      aria-busy={loading ? 'true' : undefined}
      className={cx(
        'font-text text-[15px] font-semibold leading-5 min-h-48 px-20 py-12 rounded-sm border',
        'inline-flex items-center gap-8 cursor-pointer',
        TRANSITION,
        FOCUS,
        VARIANT[variant],
        'disabled:bg-disabled disabled:text-ink-muted disabled:border-transparent disabled:cursor-not-allowed disabled:hover:no-underline',
        className,
      )}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-16 rounded-full border-2 border-current border-r-transparent animate-spin motion-reduce:[animation-duration:2400ms]"
        />
      )}
      <span>{children}</span>
      {icon && (
        <span aria-hidden="true" className="text-[18px] leading-none">
          {icon}
        </span>
      )}
    </button>
  );
}
