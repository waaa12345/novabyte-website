// Shared helpers for the working demos on the home page. Everything runs in the browser on sample data.
export type Lang = 'en' | 'fr';
export const langOf = (el: HTMLElement): Lang => (el.dataset.lang === 'fr' ? 'fr' : 'en');
let numLocale = 'en-US';
/** Rupees, written the way each language writes them: "Rs 1,200" or "Rs 1 200". */
export const rs = (n: number) => 'Rs\u00a0' + Math.round(n).toLocaleString(numLocale);
export const setNumbers = (lang: Lang) => { numLocale = lang === 'fr' ? 'fr-FR' : 'en-US'; };

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const tick = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const back = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// A short message inside the demo frame, read out to screen readers.
export function toast(host: HTMLElement, msg: string) {
  let t = host.querySelector<HTMLElement>(':scope > .d-toast');
  if (!t) {
    t = document.createElement('p');
    t.className = 'd-toast';
    t.setAttribute('role', 'status');
    host.append(t);
  }
  t.innerHTML = `${tick}<span>${esc(msg)}</span>`;
  t.classList.remove('is-on');
  void t.offsetWidth;
  t.classList.add('is-on');
  clearTimeout(Number(t.dataset.timer));
  t.dataset.timer = String(setTimeout(() => t!.classList.remove('is-on'), 3600));
}

// Delegated clicks: any element with data-act inside root.
export function onAct(root: HTMLElement, fn: (act: string, el: HTMLElement, e: Event) => void) {
  root.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-act]');
    if (el && root.contains(el)) fn(el.dataset.act!, el, e);
  });
}

// Focus is moved for keyboard users only, so a mouse click never leaves a focus ring behind.
let kbd = false;
addEventListener('keydown', () => (kbd = true), true);
addEventListener('pointerdown', () => (kbd = false), true);
export function focusTo(el: HTMLElement | null | undefined) {
  if (el && kbd) el.focus({ preventScroll: true });
}

// Keep focus on the same control after a re-render, when it still exists.
export function keepFocus(root: HTMLElement, render: () => void) {
  const a = document.activeElement as HTMLElement | null;
  const key = a && root.contains(a) ? a.dataset.focus : undefined;
  const field = a?.matches('input, textarea, select');
  render();
  const el = key ? root.querySelector<HTMLElement>(`[data-focus="${key}"]`) : null;
  if (el && (kbd || field)) el.focus({ preventScroll: true });
}
