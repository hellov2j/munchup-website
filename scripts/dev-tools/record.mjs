import { chromium } from 'playwright';
const [url, dir, w, h, mobile] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: !!mobile, hasTouch: !!mobile, recordVideo: { dir, size: { width: +w, height: +h } } });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
const total = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
let y = 0;
while (y < total) {
  y += mobile ? 9 : 14;
  if (mobile) await p.evaluate((v) => window.scrollTo(0, v), y);
  else await p.mouse.wheel(0, 14);
  await p.waitForTimeout(16);
  const asm = await p.evaluate(() => { const r = document.querySelector('.asm')?.getBoundingClientRect(); return r && r.top < innerHeight * 0.15 && r.top > -50; });
  if (asm && !globalThis.__done) { globalThis.__done = 1; await p.waitForTimeout(11500); }
}
await p.waitForTimeout(800);
await ctx.close();
await b.close();
