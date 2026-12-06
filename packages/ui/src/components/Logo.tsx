import { MARK_SRC } from '../logo-assets';
import { cx } from '../cx';
import type { LogoProps } from '../types';

export function Logo({
  layout = 'horizontal',
  tone = 'vermilion',
  size = 40,
  descriptor,
  label,
  className,
}: LogoProps) {
  const mark = (
    <img className="block w-auto" src={MARK_SRC[tone]} alt="" style={{ height: `${size}px` }} />
  );
  const word = (
    <span
      className="font-display font-bold leading-none tracking-[0.32em] -mr-[0.32em]"
      style={{ fontSize: `${Math.round(size * 0.6)}px` }}
    >
      stüdyo.
    </span>
  );
  return (
    <span
      role="img"
      aria-label={label ?? 'Stüdyo'}
      className={cx(
        'inline-flex items-center gap-[0.5em]',
        tone === 'white' ? 'text-on-brand' : 'text-ink',
        layout === 'vertical' && 'flex-col gap-8',
        className,
      )}
    >
      {layout !== 'word' && mark}
      {layout !== 'mark' && layout !== 'vertical' && word}
      {layout === 'vertical' && word}
      {descriptor && layout !== 'mark' && (
        <span
          className={cx(
            'font-text text-overline uppercase',
            tone === 'white' ? 'text-on-brand' : 'text-ink-muted',
          )}
        >
          {descriptor}
        </span>
      )}
    </span>
  );
}
