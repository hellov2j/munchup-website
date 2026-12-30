import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolvePublicConfig } from '@munchup/content';

const here = path.dirname(fileURLToPath(import.meta.url));

export type ServerConfig = ReturnType<typeof loadConfig>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const port = Number(env.PORT ?? 4000);
  const siteUrl = (env.PUBLIC_SITE_URL ?? `http://localhost:${port}`).replace(/\/$/, '');
  const allowedOrigins = (env.ALLOWED_ORIGINS ?? siteUrl)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  // dist/server.mjs lives in apps/api/dist; src/config.ts in apps/api/src. Both resolve to apps/web/dist.
  const webDist = env.WEB_DIST ?? path.resolve(here, '../../web/dist');
  const dataDir = env.DATA_DIR ?? path.resolve(here, '../data');
  const ssrEntry = env.SSR_ENTRY ?? path.resolve(here, '../../web/dist-server/entry-server.mjs');
  return {
    nodeEnv,
    isProd: nodeEnv === 'production',
    port: Number.isFinite(port) ? port : 4000,
    host: env.HOST ?? '0.0.0.0',
    siteUrl,
    allowedOrigins,
    webDist,
    ssrEntry,
    dataDir,
    publicConfig: resolvePublicConfig(env),
    analytics: { provider: env.PUBLIC_ANALYTICS_PROVIDER ?? '', id: env.PUBLIC_ANALYTICS_ID ?? '' },
  };
}
