// node tools/page-shots.mjs <url> <w>x<h> <out-prefix> <start-selector> [mobile]
// One screenshot per screen from the start element down to the end of the page.
import puppeteer from 'puppeteer-core';
const [url, size, out, startSel = '#build', mobile] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: !!mobile, hasTouch: !!mobile });
await page.goto(url, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 1500));
const start = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, startSel);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let k = 0;
for (let y = start; y < total - h / 3; y += h, k++) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: `${out}-${String(k).padStart(2, '0')}.png` });
}
console.log('screens', k, 'from', start, 'height', total);
await browser.close();
