import { Swarm, sampleCanvas } from './swarm';

// The contact block ends with the particles settling into the NovaBYTE mark, sampled from the logo
// file in /brand (its NB monogram and orange dot). The pointer scatters it; it springs back.
const LOGO = '/brand/novabyte-logo.png';
const CROP = { x: 38, y: 29, w: 108, h: 108 }; // the monogram inside the logo file

export function marks(still: boolean) {
  const els = [...document.querySelectorAll<HTMLElement>('[data-mark]')];
  if (!els.length) return;
  const img = new Image();
  img.decoding = 'async';
  img.src = LOGO;
  const ready = img.decode().then(() => img).catch(() => null);

  els.forEach((el) => {
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const im = await ready;
      if (im) mount(el, im, still);
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(el);
  });
}

function mount(el: HTMLElement, img: HTMLImageElement, still: boolean) {
  const S = Math.round(Math.min(el.clientWidth, el.clientHeight || el.clientWidth));
  if (!S) return;
  const scratch = document.createElement('canvas');
  scratch.width = S; scratch.height = S;
  scratch.getContext('2d')!.drawImage(img, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, S, S);
  const targets = sampleCanvas(scratch, Math.max(2.5, S / 96), 3200);

  const sw = new Swarm(el, 'mark-canvas');
  sw.resize(S, S);
  const colours = () => {
    const s = getComputedStyle(document.documentElement);
    sw.colors = [s.getPropertyValue('--ink').trim(), s.getPropertyValue('--accent').trim()];
  };
  colours();
  sw.size = Math.max(0.9, S / 230);
  sw.alpha = 0.92;
  sw.stiffness = 55;
  sw.damping = 8.5;
  sw.pointer.r = S * 0.2;
  sw.setTargets(targets, () => [S / 2 + (Math.random() - 0.5) * S * 1.6, S / 2 + (Math.random() - 0.5) * S * 1.6], 0.5);
  addEventListener('themechange', () => { colours(); sw.draw(); });
  if (still) { sw.snap(); return; }
  sw.start();
  el.addEventListener('pointermove', (e) => {
    const r = sw.canvas.getBoundingClientRect();
    sw.pointer.x = e.clientX - r.left; sw.pointer.y = e.clientY - r.top; sw.pointer.at = performance.now();
    sw.start();
  });
}
