import { menu, findMenuItem } from './menu.ts';
import type { RouteMeta } from './types.ts';

export const SITE_NAME = 'munchUP';

export const staticRoutes: RouteMeta[] = [
  {
    path: '/',
    title: 'munchUP — Air-Fried Loaded Fries in Pune',
    description:
      'Loaded fries bowls made for your cravings. Air-fried fries with chicken, paneer and tofu, delivered across selected Pune areas.',
  },
  {
    path: '/menu',
    title: 'Menu — munchUP Loaded Fries Bowls',
    description: 'The full munchUP line-up: chicken, paneer, tofu and classic cheese loaded fries bowls, all air-fried. Filter veg and non-veg.',
  },
  {
    path: '/how-it-works',
    title: 'How munchUP Works — Air-Fried, Loaded, Sealed',
    description: 'Four steps from air-fryer to your door: air-fry the base, pick your protein, add sauce and crunch, seal it and send it hot.',
  },
  {
    path: '/about',
    title: 'About munchUP — Pune’s Air-Fried Loaded Fries Bowl',
    description: 'Why a Pune kitchen decided fries deserved better: air-fried bases, loud toppings and a menu you can order in two taps.',
  },
  {
    path: '/locations',
    title: 'munchUP Pune Delivery Areas — FC Road, Viman Nagar, Baner',
    description: 'Check whether munchUP delivers to you. Launching in FC Road, Viman Nagar and Baner, Pune, on Swiggy and Zomato.',
  },
  {
    path: '/contact',
    title: 'Contact munchUP — WhatsApp, Instagram, Collabs',
    description: 'Order on WhatsApp, tag us on Instagram, or tell us about a catering order or collab.',
  },
  { path: '/terms', title: 'Terms — munchUP', description: 'Terms of use for the munchUP website and ordering disclaimer.' },
  { path: '/privacy', title: 'Privacy — munchUP', description: 'How the munchUP website handles analytics and the details you send us.' },
];

export const NOT_FOUND_META: RouteMeta = {
  path: '/404',
  title: 'Bowl not found — munchUP',
  description: 'This page went missing. The fries did not.',
  noindex: true,
};

export type RouteMatch =
  | { name: 'home' | 'menu' | 'how' | 'about' | 'locations' | 'contact' | 'terms' | 'privacy'; params: Record<string, never> }
  | { name: 'item'; params: { slug: string } }
  | { name: 'notFound'; params: Record<string, never> };

const exact: Record<string, Exclude<RouteMatch['name'], 'item' | 'notFound'>> = {
  '/': 'home',
  '/menu': 'menu',
  '/how-it-works': 'how',
  '/about': 'about',
  '/locations': 'locations',
  '/contact': 'contact',
  '/terms': 'terms',
  '/privacy': 'privacy',
};

export function normalizePath(pathname: string): string {
  const p = pathname.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

export function matchRoute(pathname: string): RouteMatch {
  const p = normalizePath(pathname);
  const name = exact[p];
  if (name) return { name, params: {} };
  const m = /^\/menu\/([a-z0-9-]+)$/.exec(p);
  if (m && m[1] && findMenuItem(m[1])) return { name: 'item', params: { slug: m[1] } };
  return { name: 'notFound', params: {} };
}

export function metaFor(pathname: string): RouteMeta {
  const match = matchRoute(pathname);
  if (match.name === 'notFound') return NOT_FOUND_META;
  if (match.name === 'item') {
    const item = findMenuItem(match.params.slug)!;
    return {
      path: `/menu/${item.slug}`,
      title: `${item.name} — munchUP`,
      description: `${item.description} Order on Swiggy or Zomato in Pune.`,
    };
  }
  return staticRoutes.find((r) => r.path === normalizePath(pathname))!;
}

export function sitemapPaths(): string[] {
  return [...staticRoutes.map((r) => r.path), ...menu.map((i) => `/menu/${i.slug}`)];
}
