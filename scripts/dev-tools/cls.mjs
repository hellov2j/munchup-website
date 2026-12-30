import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +(process.argv[3] ?? 1440), height: +(process.argv[4] ?? 900) } });
await p.addInitScript(() => { window.__s = []; new PerformanceObserver(l => l.getEntries().forEach(e => { if (e.value > 0.01) window.__s.push({ v: +e.value.toFixed(3), t: Math.round(e.startTime), y: scrollY, src: e.sources.map(s => (s.node ? (s.node.outerHTML || s.node.nodeName) : '?').toString().slice(0, 140) + ` ${s.previousRect.y|0}->${s.currentRect.y|0} h${s.currentRect.height|0}`) }); })).observe({ type: 'layout-shift', buffered: true }); });
await p.goto(process.argv[2] ?? 'http://127.0.0.1:4400/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
for (let i = 0; i < 18; i++) { await p.mouse.move(700, 450); await p.mouse.wheel(0, 700); await p.waitForTimeout(500); }
console.log(JSON.stringify(await p.evaluate(() => window.__s), null, 1).slice(0, 4000));
await b.close();
