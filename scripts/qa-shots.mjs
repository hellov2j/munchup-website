// Visual QA: scrolls each route on desktop, phone and reduced motion, saving viewport frames
// plus a report (console errors, failed requests, overflow, small tap targets, LCP, CLS, long tasks).
// Usage: node scripts/qa-shots.mjs http://127.0.0.1:4400 [outDir] [--routes=/,/menu] [--only=desktop,mobile,reduced]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] ?? 'http://127.0.0.1:4400';
const out = path.resolve(process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '.shots');
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const routes = (arg('routes') ?? '/,/menu,/menu/paneer-tikka-loaded-fries,/how-it-works,/about,/locations,/contact,/terms,/does-not-exist').split(',');
const only = (arg('only') ?? 'desktop,mobile,reduced').split(',');
const maxFrames = Number(arg('frames') ?? 40);

const modes = {
  desktop: { viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', wheel: true },
  mobile: { viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', isMobile: true, hasTouch: true, deviceScaleFactor: 2, wheel: false },
  reduced: { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', wheel: true },
  tablet: { viewport: { width: 820, height: 1180 }, reducedMotion: 'no-preference', isMobile: true, hasTouch: true, wheel: false },
  laptop: { viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference', wheel: true },
};

const slug = (r) => (r === '/' ? 'home' : r.replace(/^\//, '').replace(/\//g, '_'));
const summary = {};
const browser = await chromium.launch();

for (const modeName of only) {
  const mode = modes[modeName];
  for (const route of routes) {
    const dir = path.join(out, slug(route), modeName);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: mode.viewport, reducedMotion: mode.reducedMotion, isMobile: mode.isMobile, hasTouch: mode.hasTouch, deviceScaleFactor: mode.deviceScaleFactor ?? 1 });
    const page = await ctx.newPage();
    const report = { route, mode: modeName, console: [], failed: [], pageErrors: [] };
    page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && report.console.push(`${m.type()}: ${m.text()}`));
    page.on('pageerror', (e) => report.pageErrors.push(String(e)));
    page.on('requestfailed', (r) => report.failed.push(`${r.url()} ${r.failure()?.errorText}`));
    page.on('response', (r) => r.status() >= 400 && !r.url().includes('does-not-exist') && report.failed.push(`${r.status()} ${r.url()}`));
    await page.addInitScript(() => {
      window.__cls = 0;
      window.__lcp = 0;
      window.__long = [];
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__cls += e.value))).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
      try {
        new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true });
      } catch {}
    });
    const t0 = Date.now();
    await page.goto(base + route, { waitUntil: 'networkidle' });
    report.loadMs = Date.now() - t0;
    await page.waitForTimeout(1300);
    await page.screenshot({ path: path.join(dir, '00.png') });
    report.lcp = Math.round(await page.evaluate(() => window.__lcp));
    report.clsInitial = Number((await page.evaluate(() => window.__cls)).toFixed(4));

    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const vh = mode.viewport.height;
    let i = 1;
    let y = 0;
    const stepPx = Math.round(vh * 0.75);
    while (i < maxFrames) {
      if (mode.wheel) {
        await page.mouse.move(mode.viewport.width / 2, vh / 2);
        await page.mouse.wheel(0, stepPx);
      } else {
        await page.evaluate((d) => window.scrollBy(0, d), stepPx);
      }
      await page.waitForTimeout(mode.wheel ? 750 : 500);
      const ny = await page.evaluate(() => window.scrollY);
      await page.screenshot({ path: path.join(dir, String(i).padStart(2, '0') + '.png') });
      i++;
      if (ny + vh >= (await page.evaluate(() => document.documentElement.scrollHeight)) - 4 && ny === y) break;
      y = ny;
    }
    report.frames = i;
    report.scrollHeight = total;
    report.cls = Number((await page.evaluate(() => window.__cls)).toFixed(4));
    report.longTasks = await page.evaluate(() => window.__long.filter((d) => d > 120));
    report.overflow = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const offenders = [];
      document.querySelectorAll('body *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > w + 1 || r.left < -1)) {
          const cs = getComputedStyle(el);
          // ignore things inside overflow-clipped ancestors
          let p = el.parentElement;
          let clipped = false;
          while (p) {
            const s = getComputedStyle(p);
            if (s.overflowX !== 'visible' || s.overflow === 'clip' || s.overflowX === 'clip') {
              const pr = p.getBoundingClientRect();
              if (pr.right <= w + 1 && pr.left >= -1) {
                clipped = true;
                break;
              }
            }
            p = p.parentElement;
          }
          if (!clipped && cs.position !== 'fixed') offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} [${Math.round(r.left)},${Math.round(r.right)}]`);
        }
      });
      return { scrollWidth: document.documentElement.scrollWidth, clientWidth: w, offenders: offenders.slice(0, 12) };
    });
    report.smallTargets = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll('a, button, input, select, textarea').forEach((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || r.width === 0) return;
        if (el.closest('[aria-hidden="true"], [inert]')) return;
        if (r.width < 24 || r.height < 24) bad.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      });
      return bad.slice(0, 15);
    });
    report.hiddenText = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll('main h1, main h2, main h3, main p, main li').forEach((el) => {
        const cs = getComputedStyle(el);
        if ((cs.opacity === '0' || cs.visibility === 'hidden') && !el.closest('[aria-hidden="true"]') && el.textContent.trim()) bad.push(el.textContent.trim().slice(0, 40));
      });
      return bad.slice(0, 10);
    });
    fs.writeFileSync(path.join(dir, 'report.json'), JSON.stringify(report, null, 2));
    summary[`${slug(route)}/${modeName}`] = {
      frames: report.frames,
      lcp: report.lcp,
      cls: report.cls,
      errors: report.console.length + report.pageErrors.length,
      failed: report.failed.length,
      overflow: report.overflow.scrollWidth > report.overflow.clientWidth || report.overflow.offenders.length > 0,
      small: report.smallTargets.length,
      hiddenTextAtEnd: report.hiddenText.length,
      longTasks: report.longTasks.length,
    };
    console.log(slug(route), modeName, JSON.stringify(summary[`${slug(route)}/${modeName}`]));
    await ctx.close();
  }
}
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2));
await browser.close();
