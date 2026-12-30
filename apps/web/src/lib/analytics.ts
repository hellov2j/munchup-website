import { isAnalyticsEvent, type AnalyticsEvent } from '@munchup/content';

type Meta = Partial<Record<'placement' | 'item' | 'filter' | 'area' | 'step' | 'route', string>>;

const sent = new Set<string>();

/** Fire-and-forget, allowlisted, no PII. Uses sendBeacon so it survives navigation to Swiggy/Zomato. */
export function track(name: AnalyticsEvent, meta: Meta = {}, opts: { once?: boolean } = {}) {
  if (!isAnalyticsEvent(name)) return;
  const key = name + JSON.stringify(meta);
  if (opts.once) {
    if (sent.has(key)) return;
    sent.add(key);
  }
  const body = JSON.stringify({ name, meta });
  if (process.env.NODE_ENV !== 'production') console.debug('[track]', name, meta);
  try {
    if (navigator.sendBeacon?.('/api/events', new Blob([body], { type: 'text/plain' }))) return;
    void fetch('/api/events', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch {
    /* analytics must never break the page */
  }
}
