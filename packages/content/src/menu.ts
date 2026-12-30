import type { MenuItem } from './types.ts';

/**
 * Launch menu. Every item is a placeholder until the kitchen confirms final names,
 * ingredients, allergens, portion size and pricing (see TODO.md).
 */
export const menu: MenuItem[] = [
  {
    slug: 'crispy-chicken-loaded-fries',
    name: 'Crispy Chicken Loaded Fries',
    shortName: 'Chicken',
    category: 'nonveg',
    description: 'Spiced chicken, molten cheese sauce, green chilli and spring onion over air-fried fries.',
    longDescription:
      'The one most people start with. Air-fried fries, a heap of spiced chicken, a proper flood of cheese sauce, then green chilli and spring onion so every forkful has some snap.',
    ingredients: [
      { name: 'Air-fried fries', note: 'Skin-on cut, seasoned before they go in the air-fryer.' },
      { name: 'Spiced chicken', note: 'Air-fried, not deep-fried. Medium heat.' },
      { name: 'Cheese sauce', note: 'Poured warm so it settles into the fries.' },
      { name: 'Green chilli', note: 'Sliced thin. Skip it if you want it milder.' },
      { name: 'Spring onion', note: 'For crunch and a bit of freshness.' },
    ],
    spiceLevel: 2,
    image: 'b-chicken',
    imageKind: 'cutout',
    imageAlt: 'Top-down view of a bowl of fries loaded with spiced chicken, cheese sauce, green chilli and spring onion',
    tone: 'red',
    priceLabel: 'Price on Swiggy and Zomato',
    badges: ['air-fried', 'popular'],
    placeholder: true,
  },
  {
    slug: 'paneer-tikka-loaded-fries',
    name: 'Paneer Tikka Loaded Fries',
    shortName: 'Paneer',
    category: 'veg',
    description: 'Tandoori-spiced paneer, mint mayo, pickled onion and fresh mint over air-fried fries.',
    longDescription:
      'Paneer cubes with a charred tikka edge, a cool mint mayo to balance the spice, and sharp pickled onion on top. It eats like a street-side tikka plate that moved into a fries bowl.',
    ingredients: [
      { name: 'Air-fried fries', note: 'Skin-on cut, seasoned before they go in the air-fryer.' },
      { name: 'Paneer tikka', note: 'Marinated, then air-fried until the edges char.' },
      { name: 'Mint mayo', note: 'Cooling, so the tikka spice can stay loud.' },
      { name: 'Pickled onion', note: 'Sharp and pink. Cuts through the richness.' },
      { name: 'Fresh mint', note: 'Torn on top just before it is sealed.' },
    ],
    spiceLevel: 1,
    image: 'b-paneer',
    imageKind: 'cutout',
    imageAlt: 'Top-down view of a bowl of fries loaded with paneer tikka cubes, mint mayo, red onion and mint leaves',
    tone: 'blue',
    priceLabel: 'Price on Swiggy and Zomato',
    badges: ['air-fried'],
    placeholder: true,
  },
  {
    slug: 'spicy-tofu-loaded-fries',
    name: 'Spicy Tofu Loaded Fries',
    shortName: 'Tofu',
    category: 'veg',
    description: 'Glazed chilli tofu, red cabbage, fresh red chilli and a sesame crunch over air-fried fries.',
    longDescription:
      'The hot one. Sticky chilli-glazed tofu, crunchy red cabbage and a scatter of toasted sesame crumble, finished with fresh red chilli for people who like their bowl to talk back.',
    ingredients: [
      { name: 'Air-fried fries', note: 'Skin-on cut, seasoned before they go in the air-fryer.' },
      { name: 'Chilli tofu', note: 'Air-fried, then tossed in a sticky chilli glaze.' },
      { name: 'Red cabbage', note: 'Shredded raw for crunch.' },
      { name: 'Sesame crunch', note: 'Toasted crumble scattered over the top.' },
      { name: 'Red chilli', note: 'Fresh rings. This is the spicy bowl.' },
    ],
    spiceLevel: 3,
    image: 'b-tofu',
    imageKind: 'cutout',
    imageAlt: 'Top-down view of a bowl of fries loaded with glazed tofu, red cabbage, sesame crumble and red chilli',
    tone: 'yellow',
    priceLabel: 'Price on Swiggy and Zomato',
    badges: ['air-fried', 'new'],
    placeholder: true,
  },
  {
    slug: 'classic-cheese-loaded-fries',
    name: 'Classic Cheese Loaded Fries',
    shortName: 'Classic',
    category: 'veg',
    description: 'Seasoned air-fried fries, cheese sauce and herbs. The no-protein, all-comfort bowl.',
    longDescription:
      'Just the base, done properly. Fries seasoned and air-fried until the edges go golden, then cheese sauce and a handful of herbs. Good on its own, better as the side to a protein bowl.',
    ingredients: [
      { name: 'Air-fried fries', note: 'Skin-on cut, seasoned before they go in the air-fryer.' },
      { name: 'Cheese sauce', note: 'Poured warm so it settles into the fries.' },
      { name: 'Chilli flakes', note: 'A light dusting, not a fire.' },
      { name: 'Herbs', note: 'Chopped fresh, added at the end.' },
    ],
    spiceLevel: 0,
    image: 'airfry-closeup',
    imageKind: 'photo',
    imageAlt: 'Seasoned fries being lifted out of an air-fryer basket with tongs, steam rising',
    tone: 'orange',
    priceLabel: 'Price on Swiggy and Zomato',
    badges: ['air-fried'],
    placeholder: true,
  },
  {
    slug: 'loaded-fries-combo',
    name: 'Loaded Fries Combo',
    shortName: 'Combo',
    category: 'mixed',
    description: 'Any two bowls plus dips. Built for the gang, or for one very committed person.',
    longDescription:
      'Pick two bowls, veg, non-veg or one of each, and we add dips on the side. It is the order for movie nights, hostel rooms and anyone who cannot decide between paneer and chicken.',
    ingredients: [
      { name: 'Two bowls', note: 'Mix and match any two from the line-up.' },
      { name: 'Dips', note: 'Final dip line-up confirmed at launch.' },
    ],
    spiceLevel: 1,
    image: 'group-moods',
    imageKind: 'photo',
    imageAlt: 'A table covered in munchUP loaded fries bowls with dips and drinks',
    tone: 'blue',
    priceLabel: 'Price on Swiggy and Zomato',
    badges: ['air-fried'],
    placeholder: true,
  },
];

