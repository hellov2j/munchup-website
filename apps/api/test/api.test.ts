import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig } from '../src/config.ts';
import { createApp } from '../src/app.ts';

let server: http.Server;
let base = '';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'munchup-'));

before(async () => {
  fs.mkdirSync(path.join(tmp, 'web'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'web/index.html'), '<html><head><!--seo:start--><title>x</title><!--seo:end--></head><body></body></html>');
  const cfg = loadConfig({ NODE_ENV: 'test', PORT: '0', WEB_DIST: path.join(tmp, 'web'), DATA_DIR: path.join(tmp, 'data'), PUBLIC_SITE_URL: 'https://munchup.test' });
  const app = createApp(cfg);
  server = http.createServer((q, s) => void app.handle(q, s));
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
after(() => server.close());

test('health and ready', async () => {
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
  const r = await (await fetch(`${base}/api/ready`)).json();
  assert.equal(r.status, 'ready');
});

test('public config exposes only public links', async () => {
  const c = await (await fetch(`${base}/api/config/public`)).json();
  assert.ok(c.orderLinks.swiggy);
  assert.equal(JSON.stringify(c).includes('TOKEN'), false);
});

test('events: allowlisted ok, unknown and PII rejected', async () => {
  const post = (b: unknown) => fetch(`${base}/api/events`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
  assert.equal((await post({ name: 'click_order_swiggy', meta: { placement: 'hero' } })).status, 204);
  assert.equal((await post({ name: 'hack' })).status, 400);
  assert.equal((await post({ name: 'click_whatsapp', meta: { phone: '9999999999' } })).status, 400);
  assert.equal((await post({ name: 'click_whatsapp', extra: 1 })).status, 400);
});

test('leads: validation, honeypot, consent', async () => {
  const post = (b: unknown) => fetch(`${base}/api/leads`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
  const good = { name: 'Asha', phone: '+91 98765 43210', email: null, interest: 'catering', consent: true, renderedAt: Date.now() - 5000 };
  assert.equal((await post({ ...good, consent: false })).status, 400);
  assert.equal((await post({ ...good, company: 'spam' })).status, 400);
  const ok = await post(good);
  assert.equal(ok.status, 201);
  const err = await (await post({ ...good, phone: 'abc' })).json();
  assert.equal(err.error, 'Please check the form and try again.');
});

test('pages get route meta and 404 status for unknown routes', async () => {
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Air-Fried Loaded Fries in Pune/);
  const item = await (await fetch(`${base}/menu/paneer-tikka-loaded-fries`)).text();
  assert.match(item, /Paneer Tikka Loaded Fries — munchUP/);
  assert.match(item, /"@type":"MenuItem"/);
  const nf = await fetch(`${base}/nope`);
  assert.equal(nf.status, 404);
  assert.match(await nf.text(), /noindex/);
  assert.equal((await fetch(`${base}/missing.js`)).status, 404);
});

test('sitemap and robots', async () => {
  const sm = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.match(sm, /https:\/\/munchup.test\/menu\/spicy-tofu-loaded-fries/);
  assert.match(await (await fetch(`${base}/robots.txt`)).text(), /Sitemap: https:\/\/munchup.test\/sitemap.xml/);
});

test('security headers on api', async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.match(r.headers.get('content-security-policy') ?? '', /default-src 'self'/);
});
