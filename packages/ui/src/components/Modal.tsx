import { useEffect, useId, useRef } from 'react';
import { cx } from '../cx';
import type { ModalProps } from '../types';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function Modal({ open, title, children, actions, onClose, inline }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const el = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    el?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const nodes = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (nodes.length === 0) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className={cx(
        'grid place-items-center bg-surface-inverse/55 p-24',
        inline ? 'relative min-h-[320px]' : 'fixed inset-0 z-(--st-z-modal)',
      )}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="box-border w-full max-w-[480px] rounded-lg bg-surface-raised p-32 text-ink shadow-lg"
      >
        <h2 id={titleId} className="m-0 mb-12 font-display text-h3">
          {title}
        </h2>
        <div className="text-[15px] text-ink-muted">{children}</div>
        <div className="mt-24 flex justify-end gap-12">{actions}</div>
      </div>
    </div>
  );
}
