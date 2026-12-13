import { gsap, reduced } from './scroll';

// The phone menu: one button, a full-screen list, Escape closes it.
export function menu() {
  const b = document.querySelector<HTMLButtonElement>('.nav__menu');
  const m = document.getElementById('menu');
  if (!b || !m) return;
  const label = b.querySelector('.sr-only')!;
  const set = (open: boolean) => {
    b.setAttribute('aria-expanded', String(open));
    m.hidden = !open;
    label.textContent = open ? 'Close menu' : 'Menu';
    document.documentElement.classList.toggle('menu-open', open);
    if (open) m.querySelector<HTMLElement>('a')?.focus();
  };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  m.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
}

// Buttons lean a little toward a mouse pointer. Never on touch or under reduced motion.
export function magnetic() {
  if (reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.22);
      y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}
