/**
 * Auto-scrolling venture showcase (task 4B.10). Moves the row slowly; stops while hovered or
 * focused and when off screen; starts over at the end. Does nothing under reduced motion.
 */
const SPEED = 0.4; // px per frame, about 24 px a second

export function nextScroll(left: number, max: number, step = SPEED): number {
  return left + step >= max ? 0 : left + step;
}

export function startShowcase(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-showcase]').forEach((row) => {
    let paused = false;
    let visible = false;
    let pos = row.scrollLeft;
    const pause = () => (paused = true);
    const resume = () => {
      paused = row.matches(':hover') || row.contains(document.activeElement);
      pos = row.scrollLeft;
    };
    row.addEventListener('pointerenter', pause);
    row.addEventListener('pointerleave', resume);
    row.addEventListener('focusin', pause);
    row.addEventListener('focusout', () => setTimeout(resume));
    row.addEventListener('touchstart', pause, { passive: true });
    new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting)).observe(row);
    const tick = () => {
      const max = row.scrollWidth - row.clientWidth;
      if (
        !paused &&
        visible &&
        max > 0 &&
        document.documentElement.classList.contains('motion-on')
      ) {
        pos = nextScroll(pos, max);
        row.scrollLeft = pos;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
