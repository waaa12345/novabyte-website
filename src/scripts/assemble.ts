import { Swarm, sampleCanvas } from './swarm';

// Section headings assemble from particles the first time they come into view, then hand over to
// the real text (which is in the HTML all along, so readers and search engines never miss it).
const PAD = 72;

export function assembleHeadings(still: boolean) {
  const heads = [...document.querySelectorAll<HTMLElement>('[data-assemble]')];
  if (still || !heads.length) return;
  const root = document.documentElement;
  root.classList.add('asm');
  const safety = setTimeout(() => heads.forEach((h) => h.classList.add('is-done')), 9000); // never leave a heading hidden
  document.fonts.ready.then(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target as HTMLElement);
      }),
      { rootMargin: '0px 0px -10% 0px' },
    );
    heads.forEach((h) => io.observe(h));
    addEventListener('pagehide', () => clearTimeout(safety));
  });
}

function run(h: HTMLElement) {
  const cs = getComputedStyle(h);
  const box = h.getBoundingClientRect();
  const W = Math.ceil(box.width), H = Math.ceil(box.height);
  if (!W || !H) { h.classList.add('is-done'); return; }
  const fs = parseFloat(cs.fontSize);

  // Draw the heading's words where the browser laid them out, then sample the ink.
  const scratch = document.createElement('canvas');
  scratch.width = W; scratch.height = H;
  const ctx = scratch.getContext('2d', { willReadFrequently: true })!;
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
  ctx.fillStyle = '#000';
  const ascent = ctx.measureText('Hg').fontBoundingBoxAscent;
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    for (const m of text.matchAll(/\S+/g)) {
      range.setStart(node, m.index!);
      range.setEnd(node, m.index! + m[0].length);
      const r = range.getBoundingClientRect();
      ctx.fillText(m[0], r.left - box.left, r.top - box.top + ascent);
    }
  }
  const step = Math.max(2, Math.round(fs / 16));
  const targets = sampleCanvas(scratch, step, 2600).map((t) => ({ x: t.x + PAD, y: t.y + PAD, c: Math.random() < 0.025 ? 1 : 0 }));

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d9481f';
  const sw = new Swarm(h, 'asm-canvas');
  sw.resize(W + PAD * 2, H + PAD * 2);
  sw.colors = [cs.color, accent];
  sw.size = Math.min(1.7, Math.max(0.8, fs / 40));
  sw.stiffness = 90;
  sw.damping = 13;
  sw.setTargets(targets, () => [PAD + Math.random() * W + (Math.random() - 0.5) * W * 0.5, PAD + H / 2 + (Math.random() - 0.5) * (H + PAD * 1.6)], 0.3);
  sw.start();
  setTimeout(() => {
    h.classList.add('is-done');
    sw.canvas.classList.add('is-out');
    setTimeout(() => { sw.stop(); sw.canvas.remove(); }, 600);
  }, 1050);
}
