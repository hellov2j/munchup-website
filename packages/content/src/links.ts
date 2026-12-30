export type OrderChannel = 'swiggy' | 'zomato' | 'whatsapp';

export type PublicConfig = {
  brandName: string;
  tagline: string;
  orderLinks: { swiggy: string; zomato: string; whatsapp: string };
  social: { instagram: string; googleMaps: string };
  /** True while any link is still a generic fallback. */
  placeholders: boolean;
};

export const WHATSAPP_MESSAGE = 'Hi munchUP, I want to order a loaded fries bowl.';

/**
 * Fallbacks used until real listing URLs are configured through env.
 * They point at the platforms' Pune pages, not at a munchUP listing.
 */
export const fallbackLinks = {
  swiggy: 'https://www.swiggy.com/city/pune',
  zomato: 'https://www.zomato.com/pune',
  whatsapp: 'https://wa.me/',
  instagram: 'https://www.instagram.com/',
  googleMaps: 'https://www.google.com/maps/search/?api=1&query=munchUP+Pune',
};

export type Utm = { source?: string; medium?: string; campaign?: string; content?: string };

/** Adds UTM parameters without clobbering existing query params. WhatsApp gets the prefilled text instead. */
export function buildOrderUrl(base: string, channel: OrderChannel, utm: Utm = {}, message = WHATSAPP_MESSAGE): string {
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    return base;
  }
  if (channel === 'whatsapp') {
    url.searchParams.set('text', message);
    return url.toString();
  }
  url.searchParams.set('utm_source', utm.source ?? 'website');
  url.searchParams.set('utm_medium', utm.medium ?? 'cta');
  url.searchParams.set('utm_campaign', utm.campaign ?? 'launch');
  if (utm.content) url.searchParams.set('utm_content', utm.content);
  return url.toString();
}

export function resolvePublicConfig(env: Record<string, string | undefined>): PublicConfig {
  const pick = (v: string | undefined, fb: string) => (v && /^https?:\/\//.test(v) ? v : fb);
  const orderLinks = {
    swiggy: pick(env.PUBLIC_SWIGGY_URL, fallbackLinks.swiggy),
    zomato: pick(env.PUBLIC_ZOMATO_URL, fallbackLinks.zomato),
    whatsapp: pick(env.PUBLIC_WHATSAPP_URL, fallbackLinks.whatsapp),
  };
  const social = {
    instagram: pick(env.PUBLIC_INSTAGRAM_URL, fallbackLinks.instagram),
    googleMaps: pick(env.PUBLIC_GOOGLE_MAPS_URL, fallbackLinks.googleMaps),
  };
  const placeholders = [env.PUBLIC_SWIGGY_URL, env.PUBLIC_ZOMATO_URL, env.PUBLIC_WHATSAPP_URL].some((v) => !v);
  return { brandName: 'munchUP', tagline: 'made for your cravings', orderLinks, social, placeholders };
}
