import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { log } from './lib/logger.ts';
import { matchRoute, findMenuItem } from '@munchup/content';
import manifest from '../../web/src/content/asset-manifest.json';

/** The LCP image for each route, preloaded so it does not wait behind the JS. Sizes mirror the <Picture> on that page. */
function lcpPreload(pathname: string): string {
  const m = matchRoute(pathname);
  const pick: Record<string, [string, string] | undefined> = {
    menu: ['menu-lineup', '(min-width: 1024px) 40vw, 92vw'],
    how: ['hero-wide', '(min-width: 1024px) 40vw, 90vw'],
    about: ['hero-sky', '(min-width: 1024px) 30vw, 80vw'],
    contact: ['pune-social', '(min-width: 1024px) 30vw, 80vw'],
  };
  let entry = pick[m.name];
  if (m.name === 'item') {
    const item = findMenuItem(m.params.slug);
    if (item) entry = [item.image, '(min-width: 1024px) 44vw, 88vw'];
  }
  if (!entry) return '';
  const a = (manifest as Record<string, { widths: number[] }>)[entry[0]];
  if (!a) return '';
  const set = a.widths.map((w) => `/img/${entry![0]}-${w}.avif ${w}w`).join(', ');
  return `<link rel="preload" as="image" type="image/avif" imagesrcset="${set}" imagesizes="${entry[1]}" fetchpriority="high" />`;
}
import path from 'node:path';
import type { Req, Res } from './lib/http.ts';
import { send } from './lib/http.ts';
import { headFor } from './seo.ts';
import type { ServerConfig } from './config.ts';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.map': 'application/json',
};

const HEAD_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;

export function createStatic(cfg: ServerConfig) {
  const root = cfg.webDist;
  let template: string | null = null;
  const cache = new Map<string, Buffer>();
  type Ssr = { render: (pathname: string, search: string, config: unknown) => Promise<string> };
  let ssr: Promise<Ssr | null> | null = null;
  const loadSsr = () =>
    (ssr ??= fs.existsSync(cfg.ssrEntry)
      ? (import(pathToFileURL(cfg.ssrEntry).href + (cfg.isProd ? '' : `?t=${Date.now()}`)) as Promise<Ssr>).catch((e) => {
          log.error('ssr bundle failed to load', { err: String(e) });
          return null;
        })
      : Promise.resolve(null));

  const readTemplate = () => {
    if (template && cfg.isProd) return template;
    template = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    return template;
  };

  return {
    exists: () => fs.existsSync(path.join(root, 'index.html')),

    /** Serves a file from the web build, or returns false when there is none. */
    file(req: Req, res: Res, headers: Record<string, string>): boolean {
      const rel = path.normalize(req.path).replace(/^(\.\.[/\\])+/, '');
      if (rel === '/' || rel.endsWith('.html')) return false;
      const abs = path.join(root, rel);
      if (!abs.startsWith(root)) return false;
      let stat: fs.Stats;
      try {
        stat = fs.statSync(abs);
      } catch {
        return false;
      }
      if (!stat.isFile()) return false;
      const ext = path.extname(abs).toLowerCase();
      const hashed = /[.-][A-Z0-9]{8,}\.(js|css)$/i.test(abs) || rel.startsWith('/img/') || rel.startsWith('/fonts/');
      const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
      if (req.headers['if-none-match'] === etag) {
        res.writeHead(304, { etag });
        res.end();
        return true;
      }
      let buf = cfg.isProd ? cache.get(abs) : undefined;
      if (!buf) {
        buf = fs.readFileSync(abs);
        if (cfg.isProd && buf.length < 512 * 1024) cache.set(abs, buf);
      }
      send(req, res, 200, buf, TYPES[ext] ?? 'application/octet-stream', {
        ...headers,
        etag,
        'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
      });
      return true;
    },

    /** SPA shell with per-route title, description, canonical, OG and JSON-LD injected. 404s keep a 404 status. */
    async page(req: Req, res: Res, headers: Record<string, string>) {
      const { html, status } = headFor(req.path, cfg.siteUrl);
      const config = `<script type="application/json" id="public-config">${JSON.stringify(cfg.publicConfig).replace(/</g, '\\u003c')}</script>`;
      let out = readTemplate().replace(HEAD_BLOCK, `<!--seo:start-->\n    ${html}\n    ${config}\n    <!--seo:end-->`);
      // Server-render the route so the first paint is real content (and crawlers get it too).
      const mod = await loadSsr();
      if (mod) {
        try {
          const appHtml = await mod.render(req.path, req.query.toString() ? `?${req.query.toString()}` : '', cfg.publicConfig);
          out = out.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
        } catch (e) {
          log.error('ssr render failed, sending shell', { reqId: req.id, path: req.path, err: e instanceof Error ? e.message : String(e) });
        }
      }
      if (!cfg.isProd) ssr = null;
      // The hero image preload only helps the home page.
      if (req.path !== '/') out = out.replace(/<!--home-preload:start-->[\s\S]*?<!--home-preload:end-->/, lcpPreload(req.path));
      send(req, res, status, out, 'text/html; charset=utf-8', { ...headers, 'cache-control': 'public, max-age=0, must-revalidate' });
    },
  };
}
