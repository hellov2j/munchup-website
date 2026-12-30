import http from 'node:http';
import { loadConfig } from './config.ts';
import { createApp } from './app.ts';
import { log } from './lib/logger.ts';

const cfg = loadConfig();
const app = createApp(cfg);
const server = http.createServer((req, res) => void app.handle(req, res));
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

server.listen(cfg.port, cfg.host, () => {
  log.info('munchUP server listening', { port: cfg.port, env: cfg.nodeEnv, site: cfg.siteUrl, placeholders: cfg.publicConfig.placeholders });
});

let closing = false;
function shutdown(signal: string) {
  if (closing) return;
  closing = true;
  log.info('shutting down', { signal });
  app.drain();
  server.close(() => process.exit(0));
  server.closeIdleConnections?.();
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (e) => log.error('unhandledRejection', { err: String(e) }));
