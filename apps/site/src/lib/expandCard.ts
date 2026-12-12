/**
 * Expanding glass card (Çağan 12/12/2026): a card in a list grows from where it sits into a
 * glass panel in the middle of the screen. Used by the event detail and the iz wall.
 *
 * Markup (see components/ExpandCard.astro):
 * - trigger: any element with data-expand="<dialog id>". When it is a link, visitors without
 *   JavaScript simply go to its address, and with JavaScript the address bar follows the card
 *   (history.pushState), so the card can be shared and the back button closes it.
 * - the card grows from trigger.closest('[data-expand-from]'), or from the trigger itself.
 * - dialog[data-expand-dialog] > [data-expand-panel], with [data-expand-close] buttons.
 */
const DURATION = 400; // --st-motion-slow, "Panel"
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The transform that puts a box of size `to` over the box `from` (both in viewport pixels). */
export function flipTransform(from: Rect, to: Rect): string {
  const sx = to.width ? from.width / to.width : 1;
  const sy = to.height ? from.height / to.height : 1;
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  return `translate(${round(dx)}px, ${round(dy)}px) scale(${round(sx, 4)}, ${round(sy, 4)})`;
}

const round = (v: number, digits = 2) => Number(v.toFixed(digits));

/** True when the box is at least partly on screen, so closing can shrink back into it. */
export const onScreen = (r: Rect, vw: number, vh: number): boolean =>
  r.width > 0 && r.height > 0 && r.top < vh && r.top + r.height > 0 && r.left < vw;

interface Open {
  dialog: HTMLDialogElement;
  trigger: HTMLElement;
  source: HTMLElement;
  pushed: boolean;
  title: string;
}

let current: Open | null = null;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animatePanel(panel: HTMLElement, from: string, reverse: boolean): Promise<void> {
  if (reduced() || typeof panel.animate !== 'function') return Promise.resolve();
  const frames: Keyframe[] = [
    { transform: from, opacity: 0.4 },
    { transform: 'none', opacity: 1 },
  ];
  const content = panel.querySelectorAll<HTMLElement>('[data-expand-fade]');
  const fade: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
  const options: KeyframeAnimationOptions = {
    duration: DURATION,
    easing: EASING,
    direction: reverse ? 'reverse' : 'normal',
    fill: 'both',
  };
  const all = [
    panel.animate(frames, options),
    ...[...content].map((el) =>
      el.animate(fade, { ...options, duration: reverse ? DURATION / 2 : DURATION }),
    ),
  ];
  return Promise.all(all.map((a) => a.finished.catch(() => undefined))).then(() => {
    for (const a of all) a.cancel();
  });
}

async function open(dialog: HTMLDialogElement, trigger: HTMLElement) {
  if (current) return;
  const panel = dialog.querySelector<HTMLElement>('[data-expand-panel]')!;
  const source = trigger.closest<HTMLElement>('[data-expand-from]') ?? trigger;
  const href = trigger instanceof HTMLAnchorElement ? trigger.href : null;
  current = { dialog, trigger, source, pushed: false, title: document.title };
  if (href && href !== location.href) {
    history.pushState({ expand: dialog.id }, '', href);
    current.pushed = true;
  }
  if (dialog.dataset.title) document.title = dialog.dataset.title;
  dialog.showModal();
  dialog.scrollTop = 0;
  const from = source.getBoundingClientRect();
  const to = panel.getBoundingClientRect();
  source.style.visibility = 'hidden';
  await animatePanel(panel, flipTransform(from, to), false);
}

async function close(fromHistory = false) {
  const state = current;
  if (!state || state.dialog.dataset.closing) return;
  const { dialog, source, trigger } = state;
  dialog.dataset.closing = '';
  if (state.pushed && !fromHistory) {
    // Going back puts the list's address back; popstate then finishes the closing.
    delete dialog.dataset.closing;
    history.back();
    return;
  }
  const panel = dialog.querySelector<HTMLElement>('[data-expand-panel]')!;
  const from = source.getBoundingClientRect();
  if (onScreen(from, window.innerWidth, window.innerHeight))
    await animatePanel(panel, flipTransform(from, panel.getBoundingClientRect()), true);
  dialog.close();
  source.style.visibility = '';
  document.title = state.title;
  delete dialog.dataset.closing;
  current = null;
  trigger.focus({ preventScroll: true });
}

/** Wires every trigger and dialog on the page. Safe to call more than once. */
export function initExpandCards(root: ParentNode = document) {
  for (const dialog of root.querySelectorAll<HTMLDialogElement>('dialog[data-expand-dialog]')) {
    if (dialog.dataset.wired) continue;
    dialog.dataset.wired = '';
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      void close();
    });
    // a click on the dim area around the panel closes it
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) void close();
    });
    for (const btn of dialog.querySelectorAll<HTMLElement>('[data-expand-close]'))
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        void close();
      });
  }
  for (const trigger of root.querySelectorAll<HTMLElement>('[data-expand]')) {
    if (trigger.dataset.wired) continue;
    trigger.dataset.wired = '';
    trigger.addEventListener('click', (e) => {
      const dialog = document.getElementById(trigger.dataset.expand!);
      if (!(dialog instanceof HTMLDialogElement) || typeof dialog.showModal !== 'function') return;
      // new tab, new window and download keep the link's own behaviour
      if (e instanceof MouseEvent && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
      e.preventDefault();
      void open(dialog, trigger);
    });
  }
}

if (typeof window !== 'undefined' && !(window as { __expandCards?: true }).__expandCards) {
  (window as { __expandCards?: true }).__expandCards = true;
  window.addEventListener('popstate', () => {
    if (current?.pushed) void close(true);
  });
}
