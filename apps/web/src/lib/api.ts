import { resolvePublicConfig, type PublicConfig } from '@munchup/content';

/** The server injects public config as inert JSON (CSP-safe). Static hosting falls back to defaults, then /api. */
export function readInitialConfig(): PublicConfig {
  const el = document.getElementById('public-config');
  if (el?.textContent) {
    try {
      return JSON.parse(el.textContent) as PublicConfig;
    } catch {
      /* fall through */
    }
  }
  return resolvePublicConfig({});
}

export async function fetchPublicConfig(signal?: AbortSignal): Promise<PublicConfig | null> {
  try {
    const r = await fetch('/api/config/public', { signal, headers: { accept: 'application/json' } });
    if (!r.ok) return null;
    return (await r.json()) as PublicConfig;
  } catch {
    return null;
  }
}

export type LeadInput = {
  name: string;
  phone: string;
  email: string | null;
  interest: 'catering' | 'collab' | 'launch' | 'general';
  message?: string;
  consent: true;
  company?: string;
  renderedAt: number;
};

export async function submitLead(input: LeadInput): Promise<{ ok: boolean; error?: string }> {
  try {
    const r = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) });
    const data = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    return r.ok ? { ok: true } : { ok: false, error: data.error ?? 'Something went wrong. Try WhatsApp instead.' };
  } catch {
    return { ok: false, error: 'Could not reach us. Check your connection or message us on WhatsApp.' };
  }
}
