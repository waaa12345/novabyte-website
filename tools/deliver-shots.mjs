// node tools/deliver-shots.mjs -> the six hero screenshots (desktop, iPhone, Android x light, dark), each taken
// once a shape has fully formed, into shots/v3/deliver/.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const out = 'shots/v3/deliver';
mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const shots = [['desktop', 1440, 900, false, 1, 2], ['iphone', 390, 844, true, 3, 1], ['android', 412, 915, true, 2.625, 3]];
for (const [id, w, h, mobile, dpr, shape] of shots) {
  for (const theme of ['light', 'dark']) {
    const p = await browser.newPage();
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
    await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
    await p.goto('http://localhost:4321/', { waitUntil: 'networkidle0' });
    await p.waitForFunction('window.__heroReady === true', { timeout: 30000 });
    await p.waitForFunction((s) => document.querySelectorAll('.hero__dots i')[s].classList.contains('is-on'), { timeout: 60000, polling: 100 }, shape);
    await new Promise((r) => setTimeout(r, 1500));
    await p.screenshot({ path: `${out}/hero-${id}-${theme}.png` });
    console.log(id, theme, await p.$eval('.type__word', (e) => e.textContent));
    await p.close();
  }
}
await browser.close();
