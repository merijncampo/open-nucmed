// Minimal static server for dist/client that mirrors real hosting behaviour:
//  - directory URLs resolve to <dir>/index.html (prerendered pages)
//  - unknown deep links fall back to the SPA shell
//  - correct content types + hashed-asset caching
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = join(process.cwd(), 'dist/client');
const port = Number(process.env.PORT ?? 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'text/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = join(root, safe);

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  }
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    const withHtml = `${filePath.replace(/\/$/, '')}/index.html`;
    filePath = existsSync(withHtml) ? withHtml : join(root, 'index.html');
  }

  const ext = extname(filePath);
  const headers = { 'Content-Type': MIME[ext] ?? 'application/octet-stream' };
  headers['Cache-Control'] = pathname.startsWith('/assets/')
    ? 'public, max-age=31536000, immutable'
    : 'no-cache';

  res.writeHead(200, headers);
  createReadStream(filePath).pipe(res);
}).listen(port, '0.0.0.0', () => {
  console.log(`serving dist/client on http://0.0.0.0:${port}`);
});
