// Lenis smooth scroll, kept in step with GSAP's ScrollTrigger. Off under reduced motion and on
// touch screens (native momentum is better there), so the page always scrolls natively as a fallback.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || reduced() || window.matchMedia('(pointer: coarse)').matches || location.search.includes('poster=')) return null;
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.documentElement.classList.add('has-lenis');
  return lenis;
}
