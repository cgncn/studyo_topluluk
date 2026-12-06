import { useId, useRef, useState } from 'react';
import { cx, FOCUS } from '../cx';
import type { TabsProps } from '../types';

export function Tabs({ items, defaultIndex = 0 }: TabsProps) {
  const [index, setIndex] = useState(defaultIndex);
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (next: number) => {
    const i = (next + items.length) % items.length;
    setIndex(i);
    refs.current[i]?.focus();
  };
  return (
    <div>
      <div role="tablist" className="flex gap-24 border-b border-line">
        {items.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${base}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={i === index}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') go(index + 1);
              if (e.key === 'ArrowLeft') go(index - 1);
            }}
            className={cx(
              '-mb-px min-h-[44px] cursor-pointer border-0 border-b-2 bg-transparent py-12 font-text text-[15px] font-medium',
              FOCUS,
              i === index ? 'border-brand text-ink' : 'border-transparent text-ink-muted',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${base}-panel-${index}`}
        aria-labelledby={`${base}-tab-${index}`}
        className="py-16 text-[15px]"
      >
        {items[index]?.content}
      </div>
    </div>
  );
}
