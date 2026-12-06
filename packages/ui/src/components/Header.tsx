import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cx, FOCUS } from '../cx';
import type { HeaderProps } from '../types';
import { Button } from './Button';
import { Logo } from './Logo';

const DEFAULT_ITEMS = ['Yaklaşım', 'Girişimler', 'Yazılar', 'Hakkında', 'İletişim'];

export function Header({
  items = DEFAULT_ITEMS,
  active = 0,
  cta = 'Birlikte kuralım',
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  return (
    <header className="flex flex-wrap items-center gap-x-32 min-h-[72px] px-24 bg-surface border-b border-line">
      <Logo size={28} />
      <button
        type="button"
        aria-expanded={open}
        aria-controls="st-header-nav"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
        className={cx(
          'ml-auto tablet:hidden inline-flex items-center gap-8 min-h-[44px] px-12 bg-transparent text-ink font-text text-label rounded-sm border border-line-strong cursor-pointer',
          FOCUS,
        )}
      >
        {open ? (
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Menu size={18} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>Menü</span>
      </button>
      <nav
        id="st-header-nav"
        aria-label="Ana menü"
        className={cx(
          'w-full flex-col pb-16 tablet:w-auto tablet:ml-auto tablet:flex tablet:flex-row tablet:flex-wrap tablet:gap-24 tablet:pb-0',
          open ? 'flex' : 'hidden',
        )}
      >
        {items.map((item, i) => (
          <a
            key={item}
            href="#"
            aria-current={i === active ? 'page' : undefined}
            onClick={(e) => e.preventDefault()}
            className={cx(
              'font-text text-[15px] font-medium min-h-[44px] box-border border-b-2 inline-flex items-center no-underline hover:text-ink',
              FOCUS,
              i === active ? 'text-ink border-brand' : 'text-ink-muted border-transparent',
            )}
          >
            {item}
          </a>
        ))}
      </nav>
      {cta !== false && (
        <div
          className={cx(
            'w-full pb-16 tablet:w-auto tablet:pb-0',
            open ? 'block' : 'hidden',
            'tablet:block',
          )}
        >
          <Button variant="primary">{cta}</Button>
        </div>
      )}
    </header>
  );
}
