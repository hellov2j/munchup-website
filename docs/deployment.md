# Deployment

1. `pnpm install && pnpm build (commit the generated pnpm-lock.yaml, then use --frozen-lockfile in CI)` produces `apps/web/dist` (static assets with hashed names), `apps/web/dist-server` (SSR bundle) and `apps/api/dist/server.mjs`.
2. Run `NODE_ENV=production PORT=4000 PUBLIC_SITE_URL=https://<domain> node apps/api/dist/server.mjs` under a process manager (systemd, PM2, the platform's runner).
3. Put HTTPS in front (CDN, Caddy or Nginx) and redirect HTTP to HTTPS. The app sends HSTS in production.
4. Health checks: `GET /api/health` (liveness), `GET /api/ready` (returns 503 while draining on SIGTERM).
5. Caching: `/assets/*`, `/img/*`, `/fonts/*` are `immutable` for a year; HTML is revalidated on every request; `/api/config/public` caches 60s.
6. Rollback: keep the previous build directories and switch back; there is no database migration.
7. Logs are JSON lines on stdout with request IDs and no PII. Leads are stored in `apps/api/data/leads.ndjson` (mode 600) until a CRM is wired in; back that file up or point `DATA_DIR` at a persistent volume.
