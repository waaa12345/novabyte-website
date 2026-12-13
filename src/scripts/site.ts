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
    label.textContent = open ? b.dataset.close! : b.dataset.open!;
    document.documentElement.classList.toggle('menu-open', open);
    if (open) m.querySelector<HTMLElement>('a')?.focus();
  };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  m.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
}

// The header is solid; once the page scrolls it gains a hairline and a soft shadow.
export function header() {
  const h = document.querySelector<HTMLElement>('.nav');
  if (!h) return;
  const on = () => h.classList.toggle('is-scrolled', scrollY > 8);
  on();
  addEventListener('scroll', on, { passive: true });
}

// Light and dark: the system setting by default, a saved choice once the visitor picks one.
export function themeToggle() {
  const root = document.documentElement;
  const btn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const apply = (dark: boolean, save: boolean) => {
    root.dataset.theme = dark ? 'dark' : 'light';
    if (meta) meta.content = dark ? '#0a0a0a' : '#ffffff';
    if (btn) btn.setAttribute('aria-label', dark ? btn.dataset.light! : btn.dataset.dark!);
    if (save) try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* private mode */ }
    dispatchEvent(new CustomEvent('themechange', { detail: { dark } }));
  };
  apply(root.dataset.theme === 'dark', false);
  btn?.addEventListener('click', () => apply(root.dataset.theme !== 'dark', true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('theme'); } catch { /* ignore */ }
    if (!saved) apply(e.matches, false);
  });
}

export const isDark = () => document.documentElement.dataset.theme === 'dark';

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
