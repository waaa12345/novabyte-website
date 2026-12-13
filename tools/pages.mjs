// node tools/pages.mjs <base-url> <w>x<h> <out-dir> [mobile] -- first screen and full page of each page
import puppeteer from 'puppeteer-core';
const [base, size, dir, mobile] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const paths = ['/services/', '/services/apps/', '/services/business-systems/', '/services/ai-automation/', '/services/web/', '/about/', '/contact/', '/404'];
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const p of paths) {
  const page = await b.newPage();
  page.on('pageerror', (e) => console.log(p, 'pageerror:', e.message));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !!mobile, hasTouch: !!mobile });
  await page.goto(base + p, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 3500));
  const name = p.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home';
  await page.screenshot({ path: `${dir}/${name}-top.png` });
  // walk down so once-only reveals have run, then take the whole page
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h) { await page.evaluate((y) => scrollTo(0, y), y); await new Promise((r) => setTimeout(r, 250)); }
  await page.evaluate(() => scrollTo(0, 0)); await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: `${dir}/${name}-full.png`, fullPage: true });
  await page.close();
}
await b.close();
console.log('ok');
