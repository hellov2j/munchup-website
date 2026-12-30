# QA helpers (run against a production build, e.g. `pnpm build && pnpm start`)

- `perf.mjs <url> [v]`: throttled phone vitals (4x CPU, slow 4G): LCP, FCP, CLS, bytes; `v` prints the waterfall.
- `audit.mjs <base>`: SEO/metadata audit of the server HTML for every sitemap URL plus the 404.
- `a11y.mjs <base>`: keyboard tab order and a text-contrast spot check.
- `cls.mjs <url> [w] [h]`: lists layout shifts with their source elements.
- `asm.mjs <url> <outPrefix> [w] [h]`: frames of the build-your-bowl sequence over time.
- `record.mjs <url> <dir> <w> <h> [mobile]`: records a scroll-through video.
- `sheet.py <dir> [cols] [width]`: contact sheets from screenshot frames.
- `restart.sh`: rebuild and restart a local production server on :4400.
