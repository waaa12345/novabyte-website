// On-page SEO, structured data, links and lab speed for every URL in the sitemap.
import puppeteer from 'puppeteer-core';
const base = process.argv[2] || 'http://localhost:4321';
const sm = await (await fetch(base + '/sitemap-0.xml')).text();
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://novabyte.mu', base));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const report = [], titles = new Map(), descs = new Map(), links = new Set();
for (const u of urls) {
  const p = await b.newPage();
  await p.goto(u, { waitUntil: 'networkidle0' });
  const r = await p.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent); } catch { return { parseError: true }; } });
    const heads = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => +h.tagName[1]);
    let skip = false; for (let i = 1; i < heads.length; i++) if (heads[i] - heads[i - 1] > 1) skip = true;
    return {
      title: document.title, desc: q('meta[name=description]')?.content ?? '',
      canonical: q('link[rel=canonical]')?.href ?? '', hreflang: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang),
      og: !!q('meta[property="og:image"]'), lang: document.documentElement.lang,
      h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()), headingSkip: skip,
      ldTypes: ld.map((j) => j['@type'] ?? (j.parseError ? 'PARSE ERROR' : '?')),
      imgsNoAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      words: document.querySelector('main')?.innerText.split(/\s+/).filter(Boolean).length ?? 0,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => h.startsWith(location.origin)),
    };
  });
  r.links.forEach((l) => links.add(l.split('#')[0]));
  titles.set(r.title, (titles.get(r.title) || 0) + 1); descs.set(r.desc, (descs.get(r.desc) || 0) + 1);
  report.push({ url: u.replace(base, ''), titleLen: r.title.length, descLen: r.desc.length, h1: r.h1.length, h1Text: r.h1[0], canonicalOk: r.canonical === u.replace(base, 'https://novabyte.mu'), hreflang: r.hreflang.join(','), og: r.og, lang: r.lang, headingSkip: r.headingSkip, ld: r.ldTypes.join(','), imgsNoAlt: r.imgsNoAlt, words: r.words });
  await p.close();
}
console.table(report);
console.log('duplicate titles:', [...titles].filter(([, n]) => n > 1).length, ' duplicate descriptions:', [...descs].filter(([, n]) => n > 1).length);
const broken = [];
for (const l of links) { const res = await fetch(l, { redirect: 'manual' }); if (res.status >= 400) broken.push(`${res.status} ${l}`); }
console.log('internal links checked:', links.size, 'broken:', broken.length ? broken : 'none');

// Lab speed: phone viewport, 4x CPU slowdown, fast-4G network
const speed = [];
for (const path of ['/', '/services/apps/', '/contact/']) {
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const cdp = await p.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluateOnNewDocument(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto(base + path, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 5000));
  const m = await p.evaluate(() => {
    const res = performance.getEntriesByType('resource');
    const js = res.filter((r) => r.initiatorType === 'script' || r.name.endsWith('.js'));
    return { lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0), jsKB: Math.round(js.reduce((s, r) => s + r.transferSize, 0) / 1024), totalKB: Math.round(res.reduce((s, r) => s + r.transferSize, 0) / 1024) };
  });
  speed.push({ path, ...m });
  await p.close();
}
console.table(speed);
await b.close();
