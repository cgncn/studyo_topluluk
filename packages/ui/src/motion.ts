/**
 * Micro-interactions shared by the site's islands and pages (12/12/2026, feedback part 5).
 * Plain DOM helpers, so React islands and Astro scripts use the same ones. Looks and keyframes
 * live in apps/site/src/styles.css ("Micro-interactions"). Every helper respects
 * prefers-reduced-motion: the state still changes, only the movement is skipped.
 */

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Error shake: a short, small side-to-side move of a field or box when what was entered is
 * rejected. Pair it with the error text; the shake alone tells nothing to a screen reader.
 */
export function shake(el: Element | null | undefined): void {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove('st-shake');
  // Restart the animation when it is called twice in a row.
  void (el as HTMLElement).offsetWidth;
  el.classList.add('st-shake');
  el.addEventListener('animationend', () => el.classList.remove('st-shake'), { once: true });
}

export interface ToastOptions {
  tone?: 'success' | 'info' | 'warning' | 'error';
  title?: string;
  message: string;
  /** ms on screen; 0 keeps it until closed. Errors stay until closed by default. */
  duration?: number;
}

const REGION_ID = 'st-toasts';
const MAX_TOASTS = 3;

function region(): HTMLElement {
  let el = document.getElementById(REGION_ID);
  if (el) return el;
  el = document.createElement('div');
  el.id = REGION_ID;
  el.className = 'st-toasts';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', 'Bildirimler');
  document.body.append(el);
  return el;
}

const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

/**
 * Toast: a short glass note that rises in at the bottom of the screen and slips away by itself.
 * Works from any island or page script. Returns a function that closes it.
 */
export function toast({ tone = 'info', title, message, duration }: ToastOptions): () => void {
  if (typeof document === 'undefined') return () => undefined;
  const host = region();
  const item = document.createElement('div');
  item.className = 'st-toast glass glass-card';
  item.dataset.tone = tone;
  item.setAttribute('role', tone === 'error' ? 'alert' : 'status');

  const text = document.createElement('div');
  text.className = 'st-toast__text';
  if (title) {
    const strong = document.createElement('strong');
    strong.textContent = title;
    text.append(strong);
  }
  const p = document.createElement('p');
  p.textContent = message;
  text.append(p);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'st-toast__close';
  close.setAttribute('aria-label', 'Kapat');
  close.innerHTML = CLOSE_ICON;

  item.append(text, close);
  host.append(item);
  while (host.children.length > MAX_TOASTS) host.firstElementChild?.remove();

  let timer: number | undefined;
  let closed = false;
  const dismiss = () => {
    if (closed) return;
    closed = true;
    window.clearTimeout(timer);
    if (prefersReducedMotion()) {
      item.remove();
      return;
    }
    item.dataset.state = 'out';
    item.addEventListener('animationend', () => item.remove(), { once: true });
    // Safety net when the animation does not run (hidden tab, missing CSS).
    window.setTimeout(() => item.remove(), 600);
  };
  const life = duration ?? (tone === 'error' ? 0 : 4000);
  const arm = () => {
    if (life > 0) timer = window.setTimeout(dismiss, life);
  };
  close.addEventListener('click', dismiss);
  // Reading time is the visitor's: the timer pauses while the pointer or focus is on the toast.
  item.addEventListener('pointerenter', () => window.clearTimeout(timer));
  item.addEventListener('pointerleave', arm);
  item.addEventListener('focusin', () => window.clearTimeout(timer));
  item.addEventListener('focusout', arm);
  requestAnimationFrame(() => (item.dataset.state = 'in'));
  arm();
  return dismiss;
}
