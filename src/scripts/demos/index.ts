// The demo switcher: an accessible tab list, and each demo starts the first time its tab is shown.
import { order } from './order';
import { stock } from './stock';
import { inbox } from './inbox';
import { booking } from './booking';
import { setNumbers, langOf } from './util';

const MOUNT: Record<string, (el: HTMLElement) => void> = { order, stock, inbox, booking };

const host = document.querySelector<HTMLElement>('[data-demos]');
if (host) {
  const tabs = [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')!)!);
  const started = new Set<string>();

  const start = (panel: HTMLElement) => {
    const app = panel.querySelector<HTMLElement>('[data-demo]');
    const id = app?.dataset.demo;
    if (!app || !id || started.has(id)) return;
    started.add(id);
    setNumbers(langOf(app));
    MOUNT[id]?.(app);
  };

  const show = (i: number, focus = false) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    start(panels[i]);
    if (focus) tabs[i].focus();
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      const k = e.key;
      const n = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : null;
      if (n === null) return;
      e.preventDefault();
      show((n + tabs.length) % tabs.length, true);
    });
  });

  // Build the first demo once the section is close, so the hero keeps the main thread on load.
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      io.disconnect();
      start(panels[tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')]);
    }
  }, { rootMargin: '600px 0px' });
  io.observe(host);
}
