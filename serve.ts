// serve.ts — server HTTP statis lokal khusus pemotretan & uji main.
// Menyajikan ./game di 127.0.0.1; port dari --port <n> (default 8080).
import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = fileURLToPath(new URL('./game', import.meta.url));

function parsePort(argv: string[]): number {
  const idx = argv.indexOf('--port');
  if (idx === -1) return 8080;
  const value = Number(argv[idx + 1]);
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error('Port tidak valid: ' + argv[idx + 1]);
  }
  return value;
}

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const port = parsePort(process.argv.slice(2));

const server = createServer((req, res) => {
  let urlPath: string;
  try {
    urlPath = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain' });
    res.end('400 Bad request');
    return;
  }
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const filePath = normalize(join(gameDir, urlPath));
  if (!filePath.startsWith(gameDir)) {
    res.writeHead(403, { 'content-type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }
  let body: Buffer;
  try {
    if (!statSync(filePath).isFile()) throw new Error('not a file');
    body = readFileSync(filePath);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('404 Not found');
    return;
  }
  res.writeHead(200, {
    'content-type': CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream',
    'content-length': body.length,
    'cache-control': 'no-store',
  });
  res.end(body);
});

server.listen(port, '127.0.0.1', () => {
  console.log('Mercusuar Tanjung Senja disajikan di http://127.0.0.1:' + port + '/');
});
