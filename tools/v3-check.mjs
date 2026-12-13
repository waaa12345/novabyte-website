// node tools/v3-check.mjs [base] -> every page at 1440, 390 and 412, light and dark, EN and FR:
// page errors, sideways scroll, small tap targets, hero word and shape in step; hero shots in shots/v3/.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const base = process.argv[2] || 'http://localhost:4321';
const out = 'shots/v3';
mkdirSync(out, { recursive: true });
const sizes = [
  { id: 'desktop', w: 1440, h: 900, mobile: false },
  { id: 'iphone', w: 390, h: 844, mobile: true },
  { id: 'android', w: 412, h: 915, mobile: true },
];
const paths = ['/', '/services/', '/services/apps/', '/services/web/', '/services/business-systems/', '/services/ai-automation/', '/about/', '/contact/', '/privacy/'];
const only = process.env.ONLY; // e.g. ONLY=home to check only the two home pages
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let problems = 0;
for (const s of sizes) {
  for (const theme of ['light', 'dark']) {
    for (const lang of ['en', 'fr']) {
      for (const p of paths) {
        if (only === 'home' && p !== '/') continue;
        const url = base + (lang === 'fr' ? '/fr' + p : p);
        const page = await browser.newPage();
        const errs = [];
        page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
        page.on('requestfailed', (r) => { if (!r.url().includes('challenges.cloudflare')) errs.push('failed: ' + r.url()); });
        await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
        await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: s.mobile ? 2 : 1, isMobile: s.mobile, hasTouch: s.mobile });
        await page.goto(url, { waitUntil: 'networkidle0' });
        const r = await page.evaluate(() => {
          const de = document.documentElement;
          const small = [...document.querySelectorAll('a, button, input, summary, [role=tab]')].filter((el) => {
            const b = el.getBoundingClientRect();
            if (!b.width || el.closest('.hp, .prose, .footer__fine, .crumbs, .phead__answer, .form__consent, p') || getComputedStyle(el).visibility === 'hidden') return false;
            return b.height < 24 || b.width < 24;
          }).map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60));
          return { theme: de.dataset.theme, sw: de.scrollWidth, cw: de.clientWidth, small: [...new Set(small)].slice(0, 6) };
        });
        const tag = `${s.id} ${theme} ${lang} ${p}`;
        const bad = [];
        if (r.theme !== theme) bad.push(`theme ${r.theme}`);
        if (r.sw > r.cw) bad.push(`sideways scroll ${r.sw}>${r.cw}`);
        if (r.small.length) bad.push(`small targets ${r.small.join(', ')}`);
        if (p === '/') {
          await page.waitForFunction('window.__heroReady === true', { timeout: 20000 }).catch(() => bad.push('no 3D'));
          await wait(2600);
          await page.screenshot({ path: `${out}/hero-${s.id}-${theme}-${lang}.png` });
          // the typed word follows the shape: read the dot that is on and the word twice, one loop step apart
          const a = await page.evaluate(() => [[...document.querySelectorAll('.hero__dots i')].findIndex((i) => i.classList.contains('is-on')), document.querySelector('.type__word').textContent]);
          await wait(3300);
          const b = await page.evaluate(() => [[...document.querySelectorAll('.hero__dots i')].findIndex((i) => i.classList.contains('is-on')), document.querySelector('.type__word').textContent]);
          if (a[0] === b[0]) bad.push(`hero did not move on (${a} -> ${b})`);
          console.log(`  hero ${tag}: ${a.join(' ')} -> ${b.join(' ')}`);
        }
        bad.push(...errs);
        if (bad.length) { problems++; console.log(`✗ ${tag}\n    ${bad.join('\n    ')}`); }
        await page.close();
      }
    }
  }
}
await browser.close();
console.log(problems ? `${problems} pages with problems` : 'all clean');
