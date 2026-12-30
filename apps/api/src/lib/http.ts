import type { IncomingMessage, ServerResponse } from 'node:http';
import zlib from 'node:zlib';
import { randomUUID } from 'node:crypto';

export type Req = IncomingMessage & { id: string; path: string; query: URLSearchParams; ip: string };
export type Res = ServerResponse;

export class HttpError extends Error {
  constructor(
    public status: number,
    public publicMessage: string,
  ) {
    super(publicMessage);
  }
}

export function decorate(req: IncomingMessage): Req {
  const r = req as Req;
  const url = new URL(req.url ?? '/', 'http://local');
  r.id = (req.headers['x-request-id'] as string | undefined)?.slice(0, 64) || randomUUID();
  r.path = decodeURIComponent(url.pathname);
  r.query = url.searchParams;
  const fwd = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim();
  r.ip = fwd || req.socket.remoteAddress || 'unknown';
  return r;
}

const COMPRESSIBLE = /^(text\/|application\/(json|javascript|xml|manifest\+json)|image\/svg\+xml)/;

/** Sends a body, compressing text types with brotli or gzip when the client accepts them. */
export function send(req: Req, res: Res, status: number, body: string | Buffer, type: string, headers: Record<string, string> = {}) {
  let buf = typeof body === 'string' ? Buffer.from(body) : body;
  const accept = String(req.headers['accept-encoding'] ?? '');
  const out: Record<string, string> = { 'content-type': type, vary: 'accept-encoding', ...headers };
  if (buf.length > 1024 && COMPRESSIBLE.test(type)) {
    if (/\bbr\b/.test(accept)) {
      buf = zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
      out['content-encoding'] = 'br';
    } else if (/\bgzip\b/.test(accept)) {
      buf = zlib.gzipSync(buf, { level: 6 });
      out['content-encoding'] = 'gzip';
    }
  }
  out['content-length'] = String(buf.length);
  res.writeHead(status, out);
  res.end(req.method === 'HEAD' ? undefined : buf);
}

export function json(req: Req, res: Res, status: number, data: unknown, headers: Record<string, string> = {}) {
  send(req, res, status, JSON.stringify(data), 'application/json; charset=utf-8', { 'cache-control': 'no-store', ...headers });
}

export async function readJson(req: Req, limit = 16 * 1024): Promise<unknown> {
  const type = String(req.headers['content-type'] ?? '');
  if (!/^(application\/json|text\/plain)/.test(type)) throw new HttpError(415, 'Unsupported content type');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > limit) throw new HttpError(413, 'Payload too large');
    chunks.push(chunk as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null');
  } catch {
    throw new HttpError(400, 'Invalid request');
  }
}
