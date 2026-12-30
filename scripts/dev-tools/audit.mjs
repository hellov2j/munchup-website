// SEO / metadata / weight audit from raw server HTML (what crawlers get).
const base = process.argv[2] ?? 'http://127.0.0.1:4400';
const sm = await (await fetch(base + '/sitemap.xml')).text();
const paths = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
let fails = 0;
const seen = { title: new Map(), desc: new Map() };
const line = (lvl, msg) => {
  if (lvl === 'FAIL') fails++;
  console.log(`${lvl.padEnd(4)} ${msg}`);
};
for (const p of [...paths, '/does-not-exist']) {
  const r = await fetch(base + p);
  const html = await r.text();
  const get = (re) => html.match(re)?.[1];
  const title = get(/<title>([^<]*)<\/title>/);
  const desc = get(/<meta name="description" content="([^"]*)"/);
  const canon = get(/<link rel="canonical" href="([^"]*)"/);
  const og = get(/<meta property="og:image" content="([^"]*)"/);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const ld = (html.match(/application\/ld\+json/g) ?? []).length;
  const lang = /<html lang="/.test(html);
  const ssr = /<div id="root"><header/.test(html);
  const problems = [];
  if (!title) problems.push('no title');
  if (!desc) problems.push('no description');
  if (p !== '/does-not-exist' && !canon) problems.push('no canonical');
  if (!og) problems.push('no og:image');
  if (h1 !== 1 + (html.includes('<noscript>') ? 1 : 0)) problems.push(`h1 count ${h1}`);
  if (!lang) problems.push('no lang');
  if (!ssr) problems.push('not server-rendered');
  if (title) seen.title.set(title, [...(seen.title.get(title) ?? []), p]);
  if (desc) seen.desc.set(desc, [...(seen.desc.get(desc) ?? []), p]);
  const dash = (html.replace(/<title>[^<]*<\/title>|<meta[^>]*>|<script[\s\S]*?<\/script>/g, '').match(/[—–]/g) ?? []).length;
  if (dash) problems.push(`${dash} em/en dashes in visible HTML`);
  line(problems.length ? 'FAIL' : 'PASS', `${p} [${r.status}] ${problems.join(', ') || `title ok, desc ok, ld+json x${ld}, ${(html.length / 1024).toFixed(0)}KB html`}`);
}
for (const [k, v] of [...seen.title, ...seen.desc]) if (v.length > 1) line('WARN', `duplicate "${k.slice(0, 50)}" on ${v.join(', ')}`);
const robots = await (await fetch(base + '/robots.txt')).text();
line(/Sitemap:/.test(robots) ? 'PASS' : 'FAIL', 'robots.txt references sitemap');
line(paths.length >= 13 ? 'PASS' : 'FAIL', `sitemap has ${paths.length} urls`);
console.log(fails ? `\n${fails} FAIL` : '\n0 FAIL');
