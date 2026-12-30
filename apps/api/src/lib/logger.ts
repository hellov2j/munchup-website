/**
 * Minimal structured JSON logger (pino-compatible line format).
 * Never pass phone numbers, emails, addresses or order contents in `fields`.
 */
type Level = 'debug' | 'info' | 'warn' | 'error';
const order: Record<Level, number> = { debug: 20, info: 30, warn: 40, error: 50 };

const minLevel: Level = (process.env.LOG_LEVEL as Level) ?? (process.env.NODE_ENV === 'test' ? 'warn' : 'info');
const pretty = process.env.NODE_ENV !== 'production' && process.stdout.isTTY;

function write(level: Level, msg: string, fields: Record<string, unknown> = {}) {
  if (order[level] < order[minLevel]) return;
  if (pretty) {
    const extra = Object.keys(fields).length ? ' ' + JSON.stringify(fields) : '';
    console.log(`${new Date().toISOString().slice(11, 19)} ${level.toUpperCase().padEnd(5)} ${msg}${extra}`);
    return;
  }
  process.stdout.write(JSON.stringify({ level: order[level], time: Date.now(), msg, ...fields }) + '\n');
}

export const log = {
  debug: (m: string, f?: Record<string, unknown>) => write('debug', m, f),
  info: (m: string, f?: Record<string, unknown>) => write('info', m, f),
  warn: (m: string, f?: Record<string, unknown>) => write('warn', m, f),
  error: (m: string, f?: Record<string, unknown>) => write('error', m, f),
};
