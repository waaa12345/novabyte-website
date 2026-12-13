import { gsap, reduced } from './scroll';
import { SplitText } from 'gsap/SplitText';
import { mountStages } from './stage';

gsap.registerPlugin(SplitText);

// Headings marked data-split rise line by line the first time they come into view.
export function splitHeadings() {
  const root = document.documentElement;
  const heads = [...document.querySelectorAll<HTMLElement>('[data-split]')];
  if (reduced() || !heads.length) { root.classList.add('revealed'); return; }
  document.fonts.ready.then(() => {
    heads.forEach((h) => {
      SplitText.create(h, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08,
            scrollTrigger: { trigger: h, start: 'top 92%', once: true },
          }),
      });
    });
    if (!document.querySelector('.hero')) root.classList.add('revealed');
  });
}

splitHeadings();
mountStages();
