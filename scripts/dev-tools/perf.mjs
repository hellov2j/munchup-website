// Throttled phone vitals: 4x CPU, ~slow 4G (1.6 Mbps down, 150ms RTT).
import { chromium } from 'playwright';
const url = process.argv[2] ?? 'http://127.0.0.1:4400/';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const c = await ctx.newCDPSession(p);
await c.send('Network.enable');
await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.addInitScript(() => { window.__lcp = 0; window.__el = ''; window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; window.__el = e.element ? e.element.tagName + '.' + e.element.className : e.url; })).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
let bytes = 0; p.on('response', async (r) => { const h = r.headers()['content-length']; if (h) bytes += +h; });
await p.goto(url, { waitUntil: 'load', timeout: 90000 });
await p.waitForTimeout(3000);
const res = await p.evaluate(() => performance.getEntriesByType('resource').map((e) => [e.name.replace(location.origin, ''), Math.round(e.startTime), Math.round(e.responseEnd), e.transferSize])); if (process.argv[3]) console.log(res.map((r) => r.join(' ')).join('\n'));
const r = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), el: window.__el, cls: +window.__cls.toFixed(4), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0) }));
console.log(JSON.stringify({ url, ...r, transferredKB: Math.round(bytes / 1024) }));
await b.close();
