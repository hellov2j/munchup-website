import type { IncomingMessage, ServerResponse } from 'node:http';
import { deliveryAreas, menu, isAnalyticsEvent, sanitizeMeta } from '@munchup/content';
import { decorate, json, readJson, send, HttpError, type Req, type Res } from './lib/http.ts';
import { log } from './lib/logger.ts';
import { securityHeaders, applyCors } from './lib/security.ts';
import { createRateLimiter } from './services/rateLimit.ts';
import { createLeadStore } from './services/leads.ts';
import { createAnalytics } from './services/analytics.ts';
import { leadSchema, eventSchema } from './schemas/leads.ts';
import { createStatic } from './static.ts';
import { sitemapXml, robotsTxt } from './seo.ts';
import type { ServerConfig } from './config.ts';

type Handler = (req: Req, res: Res) => Promise<void> | void;

export function createApp(cfg: ServerConfig) {
  const sec = securityHeaders(cfg);
  const writeLimiter = createRateLimiter({ windowMs: 10 * 60_000, max: 5 });
  const eventLimiter = createRateLimiter({ windowMs: 60_000, max: 120 });
  const leads = createLeadStore(cfg.dataDir);
  const analytics = createAnalytics();
  const web = createStatic(cfg);
  const startedAt = Date.now();
  let shuttingDown = false;

  const api: Record<string, Handler> = {
    'GET /api/health': (req, res) => json(req, res, 200, { status: 'ok', uptime: Math.round((Date.now() - startedAt) / 1000) }),
    'GET /api/ready': (req, res) =>
      shuttingDown ? json(req, res, 503, { status: 'draining' }) : json(req, res, 200, { status: 'ready', web: web.exists() }),
    'GET /api/config/public': (req, res) =>
      json(req, res, 200, { ...cfg.publicConfig, analytics: { provider: cfg.analytics.provider || null } }, { 'cache-control': 'public, max-age=60' }),
    'GET /api/locations': (req, res) =>
      json(req, res, 200, { areas: deliveryAreas.map(({ aliases: _a, ...a }) => a) }, { 'cache-control': 'public, max-age=300' }),
    'GET /api/menu': (req, res) => json(req, res, 200, { items: menu }, { 'cache-control': 'public, max-age=300' }),

    'POST /api/leads': async (req, res) => {
      const rl = writeLimiter.check(`lead:${req.ip}`);
      if (!rl.ok) return json(req, res, 429, { ok: false, error: 'Too many requests. Try again in a bit.' }, { 'retry-after': String(rl.retryAfter) });
      const body = await readJson(req);
      const parsed = leadSchema.safeParse(body);
      if (!parsed.success) return json(req, res, 400, { ok: false, error: 'Please check the form and try again.' });
      if (Date.now() - parsed.data.renderedAt < 2000) return json(req, res, 200, { ok: true }); // silent drop for bots
      const { ref } = await leads.save(parsed.data);
      log.info('lead stored', { reqId: req.id, interest: parsed.data.interest, ref }); // no PII
      json(req, res, 201, { ok: true, ref });
    },

    'POST /api/events': async (req, res) => {
      const rl = eventLimiter.check(`ev:${req.ip}`);
      if (!rl.ok) return json(req, res, 429, { ok: false });
      const body = await readJson(req, 2048);
      const parsed = eventSchema.safeParse(body);
      if (!parsed.success || !isAnalyticsEvent(parsed.data.name)) return json(req, res, 400, { ok: false });
      const meta = sanitizeMeta(parsed.data.meta);
      if (!meta) return json(req, res, 400, { ok: false });
      analytics.record(parsed.data.name, meta);
      res.writeHead(204);
      res.end();
    },

    'GET /api/events/summary': (req, res) => {
      if (cfg.isProd) throw new HttpError(404, 'Not found');
      json(req, res, 200, analytics.snapshot());
    },
  };

  async function handle(rawReq: IncomingMessage, res: ServerResponse) {
    const req = decorate(rawReq);
    const started = process.hrtime.bigint();
    res.setHeader('x-request-id', req.id);
    res.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      if (req.path.startsWith('/api/') || res.statusCode >= 400) {
        log.info('request', { reqId: req.id, method: req.method, path: req.path, status: res.statusCode, ms: Math.round(ms) });
      }
    });

    try {
      if (req.path.startsWith('/api/')) {
        for (const [k, v] of Object.entries(sec)) res.setHeader(k, v);
        if (applyCors(req, res, cfg)) return;
        const method = req.method === 'HEAD' ? 'GET' : req.method;
        const h = api[`${method} ${req.path}`];
        if (!h) throw new HttpError(404, 'Not found');
        await h(req, res);
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');
      if (req.path === '/sitemap.xml') return send(req, res, 200, sitemapXml(cfg.siteUrl), 'application/xml; charset=utf-8', { ...sec, 'cache-control': 'public, max-age=3600' });
      if (req.path === '/robots.txt') return send(req, res, 200, robotsTxt(cfg.siteUrl), 'text/plain; charset=utf-8', { ...sec, 'cache-control': 'public, max-age=3600' });
      if (web.file(req, res, sec)) return;
      if (!web.exists()) throw new HttpError(503, 'Web build missing. Run pnpm build.');
      // Unknown asset-looking paths get a plain 404 instead of the app shell.
      if (/\.[a-z0-9]{2,5}$/i.test(req.path)) throw new HttpError(404, 'Not found');
      await web.page(req, res, sec);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status >= 500) log.error('unhandled', { reqId: req.id, path: req.path, err: err instanceof Error ? err.message : String(err) });
      if (!res.headersSent) json(req, res, status, { ok: false, error: err instanceof HttpError ? err.publicMessage : 'Something went wrong' });
      else res.end();
    }
  }

  return {
    handle,
    drain() {
      shuttingDown = true;
    },
  };
}
