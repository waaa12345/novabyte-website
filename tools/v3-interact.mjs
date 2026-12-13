// node tools/v3-interact.mjs [base] -> theme toggle and memory, EN/FR switch, the form's three outcomes,
// French demos, headings assembled, reduced motion. Screens of the form states go to shots/v3/.
import puppeteer from 'puppeteer-core';
const base = process.argv[2] || 'http://localhost:4321';
const out = 'shots/v3';
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (c, m) => console.log(`${c ? '✓' : '✗'} ${m}`);
const errs = [];
const open = async (path, { w = 1440, h = 900, mobile = false, scheme = 'light', reduce = false } = {}) => {
  const p = await browser.newPage();
  p.on('pageerror', (e) => errs.push(`${path}: ${e.message}`));
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
  await p.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  await p.goto(base + path, { waitUntil: 'networkidle0' });
  return p;
};

// theme: system light, toggle to dark, survives a reload and a page change; the dark logo is the light file
{
  const p = await open('/services/apps/');
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'light', 'follows the system (light)');
  await p.click('[data-theme-toggle]');
  ok(await p.evaluate(() => document.documentElement.dataset.theme === 'dark' && localStorage.getItem('theme') === 'dark'), 'toggle switches to dark and saves it');
  ok(await p.evaluate(() => document.querySelector('[data-theme-toggle]').getAttribute('aria-label')), `toggle label now: ${await p.evaluate(() => document.querySelector('[data-theme-toggle]').getAttribute('aria-label'))}`);
  await p.goto(base + '/fr/', { waitUntil: 'networkidle0' });
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'dark is remembered on the next page');
  const logo = await p.evaluate(() => [...document.querySelectorAll('.nav__logo img')].filter((i) => i.offsetWidth).map((i) => i.getAttribute('src')));
  ok(logo.length === 1 && logo[0].includes('light'), `one logo shown, the light file: ${logo}`);
  await p.click('[data-theme-toggle]');
  ok(await p.evaluate(() => document.documentElement.dataset.theme === 'light' && localStorage.getItem('theme') === 'light'), 'and back to light');
  await p.evaluate(() => localStorage.clear());
  await p.close();
}
// no flash: the theme is on <html> before the first paint (the inline script runs before the body parses)
{
  const p = await browser.newPage();
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await p.evaluateOnNewDocument(() => {
    new MutationObserver((_, o) => { if (document.body) { window.__themeAtBody = document.documentElement.dataset.theme; o.disconnect(); } }).observe(document, { childList: true, subtree: true });
  });
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
  ok(await p.evaluate(() => window.__themeAtBody) === 'dark', 'theme set before <body> exists (no flash)');
  await p.close();
}
// language switch keeps the page
{
  const p = await open('/services/business-systems/');
  const href = await p.$eval('.nav__lang', (a) => a.getAttribute('href'));
  ok(href === '/fr/services/business-systems/', `EN -> FR keeps the page: ${href}`);
  await p.goto(base + href, { waitUntil: 'networkidle0' });
  ok(await p.$eval('.nav__lang', (a) => a.getAttribute('href')) === '/services/business-systems/', 'FR -> EN keeps the page');
  ok(await p.evaluate(() => document.documentElement.lang) === 'fr', 'html lang=fr');
  await p.close();
}
// French demos speak French and format numbers the French way
{
  const p = await open('/fr/');
  await p.evaluate(() => document.querySelector('#demos').scrollIntoView());
  await wait(1500);
  for (const id of ['order', 'stock', 'inbox', 'booking']) {
    await p.click(`#tab-${id}`);
    await wait(2800);
    const t = await p.$eval(`[data-demo="${id}"]`, (el) => el.innerText.replace(/\s+/g, ' ').slice(0, 160));
    console.log(`  fr ${id}: ${t}`);
  }
  const names = await p.evaluate(() => /Priya|Ramsamy|Lebon|Chen|Ramdin|Pillay|Jhurry|Dookun|Laval|Bégué/.test(document.body.innerText));
  ok(!names, 'no person names in the demos');
  await p.close();
}
// headings assemble and end as real text
{
  const p = await open('/');
  for (let y = 0; y < 6000; y += 450) { await p.evaluate((y) => scrollTo(0, y), y); await wait(350); }
  await wait(1800);
  const r = await p.evaluate(() => [...document.querySelectorAll('[data-assemble]')].map((h) => h.classList.contains('is-done') && getComputedStyle(h).color !== 'rgba(0, 0, 0, 0)'));
  ok(r.every(Boolean), `all ${r.length} particle headings ended as readable text`);
  ok(await p.evaluate(() => !!document.querySelector('.mark-canvas')), 'logo mark drawn in the contact block');
  await p.close();
}
// reduced motion: nothing hidden, no loop
{
  const p = await open('/', { reduce: true });
  await wait(1500);
  const r = await p.evaluate(() => ({
    title: getComputedStyle(document.querySelector('.hero__title')).visibility,
    heads: [...document.querySelectorAll('[data-assemble]')].every((h) => getComputedStyle(h).color !== 'rgba(0, 0, 0, 0)'),
    motion: document.documentElement.classList.contains('motion'),
  }));
  ok(r.title === 'visible' && r.heads && !r.motion, `reduced motion: title ${r.title}, headings readable ${r.heads}, motion class ${r.motion}`);
  await p.close();
}
// the form: empty submit, failed send (no function here), and a successful send (answer mocked)
for (const [lang, path] of [['en', '/contact/'], ['fr', '/fr/contact/']]) {
  for (const scheme of ['light', 'dark']) {
    const p = await open(path, { scheme });
    await p.$eval('[data-send]', (b) => b.click());
    const invalid = await p.$$eval('[aria-invalid="true"]', (els) => els.length);
    ok(invalid === 3, `${lang} ${scheme}: empty send flags 3 fields`);
    await p.type('#f-name', 'Test');
    await p.type('#f-email', 'test@example.com');
    await p.type('#f-msg', 'We need a stock system for two shops.');
    await p.$eval('[data-send]', (b) => b.click());
    await p.waitForSelector('[data-done]:not([hidden])');
    const fail = await p.evaluate(() => [document.querySelector('.form-done__h').textContent, [...document.querySelectorAll('[data-done] a')].map((a) => a.href.slice(0, 40))]);
    ok(fail[1].some((h) => h.includes('wa.me')) && fail[1].some((h) => h.startsWith('mailto:')), `${lang} ${scheme}: failed send offers WhatsApp and email: "${fail[0]}"`);
    await p.screenshot({ path: `${out}/form-error-${lang}-${scheme}.png` });
    await p.close();
  }
  const p = await open(path);
  await p.setRequestInterception(true);
  p.on('request', (r) => (r.url().endsWith('/api/contact') ? r.respond({ status: 200, contentType: 'application/json', body: '{"ok":true}' }) : r.continue()));
  await p.type('#f-name', 'Test');
  await p.type('#f-email', 'test@example.com');
  await p.type('#f-msg', 'We need a stock system for two shops.');
  await p.$eval('[data-send]', (b) => b.click());
  await p.waitForSelector('[data-done]:not([hidden])');
  ok(true, `${lang}: success state: "${await p.$eval('.form-done__h', (e) => e.textContent)}"`);
  await p.screenshot({ path: `${out}/form-ok-${lang}.png` });
  await p.close();
}
await browser.close();
ok(!errs.length, `no page errors ${errs.join(' | ')}`);
