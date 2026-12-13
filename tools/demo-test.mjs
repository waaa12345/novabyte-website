// node tools/demo-test.mjs <outdir> — drives the four home-page demos at desktop and phone sizes.
import puppeteer from 'puppeteer-core';
const out = process.argv[2];
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [tag, w, h, mob] of [['d', 1440, 900, false], ['m', 390, 844, true]]) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log(tag, 'pageerror:', e.message));
  page.on('console', (m) => m.type() === 'error' && console.log(tag, 'console:', m.text()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: mob ? 2 : 1, isMobile: mob, hasTouch: mob });
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.querySelector('#work').scrollIntoView());
  await wait(1200);
  const click = async (sel) => { await page.$eval(sel, (el) => el.click()); await wait(250); };
  const shot = async (name) => { const el = await page.$('.demo:not([hidden])'); await el.screenshot({ path: `${out}/${tag}-${name}.png` }); };
  // order
  await click('[data-act="inc"][data-id="flat"]'); await click('[data-act="inc"][data-id="flat"]'); await click('[data-act="cat"][data-cat="Food"]'); await click('[data-act="inc"][data-id="crois"]');
  await shot('1-order-menu');
  await click('[data-act="cart"]'); await click('[data-act="time"][data-time="In 15 minutes"]'); await shot('2-order-cart');
  await click('[data-act="place"]'); await wait(6000); await shot('3-order-ready');
  // stock
  await click('#tab-stock'); await wait(300); await shot('4-stock');
  await click('[data-act="new"]'); await page.select('[data-field="item"]', 'p6'); await wait(150);
  await page.$eval('[data-field="qty"]', (el) => { el.value = '9'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await wait(150);
  await click('[data-act="issue"]'); await shot('5-stock-error');
  await page.$eval('[data-field="qty"]', (el) => { el.value = '2'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await wait(150);
  await click('[data-act="add"]'); await click('[data-act="issue"]'); await wait(300); await shot('6-stock-issued');
  await click('[data-act="reorder"]'); await click('[data-act="view"][data-view="invoices"]'); await shot('7-stock-invoices');
  // inbox
  await click('#tab-inbox'); await wait(2600); await shot('8-inbox');
  await click('[data-act="approve"]'); await shot('9-inbox-done');
  await click('[data-act="pick"][data-id="m2"]'); await wait(2600); await shot('10-inbox-fr');
  await click('[data-act="write"]'); await page.type('[data-field="mine"]', 'Bonjour, je voudrais commander 25 repas pour lundi à 12h00 à Port Louis svp'); await click('[data-act="send-mine"]'); await wait(2600); await shot('11-inbox-own');
  // booking
  await click('#tab-booking'); await wait(300); await shot('12-booking');
  await click('[data-act="svc"][data-id="clean"]'); await click('.b-days button:nth-child(2)'); await shot('13-booking-time');
  await click('[data-act="time"]'); await click('.b-confirm'); await shot('14-booking-errors');
  await page.type('[data-field="name"]', 'Asha Gopal'); await page.type('[data-field="contact"]', 'asha@example.com'); await click('.b-confirm'); await shot('15-booking-done');
  const over = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  const small = await page.evaluate(() => [...document.querySelectorAll('#work button, #work a, #work input, #work select, #work textarea')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [e.textContent.trim().slice(0, 20) || e.getAttribute('aria-label') || e.tagName, Math.round(r.width), Math.round(r.height)]; }).filter(([, w, h]) => h < 32 || w < 28));
  console.log(tag, 'scrollWidth/innerWidth', over.join('/'), 'small targets', JSON.stringify(small));
  await page.close();
}
await browser.close();
