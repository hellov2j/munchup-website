# munchUP website

Air-fried loaded fries bowls, Pune. A React + Node.js (TypeScript) monorepo: a server-rendered React app with GSAP and Framer Motion, and a small dependency-light Node API that serves it.

## Quick start

```bash
pnpm install            # Node 22+, pnpm 10
cp .env.example .env    # fill in the real Swiggy / Zomato / WhatsApp / Instagram links
pnpm dev                # http://localhost:5173 (rebuilds on change; refresh the tab)
pnpm build && pnpm start   # production build, served on PORT (default 4000)
```

Other scripts:

| Command | What it does |
|---|---|
| `pnpm test` | Unit tests: menu filters, route matching and metadata, order URL + UTM builder, analytics allowlist, area matcher, API endpoints, validation, 404 status, sitemap, security headers |
| `pnpm typecheck` | Strict TypeScript for web and API |
| `pnpm assets:process` | Regenerates AVIF + WebP derivatives (320–2560 px) and `asset-manifest.json` from `assets/source` |
| `node scripts/qa-shots.mjs http://127.0.0.1:4000 .shots` | Visual QA: scrolls every route on desktop, phone and reduced motion, saves frames and a report (console errors, overflow, tap targets, LCP, CLS) |
| `pnpm test:e2e` | Playwright smoke test against a running server (`node scripts/smoke.mjs http://127.0.0.1:4000`): every route and status, UTM links, order sheet, curtain navigation, filters, drawer, assembly, area checker, form validation |

## Structure

```
apps/web        React app (esbuild build: code-split ESM + a server-render bundle)
  src/app             App shell, router (History API, curtain transitions), providers
  src/components      hero, story (pinned scroll story), menu, how-it-works (assembly), navigation, sections, decorative
  src/pages           Home, Menu, MenuItem, HowItWorks, About, Locations, Contact, Legal, NotFound
  src/styles          tokens.css (palette, type, spacing), globals, components, sections, pages
  src/entry-server.tsx  renderToString entry used by the API
  public              fonts (self-hosted, subset woff2), img (generated), favicon, manifest, manus-routes.json
apps/api        Node.js server: SSR, static files, /api/*, sitemap, robots
packages/content  Typed launch content shared by web and API: menu, delivery areas, routes + SEO meta, links, analytics allowlist
assets/source   Master photos and the transparent bowl cut-outs
scripts         dev runner, asset pipeline, QA screenshots
DESIGN.md       Concept, art direction, motion language and composition plan
TODO.md         Everything that must be confirmed or replaced before launch
```

## How the pieces fit

- **Rendering.** The Node server renders every route with React (`apps/web/dist-server/entry-server.mjs`), injects per-route title, description, canonical, Open Graph, Twitter and JSON-LD, and the browser hydrates. Unknown paths return a real `404` with the designed page. If the SSR bundle is missing the server falls back to the SPA shell.
- **Motion.** GSAP + ScrollTrigger drive the scroll story (a CSS `position: sticky` stage scrubbed by one timeline, so there is no pin jitter or layout shift) and scroll parallax. Lenis smooth scroll runs on GSAP's ticker. Framer Motion handles the four-step bowl assembly, drawer, order sheet and filter transitions. First-paint intros are CSS so server-rendered text is never hidden by JS. `prefers-reduced-motion` turns off Lenis, the pin, scrub, idle loops and autoplay; all content stays visible.
- **Ordering.** No custom checkout. Buttons go to Swiggy, Zomato or WhatsApp with UTM tags; the header "Order now" opens a sheet that shows delivery areas before anyone leaves.
- **API.** `GET /api/health`, `/api/ready`, `/api/config/public`, `/api/locations`, `/api/menu`; `POST /api/leads` (Zod-validated, consent required, honeypot + timing check, rate limited, no PII in logs, NDJSON storage in `apps/api/data/` until a CRM is chosen); `POST /api/events` (strict event allowlist, slug-only metadata). Helmet-equivalent security headers, CORS allowlist, brotli/gzip, request IDs, structured JSON logs, immutable caching for hashed assets, graceful shutdown on SIGTERM.

## Why esbuild and plain `node:http` instead of Vite and Fastify

The spec recommends Vite and Fastify. This build was produced in a sandbox without npm registry access, so the toolchain had to be what could be verified end to end there: esbuild for bundling (it is what Vite uses under the hood for dev) and the built-in `node:http` server with a small router. Both are production-grade, and every feature in the spec (SSR, compression, security headers, rate limiting, schema validation) is implemented and tested. Moving to Vite or Fastify later is a contained change: the React code, content package and route handlers do not depend on either.

## Deploy

Any Node 22 host (Render, Railway, Fly.io, a VPS behind Nginx/Caddy):

```bash
pnpm install
pnpm build
NODE_ENV=production PORT=4000 PUBLIC_SITE_URL=https://munchup.in node apps/api/dist/server.mjs
```

Put a CDN or reverse proxy in front for HTTPS and HTTP→HTTPS redirects. `/api/health` and `/api/ready` are the health checks. Roll back by redeploying the previous build artifact (`apps/web/dist`, `apps/web/dist-server`, `apps/api/dist`).
