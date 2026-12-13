// Renders the poster images (the hero and exploded stills, the share card) from the live
// scene in headless Chrome. Run against a local preview: node tools/posters.mjs http://localhost:4321
import puppeteer from 'puppeteer-core';
const base = process.argv[2] || 'http://localhost:4321';
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function shot({ query, w, h, dsf, sel, out, quality = 82, art }) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: dsf });
  await page.goto(`${base}/?poster=${query}`, { waitUntil: 'networkidle0' });
  if (art) await page.addStyleTag({ content: `.modules__art { flex: none !important; width: ${art[0]}px !important; height: ${art[1]}px !important; grid-column: auto !important; } main > section.modules > .wrap { height: auto !important; } .modules__stage > ol { visibility: hidden !important; }` });
  const el = await page.$(sel);
  await page.evaluate(s => { const e = document.querySelector(s); const sec = e.closest('section'); window.scrollTo(0, sec.offsetTop); }, sel);
  await new Promise(r => setTimeout(r, 300));
  await page.waitForFunction('window.__ready === true', { timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  const box = await page.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y + scrollY, width: b.width, height: b.height }; }, sel);
  console.log('box', JSON.stringify(box));
  await page.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'webp', quality, clip: box, captureBeyondViewport: true });
  console.log(out, Math.round(box.width * dsf) + 'x' + Math.round(box.height * dsf));
  await page.close();
}
await shot({ query: 'hero', w: 1440, h: 900, dsf: 1.25, sel: '[data-blocks="hero"] canvas', out: 'public/img/blocks-hero.webp' });
await shot({ query: 'hero', w: 390, h: 844, dsf: 2, sel: '[data-blocks="hero"] canvas', out: 'public/img/blocks-hero-m.webp' });
await shot({ query: 'explode', w: 1440, h: 900, dsf: 1.5, sel: '.modules__art canvas', out: 'public/img/blocks-exploded.webp' });
// the phone's upright column: rendered at the phone frame's shape
await shot({ query: 'explode', w: 1100, h: 900, dsf: 1.14, sel: '.modules__art canvas', out: 'public/img/blocks-exploded-m.webp', art: [600, 1052] });
await browser.close();
