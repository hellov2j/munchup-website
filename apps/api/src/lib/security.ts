import type { Req, Res } from './http.ts';
import type { ServerConfig } from '../config.ts';

/** Helmet-equivalent headers, tuned for this site (self-hosted fonts and images, no third-party scripts). */
export function securityHeaders(cfg: ServerConfig): Record<string, string> {
  const csp = [
    "default-src 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');
  const h: Record<string, string> = {
    'content-security-policy': csp,
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
    'cross-origin-opener-policy': 'same-origin',
    'cross-origin-resource-policy': 'same-origin',
    'x-dns-prefetch-control': 'off',
  };
  if (cfg.isProd) h['strict-transport-security'] = 'max-age=31536000; includeSubDomains';
  return h;
}

/** CORS for /api: only the configured site origins. */
export function applyCors(req: Req, res: Res, cfg: ServerConfig): boolean {
  const origin = req.headers.origin;
  if (origin && cfg.allowedOrigins.includes(origin)) {
    res.setHeader('access-control-allow-origin', origin);
    res.setHeader('vary', 'origin');
    res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type,x-request-id');
    res.setHeader('access-control-max-age', '600');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(origin && cfg.allowedOrigins.includes(origin) ? 204 : 403);
    res.end();
    return true;
  }
  return false;
}
