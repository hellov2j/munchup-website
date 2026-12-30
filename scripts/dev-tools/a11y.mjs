// Keyboard + hover + contrast spot checks.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://127.0.0.1:4400';
const routes = (process.argv[3] ?? '/,/menu,/menu/paneer-tikka-loaded-fries,/locations,/contact').split(',');
const b = await chromium.launch();
for (const route of routes) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + route, { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const stops = [];
  for (let i = 0; i < 26; i++) {
    await p.keyboard.press('Tab');
    await p.waitForTimeout(60);
    stops.push(
      await p.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'body';
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const visible = r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.1;
        const ring = cs.outlineStyle !== 'none' && cs.outlineWidth !== '0px';
        return `${el.tagName.toLowerCase()}${ring ? '' : ' [NO RING]'}${visible ? '' : ' [INVISIBLE]'} ${(el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34)}`;
      }),
    );
  }
  // contrast of text nodes against nearest opaque background
  const contrast = await p.evaluate(() => {
    const lum = (c) => {
      const m = c.match(/[\d.]+/g);
      if (!m) return null;
      const [r, g, b] = m.slice(0, 3).map((v) => {
        const s = Number(v) / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const bgOf = (el) => {
      while (el) {
        const c = getComputedStyle(el).backgroundColor;
        const m = c.match(/[\d.]+/g);
        if (m && (m.length < 4 || Number(m[3]) > 0.9)) return c;
        el = el.parentElement;
      }
      return 'rgb(255,244,223)';
    };
    const bad = [];
    document.querySelectorAll('main p, main li, main a, main button, main span, main h2, main h3, main label, footer a, footer p').forEach((el) => {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || Number(cs.opacity) < 0.5 || el.closest('[aria-hidden="true"]')) return;
      const fg = lum(cs.color);
      const bg = lum(bgOf(el));
      if (fg == null || bg == null) return;
      const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      const size = parseFloat(cs.fontSize);
      const bold = Number(cs.fontWeight) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      if (ratio < (large ? 3 : 4.5)) bad.push(`${ratio.toFixed(2)} ${size}px ${cs.fontWeight} "${el.textContent.trim().slice(0, 40)}"`);
    });
    return [...new Set(bad)].slice(0, 20);
  });
  console.log(`\n== ${route}\nTAB: ${stops.join(' | ')}\nCONTRAST FAILS: ${contrast.length ? '\n  ' + contrast.join('\n  ') : 'none'}`);
  await p.close();
}
await b.close();
