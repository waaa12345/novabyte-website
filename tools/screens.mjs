// One screenshot per screen (scrollY = k * H), as a reviewer frames each tile.
import puppeteer from 'puppeteer-core';
const [url, size = '1440x900', out = 'shots/s', every = '1'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const step = Number(every);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('pageerror:', e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.type(), m.text()); });
await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 640, hasTouch: w < 640 });
await page.goto(url, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 2500));
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let k = 0;
for (let y = 0; y < total - 2; y += h * step, k++) {
  await page.evaluate(y => window.scrollTo(0, y), y);
  await new Promise(r => setTimeout(r, 1300));
  await page.screenshot({ path: `${out}-${String(k).padStart(2, '0')}.png` });
}
console.log('screens', k, 'height', total);
await browser.close();
