import { gsap, ScrollTrigger, reduced } from './scroll';
const still = reduced();

// The moving list of examples, with a pause button (and paused under reduced motion by CSS).
const tick = document.querySelector<HTMLElement>('[data-ticker]');
const tb = tick?.querySelector<HTMLButtonElement>('.ticker__pause');
tb?.addEventListener('click', () => {
  const p = tick!.classList.toggle('is-paused');
  tb.setAttribute('aria-pressed', String(p));
  tb.querySelector('.sr-only')!.textContent = p ? 'Play the moving list' : 'Pause the moving list';
});
if (still && tb) tb.hidden = true;

// How we work: the section holds while the four steps play through, on wide screens only.
const proc = document.querySelector<HTMLElement>('.process');
if (proc && !still) {
  const items = [...proc.querySelectorAll<HTMLElement>('.step')];
  const bars = items.map((s) => s.querySelector<HTMLElement>('.step__bar i')!);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    let on = 0;
    const st = ScrollTrigger.create({
      trigger: proc,
      start: 'top top',
      end: () => `+=${window.innerHeight * 2.4}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (s) => {
        const x = s.progress * items.length;
        const k = Math.min(items.length - 1, Math.floor(x));
        if (k !== on) {
          on = k;
          items.forEach((el, i) => { el.classList.toggle('is-on', i === k); el.classList.toggle('is-past', i < k); });
        }
        bars.forEach((b, i) => gsap.set(b, { scaleX: Math.max(0, Math.min(1, x - i)) }));
      },
    });
    return () => st.kill();
  });
}
