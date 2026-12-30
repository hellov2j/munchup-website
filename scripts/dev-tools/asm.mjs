import { chromium } from 'playwright';
const [url, out, w = 1440, h = 900, sel = '.asm'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('[pageerror]', e));
p.on('console', (m) => m.type() === 'error' && console.log('[console]', m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
await p.evaluate((s) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 90); }, sel);
const times = [300, 1200, 3000, 5600, 8200, 11000, 13500];
let t = 0;
for (const [i, at] of times.entries()) { await p.waitForTimeout(at - t); t = at; await p.screenshot({ path: `${out}-${i}.png` }); }
// interactions: click step 2 chip tofu, then step 3
await p.click('.asm__chips button:nth-child(3)'); await p.waitForTimeout(900); await p.screenshot({ path: `${out}-tofu.png` });
await b.close();
