import { metaFor, sitemapPaths, matchRoute, findMenuItem, deliveryAreas, menu, SITE_NAME, type RouteMeta } from '@munchup/content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function jsonLd(pathname: string, siteUrl: string): object[] {
  const match = matchRoute(pathname);
  const org = {
    '@context': 'https://schema.org',
    '@type': 'FoodEstablishment',
    '@id': `${siteUrl}/#kitchen`,
    name: SITE_NAME,
    slogan: 'made for your cravings',
    description: 'Delivery-first kitchen in Pune serving air-fried loaded fries bowls with chicken, paneer and tofu.',
    servesCuisine: ['Loaded fries', 'Street food', 'Fast food'],
    url: siteUrl,
    image: `${siteUrl}/og-image.jpg`,
    areaServed: deliveryAreas.map((a) => ({ '@type': 'Place', name: `${a.name}, Pune` })),
    address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressRegion: 'MH', addressCountry: 'IN' },
    hasMenu: `${siteUrl}/menu`,
  };
  if (match.name === 'home') return [org, { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: siteUrl }];
  if (match.name === 'menu') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Menu',
        name: 'munchUP loaded fries bowls',
        url: `${siteUrl}/menu`,
        hasMenuSection: {
          '@type': 'MenuSection',
          name: 'Loaded fries bowls',
          hasMenuItem: menu.map((i) => ({ '@type': 'MenuItem', name: i.name, description: i.description, url: `${siteUrl}/menu/${i.slug}` })),
        },
      },
    ];
  }
  if (match.name === 'item') {
    const i = findMenuItem(match.params.slug)!;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'MenuItem',
        name: i.name,
        description: i.longDescription,
        url: `${siteUrl}/menu/${i.slug}`,
        suitableForDiet: i.category === 'veg' ? 'https://schema.org/VegetarianDiet' : undefined,
      },
    ];
  }
  if (match.name === 'locations') return [org];
  return [];
}

export function headFor(pathname: string, siteUrl: string): { html: string; meta: RouteMeta; status: number } {
  const meta = metaFor(pathname);
  const status = meta.path === '/404' ? 404 : 200;
  const canonical = `${siteUrl}${meta.path === '/' ? '/' : meta.path}`;
  const image = `${siteUrl}/og-image.jpg`;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...jsonLd(pathname, siteUrl).map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`),
  ];
  return { html: tags.join('\n    '), meta, status };
}

export function sitemapXml(siteUrl: string): string {
  const urls = sitemapPaths()
    .map((p) => `  <url><loc>${siteUrl}${p === '/' ? '/' : p}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : p.startsWith('/menu') ? '0.8' : '0.6'}</priority></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}
