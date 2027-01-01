// Static server for dist/client that mirrors production hosting:
//  - directory URLs resolve to <dir>/index.html (prerendered pages)
//  - unknown deep links fall back to the SPA shell
//  - correct content types + hashed-asset caching
//  - gzip/brotli compression
//  - baseline security headers (see public/_headers for the CDN equivalent)
//
// Framing is deliberately allowed here because this server also backs the
// in-editor live preview, which is embedded in an iframe. The production
// configuration in public/_headers sends `frame-ancestors 'none'`.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, relative } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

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
  '.md': 'text/markdown; charset=utf-8',
  '.ico': 'image/x-icon',
};

const COMPRESSIBLE = new Set([
  '.html',
  '.js',
  '.css',
  '.svg',
  '.json',
  '.xml',
  '.txt',
  '.md',
  '.webmanifest',
]);

/**
 * Locked-down baseline.
 *
 * The one inline script in the document is the theme bootstrap in `index.html`;
 * it is allowed by its SHA-256 hash, not by opening `script-src` up to
 * `'unsafe-inline'`. `scripts/check-security.mjs` recomputes the hash from the
 * file, so editing that script without updating the three headers fails the gate
 * instead of silently breaking dark mode in production.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'sha256-Hf+2JSrw6v9q3YDv9QFDrgd78fbvze3kpFzxnS/pQJw='",
  // `style-src-attr` stays permissive because React sets element styles inline
  // (progress bars, scan overlays). There are no inline <style> blocks or
  // <script> blocks beyond the JSON-LD data island, so those stay locked down.
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'X-Frame-Options': 'SAMEORIGIN',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

// Small in-memory cache so repeated previews do not re-compress the bundle.
const cache = new Map();

const serve = (filePath, ext, acceptEncoding) => {
  const stat = statSync(filePath);
  const key = `${filePath}:${stat.mtimeMs}`;
  if (cache.has(key)) return cache.get(key);

  const type = MIME[ext] ?? 'application/octet-stream';
  let body = readFileSync(filePath);
  let encoding = '';
  if (COMPRESSIBLE.has(ext) && body.length > 1024) {
    if (acceptEncoding.includes('br')) {
      body = brotliCompressSync(body);
      encoding = 'br';
    } else if (acceptEncoding.includes('gzip')) {
      body = gzipSync(body);
      encoding = 'gzip';
    }
  }
  const entry = { body, type, encoding };
  if (cache.size > 400) cache.clear();
  cache.set(key, entry);
  return entry;
};

createServer((req, res) => {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', ...SECURITY_HEADERS }).end();
    return;
  }

  const url = new URL(req.url ?? '/', 'http://localhost');
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, SECURITY_HEADERS).end('Bad request');
    return;
  }
  // Reject NUL bytes and traversal before touching the filesystem.
  if (pathname.includes('\0')) {
    res.writeHead(400, SECURITY_HEADERS).end('Bad request');
    return;
  }

  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = join(root, safe);
  if (relative(root, filePath).startsWith('..')) {
    res.writeHead(403, SECURITY_HEADERS).end('Forbidden');
    return;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  }
  // Unknown page → the prerendered 404 document, served with a real 404 status.
  // (Client-side navigation still renders the NotFound page through the router.)
  let status = 200;
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    const withHtml = `${filePath.replace(/\/$/, '')}/index.html`;
    if (existsSync(withHtml)) {
      filePath = withHtml;
    } else {
      const notFound = join(root, '404.html');
      const isAsset = /\.[a-z0-9]+$/i.test(pathname) && !pathname.endsWith('.html');
      if (!isAsset && existsSync(notFound)) {
        filePath = notFound;
        status = 404;
      } else if (isAsset) {
        res
          .writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' })
          .end('Not found');
        return;
      } else {
        filePath = join(root, 'index.html');
      }
    }
  }

  const ext = extname(filePath);
  let entry;
  try {
    entry = serve(filePath, ext, String(req.headers['accept-encoding'] ?? ''));
  } catch {
    res.writeHead(500, SECURITY_HEADERS).end('Internal error');
    return;
  }

  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': entry.type,
    'Cache-Control': pathname.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
    Vary: 'Accept-Encoding',
    'Content-Length': entry.body.length,
  };
  if (entry.encoding) headers['Content-Encoding'] = entry.encoding;

  res.writeHead(status, headers);
  res.end(method === 'HEAD' ? undefined : entry.body);
}).listen(port, '0.0.0.0', () => {
  console.log(`serving dist/client on http://0.0.0.0:${port}`);
});
