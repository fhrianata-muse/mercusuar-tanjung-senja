// Server statis lokal untuk uji main Mercusuar Tanjung Senja (Node 22+, tanpa dependensi).
// Jalankan: node serve.ts [--port 8080]

import { createReadStream, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_ROOT = resolve(fileURLToPath(new URL('./game', import.meta.url)));

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

function parsePort(argv: string[]): number {
  const flagIdx = argv.indexOf('--port');
  if (flagIdx === -1) return 8080;
  const parsed = Number(argv[flagIdx + 1]);
  if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) return parsed;
  return 8080;
}

function resolveSafeFile(rawPathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }
  const normalizedPath = decoded.endsWith('/') ? `${decoded}index.html` : decoded;
  const fullPath = resolve(join(GAME_ROOT, normalize(normalizedPath)));
  if (fullPath !== GAME_ROOT && !fullPath.startsWith(`${GAME_ROOT}${sep}`)) {
    return null;
  }
  return fullPath;
}

function handleStaticRequest(req: IncomingMessage, res: ServerResponse): void {
  const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
  const filePath = resolveSafeFile(reqUrl.pathname);
  if (!filePath) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Akses ditolak');
    return;
  }

  let fileSize: number;
  try {
    const info = statSync(filePath);
    if (!info.isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Tidak ditemukan');
      return;
    }
    fileSize = info.size;
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Tidak ditemukan');
    return;
  }

  const mime = CONTENT_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, {
    'content-type': mime,
    'content-length': fileSize,
    'cache-control': 'no-store',
  });
  createReadStream(filePath).pipe(res);
}

const port = parsePort(process.argv.slice(2));
createServer(handleStaticRequest).listen(port, '127.0.0.1', () => {
  console.log(`Mercusuar Tanjung Senja aktif di http://localhost:${port}`);
});
