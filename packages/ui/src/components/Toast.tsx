import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from 'lucide-react';
import { cx, FOCUS } from '../cx';
import type { ToastProps } from '../types';

const TONE = {
  success: { box: 'bg-success-bg text-success', Icon: CheckCircle2 },
  warning: { box: 'bg-warning-bg text-warning', Icon: AlertTriangle },
  error: { box: 'bg-error-bg text-error', Icon: OctagonAlert },
  info: { box: 'bg-info-bg text-info', Icon: Info },
} as const;

export function Toast({ tone = 'info', title, children, onClose }: ToastProps) {
  const { box, Icon } = TONE[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'st-toast-in flex max-w-[420px] items-start gap-12 rounded-md p-16 text-body-s shadow-md',
        box,
      )}
    >
      <Icon aria-hidden="true" size={22} strokeWidth={1.75} className="flex-none" />
      <div>
        {title && <strong>{title}</strong>}
        <p className="m-0 mt-[2px]">{children}</p>
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Kapat"
          onClick={onClose}
          className={cx(
            'ml-auto grid min-h-[44px] min-w-[44px] -m-12 cursor-pointer place-items-center border-0 bg-transparent text-current',
            FOCUS,
          )}
        >
          <X aria-hidden="true" size={18} strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
