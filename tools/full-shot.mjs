// node tools/full-shot.mjs <url> <out.png> [theme] [w] -> one tall image, stitched from screens taken as a visitor scrolls,
// so the particle headings and the logo mark have assembled where they appear. Prints the page height.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
const [url, out, theme = 'light', W = '1440'] = process.argv.slice(2);
const w = Number(W), h = 900;
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__heroReady === true', { timeout: 20000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 2500));
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const parts = [];
for (let y = 0; y < total; y += h) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  await new Promise((r) => setTimeout(r, y ? 2200 : 300));
  const at = await page.evaluate(() => scrollY);
  if (parts.length) await page.evaluate(() => { document.querySelector('.nav').style.visibility = 'hidden'; });
  const buf = await page.screenshot();
  await page.evaluate(() => { document.querySelector('.nav').style.visibility = ''; });
  parts.push({ input: buf, top: at, left: 0 });
}
const bg = theme === 'dark' ? '#0a0a0a' : '#ffffff';
await sharp({ create: { width: w, height: total, channels: 3, background: bg } }).composite(parts).png().toFile(out);
console.log(out, 'height', total);
await browser.close();
