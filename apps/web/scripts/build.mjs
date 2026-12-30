// Production build for the React app with esbuild: code-split ESM, hashed filenames,
// one CSS bundle, public/ copied, index.html assembled with preloads.
// Usage: node scripts/build.mjs [--watch]
import { context, build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const watch = process.argv.includes('--watch');

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function writeHtml(metafile) {
  const outputs = Object.entries(metafile.outputs);
  const entry = outputs.find(([, o]) => o.entryPoint && o.entryPoint.endsWith('src/main.tsx'));
  if (!entry) throw new Error('main entry not found');
  const [jsFile, info] = entry;
  const rel = (f) => '/' + path.relative(dist, path.join(root, f)).split(path.sep).join('/');
  const css = info.cssBundle ? rel(info.cssBundle) : null;
  const staticImports = (info.imports || []).filter((i) => i.kind === 'import-statement').map((i) => rel(i.path));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/content/asset-manifest.json'), 'utf8'));
  const heroW = manifest['bowl-hand'].widths;
  const heroSet = heroW.map((w) => `/img/bowl-hand-${w}.avif ${w}w`).join(', ');
  const preloads = [
    `<link rel="preload" href="/fonts/barlow-condensed-Black.woff2" as="font" type="font/woff2" crossorigin />`,
    `<link rel="preload" href="/fonts/dm-sans-var.woff2" as="font" type="font/woff2" crossorigin />`,
    `<link rel="preload" href="/fonts/barlow-condensed-ExtraBold.woff2" as="font" type="font/woff2" crossorigin />`,
    `<!--home-preload:start--><link rel="preload" as="image" type="image/avif" imagesrcset="${heroSet}" imagesizes="(min-width: 1024px) 40vw, 86vw" fetchpriority="high" /><!--home-preload:end-->`,
    ...staticImports.map((h) => `<link rel="modulepreload" href="${h}" />`),
  ].join('\n    ');
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  html = html
    .replace('<!--preloads-->', preloads)
    .replace('<!--styles-->', css ? `<link rel="stylesheet" href="${css}" />` : '')
    .replace('<!--scripts-->', `<script type="module" src="${rel(jsFile)}"></script>`);
  fs.writeFileSync(path.join(dist, 'index.html'), html);
}

const options = {
  absWorkingDir: root,
  entryPoints: [path.join(root, 'src/main.tsx')],
  bundle: true,
  splitting: true,
  format: 'esm',
  outdir: path.join(dist, 'assets'),
  entryNames: '[name]-[hash]',
  chunkNames: 'chunk-[hash]',
  assetNames: '[name]-[hash]',
  metafile: true,
  minify: !watch,
  sourcemap: watch ? 'inline' : 'linked',
  target: ['es2020', 'safari15', 'chrome100', 'firefox100'],
  jsx: 'automatic',
  loader: { '.svg': 'text', '.woff2': 'file' },
  external: ['/fonts/*', '/img/*'],
  define: { 'process.env.NODE_ENV': JSON.stringify(watch ? 'development' : 'production') },
  legalComments: 'none',
  logLevel: 'warning',
  logOverride: { 'package.json': 'silent' },
  // Lets symlinked/hoisted workspace packages resolve React from the repo root.
  nodePaths: [path.resolve(root, '../../node_modules')],
  plugins: [
    {
      name: 'html',
      setup(b) {
        b.onEnd((r) => {
          if (r.errors.length || !r.metafile) return;
          writeHtml(r.metafile);
        });
      },
    },
  ],
};

fs.rmSync(dist, { recursive: true, force: true });
copyDir(path.join(root, 'public'), dist);

// Server-render bundle used by the Node server (apps/api) to send real HTML for every route.
const ssrOptions = {
  absWorkingDir: root,
  entryPoints: [path.join(root, 'src/entry-server.tsx')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  outfile: path.join(root, 'dist-server/entry-server.mjs'),
  jsx: 'automatic',
  loader: { '.css': 'empty', '.svg': 'text' },
  define: { 'process.env.NODE_ENV': JSON.stringify(watch ? 'development' : 'production') },
  nodePaths: [path.resolve(root, '../../node_modules')],
  logLevel: 'warning',
  logOverride: { 'package.json': 'silent' },
  legalComments: 'none',
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
};

if (watch) {
  const sctx = await context(ssrOptions);
  await sctx.watch();
  const ctx = await context(options);
  await ctx.watch();
  console.log('[web] watching for changes');
} else {
  await build(ssrOptions);
  const r = await build(options);
  const js = Object.entries(r.metafile.outputs).filter(([f]) => f.endsWith('.js'));
  const total = js.reduce((s, [, o]) => s + o.bytes, 0);
  console.log(`[web] built ${js.length} js files, ${(total / 1024).toFixed(0)} KB raw`);
}
