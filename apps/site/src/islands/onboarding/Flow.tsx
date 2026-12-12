import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FormEvent,
  type ReactNode,
  type ChangeEventHandler,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

/**
 * One question per screen (Çağan, 12/12/2026). The flow owns only the position; the form state
 * lives in the page's island, so every step reads and writes the same object and nothing is
 * asked twice. A step can hide itself (skip) when the answer is already known.
 */
export interface Step<S> {
  id: string;
  question: string;
  /** one short line under the question */
  lead?: ReactNode;
  skip?: (state: S) => boolean;
  /** an error message, or null when the step may go on */
  check?: (state: S) => string | null;
  render: (state: S) => ReactNode;
}

interface FlowProps<S> {
  label: string;
  steps: Step<S>[];
  state: S;
  submitLabel: string;
  /** null on success, otherwise a message for the person */
  onSubmit: () => Promise<string | null>;
  /** the success screen; shown once onSubmit succeeded */
  done: ReactNode;
  /** a first screen above step one, such as a reassurance line */
  intro?: ReactNode;
}

export function Flow<S>({ label, steps, state, submitLabel, onSubmit, done, intro }: FlowProps<S>) {
  const visible = steps.filter((s) => !s.skip?.(state));
  const [index, setIndex] = useState(0);
  // the first step is on the first paint: no entrance, so it counts as painted at once (LCP)
  const [dir, setDir] = useState<'first' | 'next' | 'back'>('first');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [sending, setSending] = useState(false);
  const [finished, setFinished] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const at = Math.min(index, visible.length - 1);
  const step = visible[at]!;
  const last = at === visible.length - 1;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step.id]);

  const go = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = step.check?.(state) ?? null;
    setError(problem);
    if (problem) {
      setShake((n) => n + 1);
      event.currentTarget
        .querySelector<HTMLElement>('[aria-invalid="true"], input, textarea, select')
        ?.focus();
      return;
    }
    if (!last) {
      setDir('next');
      setIndex(at + 1);
      return;
    }
    setSending(true);
    const failure = await onSubmit();
    setSending(false);
    if (failure) {
      setError(failure);
      setShake((n) => n + 1);
      return;
    }
    setFinished(true);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const back = () => {
    setError(null);
    setDir('back');
    setIndex(at - 1);
  };

  if (finished)
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="onb-step grid gap-16">
        <SuccessCheck />
        {done}
      </div>
    );

  return (
    <form noValidate onSubmit={go} aria-label={label} className="grid gap-24">
      <div className="grid gap-8">
        <div
          className="onb-progress"
          role="progressbar"
          aria-label="İlerleme"
          aria-valuemin={1}
          aria-valuemax={visible.length}
          aria-valuenow={at + 1}
          aria-valuetext={`${visible.length} adımdan ${at + 1}.`}
        >
          <div
            className="onb-progress__bar"
            style={{ width: `${((at + 1) / visible.length) * 100}%` }}
          />
        </div>
        <p className="m-0 text-caption text-ink-muted">
          {at + 1} / {visible.length}
        </p>
      </div>
      {at === 0 && intro}
      <div key={step.id} data-dir={dir} className="onb-step grid gap-20">
        <div className="grid gap-8">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="onb-question m-0 font-display text-h2"
            id={`soru-${step.id}`}
          >
            {step.question}
          </h2>
          {step.lead && <p className="m-0 text-body-m text-ink-muted">{step.lead}</p>}
        </div>
        <div key={shake} className={shake ? 'onb-shake grid gap-16' : 'grid gap-16'}>
          {step.render(state)}
        </div>
      </div>
      {error && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-16">
        {at > 0 ? (
          <button
            type="button"
            onClick={back}
            className="inline-flex min-h-[44px] items-center gap-8 bg-transparent p-0 font-text text-body-s text-inherit underline-offset-4 hover:underline"
          >
            <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.75} /> Geri
          </button>
        ) : (
          <span />
        )}
        <FlowButton type="submit" loading={sending}>
          {last ? submitLabel : 'Devam'}
        </FlowButton>
      </div>
    </form>
  );
}

