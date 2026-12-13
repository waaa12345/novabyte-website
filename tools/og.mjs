// Renders the 1200x630 share images (English and French) from the real site font and the client's logo file (unchanged).
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
const font = readFileSync('public/fonts/inter-var.woff2').toString('base64');
const logo = readFileSync('brand/novabyte-logo.png').toString('base64');
const COPY = {
  en: { h1: 'Whatever your business needs, we build it.', line: 'Custom software from Mauritius, for businesses worldwide', out: 'public/og/novabyte.png', w: '9.5em' },
  fr: { h1: 'Tout ce dont votre entreprise a besoin, nous le développons.', line: 'Logiciels sur mesure, développés à Maurice', out: 'public/og/novabyte-fr.png', w: '11em' },
};
const page = (c) => `<!doctype html><html><head><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#fff;color:#0a0a0a;font-family:Inter;font-optical-sizing:auto;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
img{height:64px;width:auto;align-self:flex-start;margin-left:-18px}
h1{font-size:${c.h1.length > 50 ? 72 : 84}px;font-weight:600;letter-spacing:-.045em;line-height:.98;max-width:${c.w}}
p{font-size:24px;color:#6b6b6b;letter-spacing:-.01em}
.dots{position:absolute;right:-40px;top:120px;width:470px;height:470px;background-image:radial-gradient(#d0d0d0 1.6px,transparent 2px);background-size:16px 16px;-webkit-mask:radial-gradient(circle at 60% 50%,#000 35%,transparent 70%)}
.dot{display:inline-block;width:12px;height:12px;border-radius:50%;background:#d9481f;margin-right:14px;vertical-align:middle}
</style></head><body><div class="dots"></div><img src="data:image/png;base64,${logo}"><h1>${c.h1}</h1><p><span class="dot"></span>${c.line}</p></body></html>`;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await b.newPage();
await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
for (const c of Object.values(COPY)) {
  await p.setContent(page(c), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: c.out });
  console.log(c.out);
}
await b.close();
