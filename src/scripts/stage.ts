import { webgl, afterLoad, small } from './util';

// The particle object on inner pages: one shape per service page, or all four in turn on the hub.
export function mountStages(still: boolean) {
  const stages = [...document.querySelectorAll<HTMLElement>('[data-shape]')];
  if (!stages.length || !webgl()) return;
  afterLoad(async () => {
    const { createParticles } = await import('./hero/particles');
    for (const el of stages) {
      const cycle = el.dataset.shape === 'cycle';
      const canvas = document.createElement('canvas');
      canvas.className = 'hero__gl';
      canvas.setAttribute('aria-hidden', 'true');
      el.append(canvas);
      const gl = createParticles(canvas, el, el, {
        count: small() ? 9000 : 18000,
        maxDpr: small() ? 1.6 : 2,
        still,
        shape: cycle ? 0 : Number(el.dataset.shape) || 0,
        loop: cycle && !still,
      });
      if (!gl) { canvas.remove(); continue; }
      new ResizeObserver(() => gl.fit()).observe(el);
      new IntersectionObserver(([e]) => (e.isIntersecting ? gl.start() : gl.stop())).observe(el);
      requestAnimationFrame(() => requestAnimationFrame(() => canvas.classList.add('is-live')));
    }
  });
}
