/** The only event names the site sends and the API accepts. */
export const analyticsEvents = [
  'view_home',
  'click_order_swiggy',
  'click_order_zomato',
  'click_whatsapp',
  'click_menu_item',
  'select_veg_filter',
  'select_nonveg_filter',
  'select_bowl_variant',
  'play_how_it_works',
  'complete_how_it_works',
  'scroll_hero_story_50',
  'open_location_info',
  'copy_coupon_code',
  'submit_contact_form',
] as const;

export type AnalyticsEvent = (typeof analyticsEvents)[number];

/** Coarse metadata keys allowed alongside an event. Values must be short slugs, never PII. */
export const analyticsMetaKeys = ['placement', 'item', 'filter', 'area', 'step', 'route'] as const;

export function isAnalyticsEvent(name: unknown): name is AnalyticsEvent {
  return typeof name === 'string' && (analyticsEvents as readonly string[]).includes(name);
}

const SLUG = /^[a-z0-9][a-z0-9\-_/]{0,63}$/;

/** Returns a cleaned meta object or null if anything looks off (unknown key, non-slug value). */
export function sanitizeMeta(meta: unknown): Record<string, string> | null {
  if (meta === undefined || meta === null) return {};
  if (typeof meta !== 'object' || Array.isArray(meta)) return null;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(meta as Record<string, unknown>)) {
    if (!(analyticsMetaKeys as readonly string[]).includes(k)) return null;
    if (typeof v !== 'string' || !SLUG.test(v)) return null;
    out[k] = v;
  }
  return out;
}
