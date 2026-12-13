import { reduced } from './scroll';
import { webgl, afterLoad, small } from './util';

// The particle object on inner pages: one shape per service page, or all five in turn on the hub.
export function mountStages() {
  const stages = [...document.querySelectorAll<HTMLElement>('[data-shape]')];
  if (!stages.length || !webgl()) return;
  const still = reduced();
  afterLoad(async () => {
    const { createHero } = await import('./hero/particles');
    for (const el of stages) {
      const cycle = el.dataset.shape === 'cycle';
      const shape = cycle ? 0 : Number(el.dataset.shape) || 0;
      const canvas = document.createElement('canvas');
      canvas.className = 'hero__gl';
      canvas.setAttribute('aria-hidden', 'true');
      el.append(canvas);
      const gl = createHero(canvas, el, el, { count: small() ? 8000 : 18000, maxDpr: small() ? 1.75 : 2, still });
      if (!gl) { canvas.remove(); continue; }
      gl.setTarget(shape);
      requestAnimationFrame(() => canvas.classList.add('is-live'));
      new ResizeObserver(() => gl.fit()).observe(el);
      new IntersectionObserver(([e]) => (e.isIntersecting ? gl.start() : gl.stop())).observe(el);
      if (cycle && !still) {
        let k = 0, dir = 1;
        setInterval(() => {
          if (k + dir > 4 || k + dir < 0) dir = -dir;
          k += dir;
          gl.setTarget(k);
        }, 3600);
      }
    }
  });
}
