import type { DeliveryArea } from './types.ts';

export const deliveryAreas: DeliveryArea[] = [
  {
    slug: 'fc-road',
    name: 'FC Road',
    crowd: 'Lecture got out, the gang is hungry, and someone has to order. That someone is you.',
    aliases: ['fc road', 'fergusson college road', 'fergusson', 'deccan', 'shivajinagar', 'model colony'],
    mapsQuery: 'FC Road, Pune',
    status: 'live',
    placeholder: true,
  },
  {
    slug: 'viman-nagar',
    name: 'Viman Nagar',
    crowd: 'Late shift, later cravings. The bowl gets there before your stand-up ends.',
    aliases: ['viman nagar', 'vimannagar', 'kalyani nagar', 'airport road', 'lohegaon'],
    mapsQuery: 'Viman Nagar, Pune',
    status: 'live',
    placeholder: true,
  },
  {
    slug: 'baner',
    name: 'Baner',
    crowd: 'Post-gym, pre-Netflix. Protein on fries, air-fried, no lecture.',
    aliases: ['baner', 'balewadi', 'aundh', 'pashan', 'sus road'],
    mapsQuery: 'Baner, Pune',
    status: 'live',
    placeholder: true,
  },
];

export type AreaMatch =
  | { kind: 'match'; area: DeliveryArea }
  | { kind: 'none' }
  | { kind: 'empty' };

/** Simple, forgiving match against the area names and their neighbourhood aliases. */
export function matchArea(input: string): AreaMatch {
  const q = input.trim().toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (q.length < 2) return { kind: 'empty' };
  for (const area of deliveryAreas) {
    if (area.aliases.some((a) => a.includes(q) || q.includes(a))) return { kind: 'match', area };
  }
  return { kind: 'none' };
}

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
