import type { AnalyticsEvent } from '@munchup/content';

/**
 * Privacy-first event sink. Keeps aggregate counts in memory and forwards nothing by default.
 * Wire a provider (Plausible, Umami, PostHog with IP anonymisation) in `forward` when one is chosen.
 */
export function createAnalytics() {
  const counts = new Map<string, number>();
  return {
    record(name: AnalyticsEvent, meta: Record<string, string>) {
      const key = meta.placement ? `${name}:${meta.placement}` : name;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    },
    snapshot() {
      return Object.fromEntries([...counts.entries()].sort((a, b) => b[1] - a[1]));
    },
  };
}
