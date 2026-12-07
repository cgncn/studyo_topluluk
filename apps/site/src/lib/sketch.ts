/**
 * Player of the "Nasıl girişim kuruyoruz" scenes (task 4B.12), imported only when the section
 * comes near. Scrolling through the tall section drives the drawing back and forth: each scene
 * gets an equal slice of the scroll; inside its slice the lines draw in, hold, and wipe out as
 * the next scene comes (the last one stays). The drawing is the SVG placeholder for now; when
 * sketch/nasil-kuruyoruz.lottie and sahneler.json arrive, `render` sets the Lottie frame from
 * the same scene and local progress instead of --draw.
 */
import { clamp, pinProgress } from './motion';

/** Which scene is on stage and how far it is drawn (0 to 1) at a progress through the section. */
export function sceneAt(progress: number, count: number): { index: number; draw: number } {
  const p = clamp(progress) * count;
  const index = Math.min(count - 1, Math.floor(p));
  const local = index === count - 1 && progress >= 1 ? 1 : p - index;
  const drawIn = clamp(local / 0.55);
  const wipeOut = index === count - 1 ? 0 : clamp((local - 0.85) / 0.15);
  return { index, draw: drawIn * (1 - wipeOut) };
}

export function startSketch(section: HTMLElement): void {
  const scenes = [...section.querySelectorAll<HTMLElement>('[data-scene]')];
  if (!scenes.length) return;
  let queued = false;
  const render = () => {
    queued = false;
    const r = section.getBoundingClientRect();
    const { index, draw } = sceneAt(
      pinProgress(r.top, r.height, window.innerHeight),
      scenes.length,
    );
    scenes.forEach((scene, i) => {
      scene.toggleAttribute('data-active', i === index);
      scene.style.setProperty('--draw', i === index ? draw.toFixed(3) : '0');
    });
  };
  const schedule = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  render();
}