export const featuredSlugs = ['crispy-chicken-loaded-fries', 'paneer-tikka-loaded-fries', 'spicy-tofu-loaded-fries'] as const;

export const menuFilters = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'nonveg', label: 'Non-veg' },
  { id: 'popular', label: 'Popular' },
  { id: 'spicy', label: 'Spicy' },
] as const;

export type MenuFilterId = (typeof menuFilters)[number]['id'];

export function isMenuFilter(value: string | null | undefined): value is MenuFilterId {
  return menuFilters.some((f) => f.id === value);
}

export function filterMenu(items: MenuItem[], filter: MenuFilterId): MenuItem[] {
  switch (filter) {
    case 'veg':
      return items.filter((i) => i.category === 'veg' || i.category === 'vegan' || i.category === 'mixed');
    case 'nonveg':
      return items.filter((i) => i.category === 'nonveg' || i.category === 'mixed');
    case 'popular':
      return items.filter((i) => i.badges.includes('popular'));
    case 'spicy':
      return items.filter((i) => i.spiceLevel >= 2);
    default:
      return items;
  }
}

export function findMenuItem(slug: string): MenuItem | undefined {
  return menu.find((i) => i.slug === slug);
}

export const categoryLabel: Record<MenuItem['category'], string> = {
  veg: 'Veg',
  nonveg: 'Non-veg',
  vegan: 'Vegan',
  mixed: 'Veg or non-veg',
};

export const spiceLabel = ['No heat', 'Mild', 'Medium', 'Hot'] as const;
