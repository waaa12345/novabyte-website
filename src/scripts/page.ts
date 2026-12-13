import { gsap, reduced } from './scroll';
import { SplitText } from 'gsap/SplitText';
import { mountStages } from './stage';
import { assembleHeadings } from './assemble';
import { demoEdges } from './edge';
import { marks } from './mark';

gsap.registerPlugin(SplitText);
const still = reduced();

// Page titles (data-lines) rise line by line, the same move as the home headline.
function lineReveals() {
  const root = document.documentElement;
  const heads = [...document.querySelectorAll<HTMLElement>('[data-lines]')].filter((h) => !h.closest('.hero'));
  if (still || !heads.length) { if (!document.querySelector('.hero')) root.classList.add('revealed'); return; }
  document.fonts.ready.then(() => {
    heads.forEach((h) => {
      SplitText.create(h, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.08 }),
      });
    });
    if (!document.querySelector('.hero')) root.classList.add('revealed');
  });
}

lineReveals();
assembleHeadings(still);
mountStages(still);
marks(still);
demoEdges(still);
