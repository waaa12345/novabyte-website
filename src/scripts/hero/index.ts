import { gsap, reduced } from '../scroll';
import { SplitText } from 'gsap/SplitText';
import type { ParticlesGL } from './particles';
import { webgl, afterLoad, small } from '../util';

gsap.registerPlugin(SplitText);

// The hero: the headline rises line by line, the particle object runs its own loop through four
// kinds of software, and the typed word under the headline names whatever the object is showing,
// drawing a new word from an open list each time round.
const hero = document.querySelector<HTMLElement>('.hero')!;
const root = document.documentElement;
const still = reduced();
const { groups } = JSON.parse(document.getElementById('hero-words')!.textContent!) as { groups: string[][] };
const dots = [...hero.querySelectorAll<HTMLElement>('.hero__dots i')];

reveal();
const typer = rotator();
let gl: ParticlesGL | null = null;

if (webgl()) afterLoad(mountGL);
else root.classList.add('no-gl');

async function mountGL() {
  const { createParticles } = await import('./particles');
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__gl';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const seen = [0, -1, -1, -1]; // which word of each shape's list was shown last
  gl = createParticles(canvas, hero.querySelector<HTMLElement>('.hero__stage')!, hero, {
    count: small() ? 10000 : 24000,
    maxDpr: small() ? 1.6 : 2,
    still,
    loop: !still,
    track: true,
    onShape: (i) => {
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
      seen[i] = (seen[i] + 1) % groups[i].length;
      typer?.to(groups[i][seen[i]]);
    },
  });
  if (!gl) { canvas.remove(); root.classList.add('no-gl'); return; }
  const g = gl;
  new ResizeObserver(() => g.fit()).observe(hero);

  // Scrolling: the object drifts up and comes apart into the next section; past it, the loop rests.
  let visible = true;
  const onScroll = () => {
    const h = hero.offsetHeight;
    const p = Math.min(1, Math.max(0, scrollY / (h * 0.75)));
    g.dissolve(p);
    const show = scrollY < h * 1.1;
    canvas.style.visibility = show ? '' : 'hidden';
    if (show && !visible) g.start();
    if (!show && visible) g.stop();
    visible = show;
  };
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? g.stop() : visible && g.start()));
  onScroll();
  g.start();
  requestAnimationFrame(() => requestAnimationFrame(() => canvas.classList.add('is-live')));
  (window as unknown as { __heroReady?: boolean }).__heroReady = true;
}

// ---- the headline rises line by line, once
function reveal() {
  const title = hero.querySelector<HTMLElement>('.hero__title')!;
  if (still) { root.classList.add('revealed'); return; }
  const rest = hero.querySelectorAll('.hero__type, .hero__lead, .hero__actions, .hero__meta, .hero__dots');
  document.fonts.ready.then(() => {
    let first = true;
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        root.classList.add('revealed');
        if (!first) return;
        first = false;
        gsap.fromTo(rest, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.35 });
        return gsap.from(self.lines, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.08 });
      },
    });
  });
}

// ---- "Your ___": deletes the word and types the next one
function rotator() {
  const el = hero.querySelector<HTMLElement>('.type__word');
  const line = hero.querySelector<HTMLElement>('.hero__type');
  if (!el || !line || still) return null;
  let gen = 0;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  return {
    async to(word: string) {
      if (el.textContent === word) return;
      const me = ++gen;
      line.classList.add('is-typing');
      let text = el.textContent ?? '';
      while (text.length) {
        if (me !== gen) return;
        text = text.slice(0, -1);
        el.textContent = text;
        await wait(18);
      }
      for (let k = 1; k <= word.length; k++) {
        if (me !== gen) return;
        el.textContent = word.slice(0, k);
        await wait(42);
      }
      if (me === gen) line.classList.remove('is-typing');
    },
  };
}
