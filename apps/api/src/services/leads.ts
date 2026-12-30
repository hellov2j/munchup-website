import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import type { Lead } from '../schemas/leads.ts';

/**
 * Stores consented leads as NDJSON on disk. Replace with the CRM or database named in
 * LEADS_STORAGE_URL when one is chosen; the route contract stays the same.
 */
export function createLeadStore(dataDir: string) {
  const file = path.join(dataDir, 'leads.ndjson');
  let ready: Promise<void> | null = null;
  const ensure = () => (ready ??= fs.mkdir(dataDir, { recursive: true }).then(() => undefined));
  return {
    async save(lead: Lead): Promise<{ ref: string }> {
      await ensure();
      const { company: _hp, renderedAt: _t, ...rest } = lead;
      const record = { ...rest, receivedAt: new Date().toISOString() };
      const ref = createHash('sha256').update(JSON.stringify(record)).digest('hex').slice(0, 10);
      await fs.appendFile(file, JSON.stringify({ ref, ...record }) + '\n', { mode: 0o600 });
      return { ref };
    },
  };
}
