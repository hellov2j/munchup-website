// End-to-end smoke test against a running server: routes, primary CTAs, navigation, drawer, order sheet, filters, form.
// Usage: node scripts/smoke.mjs [baseUrl] [shotsDir]
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.argv[2] ?? 'http://127.0.0.1:4000';
const shots = process.argv[3];
if (shots) fs.mkdirSync(shots, { recursive: true });
const shot = async (p, n) => shots && p.screenshot({ path: `${shots}/${n}.png` });
const fails = [];
const ok = (cond, msg) => (cond ? console.log('  ok  ', msg) : (fails.push(msg), console.log('  FAIL', msg)));

const b = await chromium.launch();

// 1. Every route responds with the right status and one h1.
{
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  for (const [path, status] of [['/', 200], ['/menu', 200], ['/menu/paneer-tikka-loaded-fries', 200], ['/how-it-works', 200], ['/about', 200], ['/locations', 200], ['/contact', 200], ['/terms', 200], ['/privacy', 200], ['/nope', 404], ['/menu/nope', 404]]) {
    const r = await p.goto(base + path, { waitUntil: 'networkidle' });
    ok(r.status() === status, `${path} -> ${r.status()}`);
    ok((await p.locator('h1').count()) === 1, `${path} has one h1`);
  }
  ok(errors.length === 0, `no page errors (${errors.join('; ')})`);
  const routes = await (await fetch(base + '/manus-routes.json')).json();
  ok(Array.isArray(routes.routes) && routes.routes.length === 9, 'manus-routes.json is valid');
  await p.close();
}

// 2. Desktop: hero CTAs carry UTM tags, header order sheet, client-side navigation with the curtain.
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const swiggy = await p.locator('.hero__ctas a').first().getAttribute('href');
  ok(/utm_source=website/.test(swiggy) && /utm_content=hero/.test(swiggy), 'hero Swiggy link has UTM tags');
  ok((await p.locator('.hero__ctas a').first().getAttribute('rel')) === 'noopener noreferrer', 'external order link has rel=noopener noreferrer');
  await p.click('.header__order');
  await p.waitForTimeout(500);
  ok(await p.locator('.sheet__panel').isVisible(), 'order sheet opens');
  await shot(p, 'sheet');
  ok((await p.locator('.sheet__options a').count()) === 3, 'order sheet offers Swiggy, Zomato and WhatsApp');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(700);
  ok(!(await p.locator('.sheet__panel').isVisible().catch(() => false)), 'Escape closes the sheet');
  await p.click('.header__nav a[href="/menu"]');
  await p.waitForTimeout(350);
  await shot(p, 'curtain');
  await p.waitForTimeout(1200);
  ok(new URL(p.url()).pathname === '/menu', 'nav link navigates to /menu');
  ok((await p.title()).startsWith('Menu'), 'title updates on navigation');
  ok((await p.evaluate(() => window.scrollY)) < 5, 'navigation lands at the top');
  await shot(p, 'menu-after-nav');
  await p.click('.filters button:has-text("Veg")');
  await p.waitForTimeout(700);
  ok(p.url().includes('filter=veg'), 'veg filter writes to the URL');
  const names = await p.locator('.mcard__name').allTextContents();
  ok(!names.some((n) => /Chicken/.test(n)), 'veg filter hides chicken');
  await p.goBack();
  await p.waitForTimeout(1200);
  ok(new URL(p.url()).pathname === '/', 'back button returns home');
  await p.close();
}

// 3. Phone: drawer, sticky order bar, assembly step controls, area checker, contact validation.
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.click('.header__burger');
  await p.waitForTimeout(700);
  ok(await p.locator('#mobile-drawer').isVisible(), 'drawer opens');
  ok((await p.locator('.header__burger').getAttribute('aria-expanded')) === 'true', 'burger has aria-expanded=true');
  await shot(p, 'drawer');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(700);
  ok((await p.locator('.header__burger').getAttribute('aria-expanded')) === 'false', 'Escape closes drawer');
  await p.evaluate(() => window.scrollTo(0, 1400));
  await p.waitForTimeout(800);
  ok(await p.locator('.orderbar.is-shown').count(), 'sticky order bar appears after the first screen');
  await p.evaluate(() => document.querySelector('.asm')?.scrollIntoView());
  await p.waitForTimeout(600);
  await p.locator('.asm__step-btn').nth(3).click();
  await p.waitForTimeout(1500);
  ok(await p.locator('.asm__done.is-shown a').isVisible(), 'step 4 shows the order CTA');
  await shot(p, 'asm-step4');
  await p.goto(base + '/locations', { waitUntil: 'networkidle' });
  await p.fill('.checker__input', 'Balewadi');
  await p.click('.checker__btn');
  await p.waitForTimeout(300);
  ok(/Yes, we deliver/.test(await p.locator('.checker__result').textContent()), 'area checker matches Balewadi to Baner');
  await p.fill('.checker__input', 'Kothrud');
  await p.click('.checker__btn');
  await p.waitForTimeout(300);
  ok(/Not yet/.test(await p.locator('.checker__result').textContent()), 'area checker shows the fallback for Kothrud');
  await p.goto(base + '/contact', { waitUntil: 'networkidle' });
  await p.click('.form button[type=submit]');
  await p.waitForTimeout(300);
  ok((await p.locator('.field__error').count()) >= 3, 'contact form validates empty submit');
  await shot(p, 'contact-errors');
  await ctx.close();
}

await b.close();
console.log(fails.length ? `\n${fails.length} failed` : '\nall passed');
process.exit(fails.length ? 1 : 0);
