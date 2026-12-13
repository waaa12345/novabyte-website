import { gsap, ScrollTrigger, reduced } from '../scroll';
import { SplitText } from 'gsap/SplitText';
import type { HeroGL } from './particles';
import { webgl, afterLoad, small } from '../util';

gsap.registerPlugin(SplitText);

// An open list: the typed word never runs out, and it is never a count of products.
const WORDS = [
  'ordering app', 'ERP', 'driver app', 'AI assistant', 'client portal', 'booking app', 'stock system',
  'payroll', 'online shop', 'delivery tracker', 'school app', 'WhatsApp bot', 'internal tool',
  'sales dashboard', 'iOS app', 'Android app', 'supplier portal', 'quote builder',
];
// What the object is showing, in the same order as the shapes.
const SHAPE_WORDS = ['booking app', 'website', 'sales dashboard', 'ERP', 'AI assistant'];

const hero = document.querySelector<HTMLElement>('.hero')!;
const root = document.documentElement;
const still = reduced();
const steps = [...hero.querySelectorAll<HTMLElement>('.hero__steps i')];

reveal();
const typer = rotator();
const canGL = webgl();
let gl: HeroGL | null = null;

if (canGL && !still) {
  ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: () => `+=${window.innerHeight * 3}`,
    pin: true,
    scrub: true,
    snap: { snapTo: 0.25, duration: { min: 0.3, max: 0.8 }, delay: 0.1, ease: 'power2.inOut' },
    invalidateOnRefresh: true,
    onUpdate: (s) => {
      const m = s.progress * 4;
      gl?.setTarget(m);
      steps.forEach((e, i) => e.classList.toggle('is-on', i === Math.round(m)));
    },
  });
} else {
  root.classList.add('no-pin');
}

if (canGL) afterLoad(mountGL);

async function mountGL() {
  const { createHero } = await import('./particles');
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__gl';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  gl = createHero(canvas, hero.querySelector<HTMLElement>('.hero__stage')!, hero, {
    count: small() ? 9000 : 24000,
    maxDpr: small() ? 1.75 : 2,
    still,
    onShape: (i) => typer?.jump(SHAPE_WORDS[i]),
  });
  if (!gl) { canvas.remove(); return; }
  requestAnimationFrame(() => canvas.classList.add('is-live'));
  const g = gl;
  new ResizeObserver(() => g.fit()).observe(hero);
  new IntersectionObserver(([e]) => (e.isIntersecting ? g.start() : g.stop())).observe(canvas);
  (window as unknown as { __heroReady?: boolean }).__heroReady = true;
}

// ---- the headline rises line by line, once
function reveal() {
  const title = hero.querySelector<HTMLElement>('.hero__title')!;
  if (still) { root.classList.add('revealed'); return; }
  const rest = hero.querySelectorAll('.hero__type, .hero__lead, .hero__actions, .hero__meta, .hero__steps');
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
        gsap.fromTo(rest, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.4 });
        return gsap.from(self.lines, { yPercent: 110, duration: 1.15, ease: 'expo.out', stagger: 0.09 });
      },
    });
  });
}

// ---- "Your ___": types a word, holds, deletes, types the next
function rotator() {
  const el = hero.querySelector<HTMLElement>('.type__word');
  const line = hero.querySelector<HTMLElement>('.hero__type');
  if (!el || !line || still) return null;
  let i = 0, gen = 0, timer = 0;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  async function typeTo(word: string) {
    clearTimeout(timer);
    const me = ++gen;
    line!.classList.add('is-typing');
    let text = el!.textContent ?? '';
    while (text.length) {
      if (me !== gen) return;
      text = text.slice(0, -1);
      el!.textContent = text;
      await wait(26);
    }
    for (let k = 1; k <= word.length; k++) {
      if (me !== gen) return;
      el!.textContent = word.slice(0, k);
      await wait(58);
    }
    if (me !== gen) return;
    line!.classList.remove('is-typing');
    timer = window.setTimeout(next, 2400);
  }
  const next = () => { i = (i + 1) % WORDS.length; typeTo(WORDS[i]); };
  timer = window.setTimeout(next, 2800);
  return {
    jump(word: string) {
      if (el.textContent === word) return;
      const k = WORDS.indexOf(word);
      if (k >= 0) i = k;
      typeTo(word);
    },
  };
}
