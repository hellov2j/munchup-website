// Generates responsive AVIF + WebP derivatives from the master files in assets/source.
// Usage: node scripts/process-assets.mjs   (pnpm assets:process)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'apps/web/public/img');
fs.mkdirSync(out, { recursive: true });

const jobs = [
  // photos: [file, widths]
  ['photos/hero-sky.png', [480, 800, 1200, 1664]],
  ['photos/hero-wide.png', [960, 1600, 2560]],
  ['photos/poster.png', [480, 800, 1200]],
  ['photos/pune-social.png', [480, 800, 1200]],
  ['photos/pune-share.png', [480, 800, 1200]],
  ['photos/group-moods.png', [480, 800, 1200]],
  ['photos/portrait.png', [480, 800, 1200]],
  ['photos/airfry-closeup.png', [480, 960, 1440]],
  ['photos/menu-lineup.png', [960, 1600, 2304]],
  // transparent cutouts
  ['cutouts/bowl-hand.png', [480, 640, 800, 1200]],
  ['cutouts/bowl-loaded.png', [480, 800, 1200, 1567]],
  ['cutouts/bowl-container.png', [480, 800, 1200]],
  ['cutouts/bowl-mound.png', [480, 800, 1200]],
  ['cutouts/b-paneer.png', [320, 640, 762]],
  ['cutouts/b-chicken.png', [320, 640, 785]],
  ['cutouts/b-tofu.png', [320, 640, 751]],
];

const manifest = {};
const only = process.argv.slice(2);
const prev = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'apps/web/src/content/asset-manifest.json'), 'utf8')); } catch { return {}; } })();
for (const [rel, widths] of jobs) {
  if (only.length && !only.some((o) => rel.includes(o))) {
    const n = path.basename(rel, path.extname(rel));
    if (prev[n]) manifest[n] = prev[n];
    continue;
  }
  const src = path.join(root, 'assets/source', rel);
  const name = path.basename(rel, path.extname(rel));
  const img = sharp(src);
  const meta = await img.metadata();
  const alpha = rel.startsWith('cutouts/');
  manifest[name] = { width: meta.width, height: meta.height, widths: [], alpha };
  for (const w of widths) {
    const ww = Math.min(w, meta.width);
    const base = path.join(out, `${name}-${ww}`);
    const pipe = sharp(src).resize({ width: ww });
    if (!alpha) pipe.flatten({ background: '#fff4df' });
    await pipe.clone().avif({ quality: alpha ? 48 : 50, effort: 6 }).toFile(base + '.avif');
    await pipe.clone().webp({ quality: alpha ? 80 : 76, alphaQuality: 90, effort: 5 }).toFile(base + '.webp');
    manifest[name].widths.push(ww);
  }
  console.log('done', name);
}
// social share image 1200x630
await sharp(path.join(root, 'assets/source/photos/hero-wide.png')).resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 82 }).toFile(path.join(root, 'apps/web/public/og-image.jpg'));
fs.writeFileSync(path.join(root, 'apps/web/src/content/asset-manifest.json'), JSON.stringify(manifest, null, 2));
console.log('manifest written');
