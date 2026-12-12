/**
 * Scroll-linked motion (task 4B.2). One small module for the whole site, no library.
 * Content is always in the HTML and visible: the hiding styles apply only when this script
 * has run (html.motion-on) and the visitor has not asked for reduced motion.
 * Where the browser supports CSS scroll-driven animations, Reveal and Parallax are pure CSS
 * and this script only handles Pin, CountUp and TextReveal.
 */

/** 0 when the element's top reaches the bottom of the viewport, 1 when its bottom leaves the top. */
export function viewProgress(top: number, height: number, viewport: number): number {
  const total = viewport + height;
  if (total <= 0) return 1;
  return clamp((viewport - top) / total);
}

/** Progress through a pinned section: 0 when it reaches the top, 1 when its end does. */
export function pinProgress(top: number, height: number, viewport: number): number {
  const run = height - viewport;
  if (run <= 0) return top <= 0 ? 1 : 0;
  return clamp(-top / run);
}

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));

/** The design-system ease, cubic-bezier(0.2, 0, 0, 1), solved for x by Newton's method. */
export function ease(x: number): number {
  const [x1, y1, x2, y2] = [0.2, 0, 0, 1];
  const bez = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const dx = bez(t, x1, x2) - x;
    const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t ** 2;
    if (Math.abs(d) < 1e-6) break;
    t = clamp(t - dx / d);
  }
  return bez(t, y1, y2);
}

/** Thousands separator comma (project rule): 18,810,000. */
export const formatCount = (n: number): string =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** How many words of a sentence are lit at a given progress (words appear one by one). */
export const litWords = (progress: number, count: number): number =>
  Math.min(count, Math.floor(clamp(progress) * (count + 1)));

/** 0 when the block's top is at 95% of the screen height, 1 when it reaches 40%. */
export const scrubProgress = (top: number, viewport: number): number =>
  viewport <= 0 ? 1 : clamp((viewport * 0.95 - top) / (viewport * 0.55));

/** Which of `count` steps of a pinned section is on screen at a given progress. */
export const activeStep = (progress: number, count: number): number =>
  Math.min(count - 1, Math.max(0, Math.floor(clamp(progress) * count)));

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssScroll = () => typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

function tokenMs(name: string, fallback: number): number {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
}

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.countup);
  if (!Number.isFinite(target)) return;
  const duration = tokenMs('--st-motion-signature', 1200);
  const start = performance.now();
  const tick = (now: number) => {
    const p = clamp((now - start) / duration);
    el.textContent = formatCount(target * ease(p));
    if (p < 1) requestAnimationFrame(tick);
  };
  el.textContent = formatCount(0);
  requestAnimationFrame(tick);
}

export function startMotion(): void {
  if (reduced()) return;
  const root = document.documentElement;
  root.classList.add('motion-on');
  if (cssScroll()) root.classList.add('motion-css');

  // Headings rise in word by word (12/12/2026); split before the observer starts watching.
  splitHeadings();

  // Reveal (IntersectionObserver fallback), CountUp, number pop-in and heading reveal: once,
  // when visible.
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.classList.add('is-visible');
        if (el.dataset.countup !== undefined) countUp(el);
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.15 },
  );
  const watchReveal = !root.classList.contains('motion-css');
  document
    .querySelectorAll<HTMLElement>(
      `${watchReveal ? '[data-reveal],' : ''}[data-countup]:not([data-pin-step] [data-countup]),[data-pop='visible'],[data-heading-reveal]`,
    )
    .forEach((el) => io.observe(el));

  startMicro();

  // Parallax (fallback), Pin and TextReveal follow the scroll position.
  const parallax = watchReveal
    ? [...document.querySelectorAll<HTMLElement>('[data-parallax]')]
    : [];
  const pins = [...document.querySelectorAll<HTMLElement>('[data-pin]')];
  const texts = [...document.querySelectorAll<HTMLElement>('[data-text-reveal]')].map((el) => ({
    el,
    words: [...el.querySelectorAll<HTMLElement>('[data-word]')],
  }));
  // Scrub (4B.12): --scrub goes 0 to 1 while the block rises from the bottom of the screen to
  // a little above the middle.
  const scrubs = [...document.querySelectorAll<HTMLElement>('[data-scrub]')];
  if (!parallax.length && !pins.length && !texts.length && !scrubs.length) return;

  let queued = false;
  const update = () => {
    queued = false;
    const vh = window.innerHeight;
    for (const el of parallax) {
      const r = el.getBoundingClientRect();
      const speed = Number(el.dataset.parallax) || 0.2;
      el.style.transform = `translate3d(0, ${((viewProgress(r.top, r.height, vh) - 0.5) * speed * -200).toFixed(1)}px, 0)`;
    }
    for (const el of pins) {
      const r = el.getBoundingClientRect();
      const p = pinProgress(r.top, r.height, vh);
      el.style.setProperty('--pin-progress', p.toFixed(4));
      const steps = [...el.querySelectorAll<HTMLElement>('[data-pin-step]')];
      if (!steps.length) continue;
      const active = activeStep(p, steps.length);
      steps.forEach((step, i) => {
        const on = i === active;
        if (on && !step.hasAttribute('data-active') && !step.dataset.counted) {
          step.dataset.counted = '1';
          step.querySelectorAll<HTMLElement>('[data-countup]').forEach(countUp);
        }
        step.toggleAttribute('data-active', on);
      });
    }
    for (const el of scrubs) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--scrub', scrubProgress(r.top, vh).toFixed(3));
    }
    for (const { el, words } of texts) {
      const r = el.getBoundingClientRect();
      // Fully lit when the block reaches the middle of the screen.
      const lit = litWords(clamp((vh - r.top) / (vh * 0.6 + r.height * 0.5)), words.length);
      words.forEach((w, i) => w.toggleAttribute('data-on', i < lit));
    }
  };
  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
}

