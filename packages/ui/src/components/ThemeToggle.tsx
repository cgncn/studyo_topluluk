import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cx, FOCUS } from '../cx';

export type Theme = 'light' | 'dark';
const STORAGE_KEY = 'st-theme';

export function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* storage unavailable */
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export interface ThemeToggleProps {
  /** Controlled value. When omitted the component manages the theme on <html data-theme>. */
  value?: Theme;
  onChange?: (theme: Theme) => void;
  className?: string;
}

export function ThemeToggle({ value, onChange, className }: ThemeToggleProps) {
  const [internal, setInternal] = useState<Theme>(() => value ?? readStoredTheme());
  const theme = value ?? internal;

  useEffect(() => {
    if (value !== undefined) return;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme, value]);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => {
        setInternal(next);
        onChange?.(next);
      }}
      className={cx(
        'inline-flex min-h-[44px] cursor-pointer items-center gap-8 rounded-sm border border-line-strong bg-transparent px-12 font-text text-label text-ink hover:border-ink',
        FOCUS,
        className,
      )}
    >
      <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
      <span>{theme === 'dark' ? 'Açık tema' : 'Koyu tema'}</span>
    </button>
  );
}