/** The flow's one glass button: the same pane as the sign-in window's. */
export function FlowButton({
  loading,
  children,
  ...rest
}: { loading?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      aria-busy={loading || undefined}
      className="glass-btn min-w-[140px]"
    >
      {loading && (
        <Loader2 aria-hidden="true" size={18} strokeWidth={1.75} className="animate-spin" />
      )}
      {children}
    </button>
  );
}

/** "success check" of the animation list: a circle and a tick that draw themselves. */
export function SuccessCheck() {
  return (
    <svg aria-hidden="true" width="56" height="56" viewBox="0 0 52 52" className="onb-check">
      <circle cx="26" cy="26" r="24" />
      <path d="M15 27l7 7 15-16" />
    </svg>
  );
}

interface Option {
  value: string;
  label: string;
  description?: string;
}

/** Large choice tiles; radio for one answer, checkbox for several. */
export function Choices({
  name,
  options,
  value,
  multiple,
  onChange,
  labelledBy,
  invalid,
}: {
  name: string;
  options: readonly Option[];
  value: string | string[];
  multiple?: boolean;
  onChange: (value: string | string[]) => void;
  labelledBy: string;
  invalid?: boolean;
}) {
  const picked = new Set(Array.isArray(value) ? value : value ? [value] : []);
  return (
    <div
      role={multiple ? 'group' : 'radiogroup'}
      aria-labelledby={labelledBy}
      aria-invalid={invalid || undefined}
      className="grid gap-12"
    >
      {options.map((o) => (
        <label key={o.value} className="onb-choice">
          <span className="grid gap-4">
            <span className="text-body-m font-semibold">{o.label}</span>
            {o.description && <span className="text-body-s text-ink-muted">{o.description}</span>}
          </span>
          <span className="onb-choice__mark" data-shape={multiple ? 'box' : 'radio'}>
            {picked.has(o.value) && <Check aria-hidden="true" size={14} strokeWidth={2.5} />}
          </span>
          <input
            type={multiple ? 'checkbox' : 'radio'}
            name={name}
            value={o.value}
            checked={picked.has(o.value)}
            onChange={(e) => {
              if (!multiple) return onChange(o.value);
              const next = new Set(picked);
              if (e.target.checked) next.add(o.value);
              else next.delete(o.value);
              onChange(options.map((x) => x.value).filter((v) => next.has(v)));
            }}
            className="sr-only"
          />
        </label>
      ))}
    </div>
  );
}

/** A consent line with its checkbox, in the card's tone. */
export function ConsentBox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-[44px] items-start gap-12 text-body-s">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-2 h-[20px] w-[20px] flex-none accent-[var(--st-neutral-0)]"
      />
      <span>{children}</span>
    </label>
  );
}

/** Field classes for inputs on the dark glass. */
export const FIELD = 'onb-field min-h-[48px] w-full rounded-sm px-16 font-text text-body-m';
export const AREA = `${FIELD} min-h-[140px] resize-y py-12`;

/** A labelled input on the glass; `big` drops the label when the question already names it. */
export function Field({
  id,
  label,
  hint,
  error,
  multiline,
  hideLabel,
  ...rest
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  multiline?: boolean;
  hideLabel?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> &
  Pick<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows'>) {
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const common = {
    id,
    name: id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': described,
  } as const;
  return (
    <div className="grid gap-8">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-label'}>
        {label}
      </label>
      {multiline ? (
        <textarea
          {...common}
          className={AREA}
          value={rest.value as string}
          onChange={rest.onChange as unknown as ChangeEventHandler<HTMLTextAreaElement>}
          placeholder={rest.placeholder}
          maxLength={rest.maxLength}
          rows={rest.rows}
          autoFocus={rest.autoFocus}
        />
      ) : (
        <input {...common} className={FIELD} {...rest} />
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="m-0 text-caption text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="m-0 text-caption">
          {error}
        </p>
      )}
    </div>
  );
}
