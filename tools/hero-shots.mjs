// node tools/hero-shots.mjs <url> <w>x<h> <out-prefix> [mobile]  -> one shot per hero shape
import puppeteer from 'puppeteer-core';
const [url, size, out, mobile] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('pageerror:', e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 3 : 2, isMobile: !!mobile, hasTouch: !!mobile });
await page.goto(url, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__heroReady === true', { timeout: 20000 }).catch(() => console.log('no 3D'));
await new Promise((r) => setTimeout(r, 2500));
await page.screenshot({ path: `${out}-0.png` });
for (let i = 1; i <= 4; i++) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(h * 3 * (i / 4)));
  await new Promise((r) => setTimeout(r, 2600));
  await page.screenshot({ path: `${out}-${i}.png` });
}
await browser.close();
console.log('done');