/*
 * Micro-interactions (12/12/2026, feedback part 5). Small and quick, in the glass and handmade
 * language of the site; all of it off under prefers-reduced-motion (startMotion returns early).
 */

/** Section headings that rise in word by word: h2 in the page, outside dialogs and blocks that
 *  already move (Reveal, TextReveal, pinned scenes). Headings inside React islands are left
 *  alone: React owns that DOM, and splitting it breaks hydration (the island repaints). */
const HEADING_SELECTOR =
  'main h2:not([data-no-reveal]):not(dialog h2):not([data-reveal] h2):not([data-text-reveal]):not([data-pin] h2):not(astro-island h2):not(.sr-only)';

/** Words of a text, keeping the spaces between them as separate pieces. */
export const splitWords = (text: string): string[] => text.split(/(\s+)/).filter((p) => p !== '');

function splitHeadings() {
  document.querySelectorAll<HTMLElement>(HEADING_SELECTOR).forEach((h) => {
    if (h.dataset.headingReveal !== undefined) return;
    // Headings already on screen stay as they are, so nothing flickers while the page loads.
    if (h.getBoundingClientRect().top < window.innerHeight) return;
    let i = 0;
    const wrap = (node: Node): Node => {
      const outer = document.createElement('span');
      outer.className = 'st-word';
      const inner = document.createElement('span');
      inner.className = 'st-word__in';
      inner.style.setProperty('--i', String(i++));
      inner.append(node);
      outer.append(inner);
      return outer;
    };
    for (const child of [...h.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const part of splitWords(child.textContent ?? '')) {
          frag.append(
            /^\s+$/.test(part)
              ? document.createTextNode(part)
              : wrap(document.createTextNode(part)),
          );
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && !(child as Element).matches('br')) {
        // An inline element (an orange phrase, a link) moves as one piece.
        const marker = document.createComment('');
        child.replaceWith(marker);
        marker.replaceWith(wrap(child));
      }
    }
    h.dataset.headingReveal = '';
  });
}

/** Tilt in degrees for a pointer at (x, y) inside a box, at most `max` on each axis. */
export function tiltFor(x: number, y: number, width: number, height: number, max = 4) {
  if (width <= 0 || height <= 0) return { x: 0, y: 0 };
  const dx = clamp(x / width) - 0.5;
  const dy = clamp(y / height) - 0.5;
  return { x: Number((-dy * 2 * max).toFixed(2)), y: Number((dx * 2 * max).toFixed(2)) };
}

function startMicro() {
  // Card tilt (iz wall): only with a fine pointer that hovers, never on touch.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((stack) => {
      const card = (stack.querySelector<HTMLElement>('.iz-card') ?? stack) as HTMLElement;
      let frame = 0;
      stack.addEventListener('pointermove', (e) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = stack.getBoundingClientRect();
          const t = tiltFor(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
          stack.dataset.tilting = '';
          card.style.setProperty('--tilt-x', `${t.x}deg`);
          card.style.setProperty('--tilt-y', `${t.y}deg`);
        });
      });
      const reset = () => {
        cancelAnimationFrame(frame);
        delete stack.dataset.tilting;
        card.style.removeProperty('--tilt-x');
        card.style.removeProperty('--tilt-y');
      };
      stack.addEventListener('pointerleave', reset);
      // Straight before the card grows into its story, so it grows from a flat box.
      stack.addEventListener('pointerdown', reset);
    });
  }

  // Skeleton reveal for lazy photos: the frame breathes softly until the photo has loaded, then
  // the photo fades in. Eager photos (the page's largest one) are never hidden.
  document.querySelectorAll<HTMLImageElement>('img[data-skel], [data-skel] img').forEach((img) => {
    if (img.loading !== 'lazy' || (img.complete && img.naturalWidth > 0)) return;
    const frame = (img.closest('[data-skel-frame]') ?? img.parentElement) as HTMLElement | null;
    img.classList.add('st-img-wait');
    frame?.classList.add('st-skel-frame');
    const done = () => {
      img.classList.remove('st-img-wait');
      frame?.classList.remove('st-skel-frame');
    };
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}
