export type Category = 'veg' | 'nonveg' | 'vegan' | 'mixed';
export type Badge = 'air-fried' | 'popular' | 'new' | 'high-protein';
export type SpiceLevel = 0 | 1 | 2 | 3;
export type Tone = 'blue' | 'red' | 'yellow' | 'orange' | 'cream';

export type Ingredient = {
  name: string;
  /** Short line shown when the chip is opened. */
  note: string;
};

export type MenuItem = {
  slug: string;
  name: string;
  shortName: string;
  category: Category;
  /** One line for cards. */
  description: string;
  /** Two or three sentences for the detail page. */
  longDescription: string;
  ingredients: Ingredient[];
  spiceLevel: SpiceLevel;
  /** Key in the asset manifest. */
  image: string;
  imageKind: 'cutout' | 'photo';
  imageAlt: string;
  tone: Tone;
  price?: number;
  priceLabel?: string;
  badges: Badge[];
  swiggyUrl?: string;
  zomatoUrl?: string;
  /** True until the kitchen signs off on name, ingredients and price. */
  placeholder: boolean;
};

export type DeliveryArea = {
  slug: string;
  name: string;
  /** Who orders from here, in the brand voice. */
  crowd: string;
  aliases: string[];
  mapsQuery: string;
  status: 'live' | 'soon';
  placeholder: boolean;
};

export type RouteMeta = {
  path: string;
  title: string;
  description: string;
  /** Excluded from sitemap and marked noindex. */
  noindex?: boolean;
};
