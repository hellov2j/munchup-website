import { test } from 'node:test';
import assert from 'node:assert/strict';
import { menu, filterMenu, matchRoute, metaFor, buildOrderUrl, isAnalyticsEvent, sanitizeMeta, matchArea, resolvePublicConfig, sitemapPaths } from '../src/index.ts';

test('veg filter never includes non-veg-only items', () => {
  const veg = filterMenu(menu, 'veg');
  assert.ok(veg.length > 0);
  assert.ok(veg.every((i) => i.category !== 'nonveg'));
});

test('non-veg filter never includes veg-only items', () => {
  const nv = filterMenu(menu, 'nonveg');
  assert.ok(nv.every((i) => i.category === 'nonveg' || i.category === 'mixed'));
});

test('spicy filter uses spice level 2+', () => {
  assert.ok(filterMenu(menu, 'spicy').every((i) => i.spiceLevel >= 2));
});

test('routes match, item slugs validate, unknown is notFound', () => {
  assert.equal(matchRoute('/').name, 'home');
  assert.equal(matchRoute('/menu/').name, 'menu');
  assert.equal(matchRoute('/menu/paneer-tikka-loaded-fries').name, 'item');
  assert.equal(matchRoute('/menu/nope').name, 'notFound');
  assert.equal(matchRoute('/wat').name, 'notFound');
  assert.equal(metaFor('/wat').noindex, true);
});

test('every route has a unique title and description', () => {
  const metas = sitemapPaths().map(metaFor);
  assert.equal(new Set(metas.map((m) => m.title)).size, metas.length);
  assert.equal(new Set(metas.map((m) => m.description)).size, metas.length);
});

test('order url adds utm and keeps existing params', () => {
  const u = new URL(buildOrderUrl('https://www.swiggy.com/r/x?ref=1', 'swiggy', { content: 'hero' }));
  assert.equal(u.searchParams.get('ref'), '1');
  assert.equal(u.searchParams.get('utm_source'), 'website');
  assert.equal(u.searchParams.get('utm_content'), 'hero');
});

test('whatsapp url carries the prefilled message, no utm', () => {
  const u = new URL(buildOrderUrl('https://wa.me/919999999999', 'whatsapp'));
  assert.match(u.searchParams.get('text') ?? '', /loaded fries bowl/);
  assert.equal(u.searchParams.get('utm_source'), null);
});

test('analytics allowlist and meta sanitiser reject PII-ish payloads', () => {
  assert.ok(isAnalyticsEvent('click_order_swiggy'));
  assert.ok(!isAnalyticsEvent('user_phone'));
  assert.deepEqual(sanitizeMeta({ placement: 'hero' }), { placement: 'hero' });
  assert.equal(sanitizeMeta({ phone: '9999999999' }), null);
  assert.equal(sanitizeMeta({ placement: 'someone@example.com' }), null);
});

test('area matcher is forgiving', () => {
  const m = matchArea('  Balewadi ');
  assert.equal(m.kind, 'match');
  assert.equal(matchArea('Kothrud').kind, 'none');
  assert.equal(matchArea('').kind, 'empty');
});

test('public config falls back and flags placeholders', () => {
  const c = resolvePublicConfig({});
  assert.equal(c.placeholders, true);
  assert.match(c.orderLinks.swiggy, /^https:\/\//);
  const d = resolvePublicConfig({ PUBLIC_SWIGGY_URL: 'https://s', PUBLIC_ZOMATO_URL: 'https://z', PUBLIC_WHATSAPP_URL: 'https://wa.me/1' });
  assert.equal(d.placeholders, false);
});
