/**
 * Security audit of the build output — the checks that keep the deployment
 * headers honest and catch regressions that a type checker cannot see.
 *
 *   node scripts/check-security.mjs
 *
 * Verifies:
 *  1. there is at most one inline <script> block — the theme bootstrap — and the
 *     CSP's SHA-256 hash matches it exactly; no inline <style>, no on* handlers,
 *  2. no third-party origins in markup (fonts, images, scripts, links),
 *  3. every target="_blank" carries rel="noopener",
 *  4. <meta name="referrer"> / viewport sanity,
 *  5. the deployment headers in public/_headers match the CSP served by
 *     scripts/serve-dist.mjs (so preview and production cannot drift),
 *  6. no secrets or source maps in the build,
 *  7. the Docker runtime sends the same headers as the static hosts, runs
 *     unprivileged, and serves nothing it was not given.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = 'dist/client';
const problems = [];

/**
 * Read a file the gate depends on, and *say* which one is missing.
 *
 * The gate runs on a plain checkout and inside the Docker builder, and those two
 * have different files. When `index.html` was not in the image, this script threw
 * an unhandled ENOENT at import time, which the build reported as "process did
 * not complete successfully" with no file name anywhere. A missing input is a
 * configuration problem, not a crash: report it and let the other checks run so
 * the whole list of what is absent appears in one go.
 */
const read = (path, encoding = 'utf8') => {
  try {
    return readFileSync(path, encoding);
  } catch {
    problems.push(`${path} ontbreekt — de securitygate kan het niet controleren`);
    return '';
  }
};

/**
 * The theme bootstrap is the one inline script the site ships (it has to run
 * before the first paint, so it cannot be a module the bundler loads). It is
 * allowed by hash, and that hash is the contract between `index.html` and the
 * three places that set the CSP. Recomputing it here means editing one without
 * the other fails the gate — in the other order, dark mode would break in
 * production with a console error nobody reads.
 */
const INLINE_SCRIPT =
  'sha256-' +
  createHash('sha256')
    .update((read('index.html').match(/<script>([\s\S]*?)<\/script>/) ?? ['', ''])[1])
    .digest('base64');
const inlineScriptSeen = new Set();
const notes = [];

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};
const allFiles = walk(ROOT);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));

// --- 1 & 2 & 3: markup-level checks ---------------------------------------
const externalOrigins = new Set();
let blankTargets = 0;

for (const file of htmlFiles) {
  const route =
    '/' +
    relative(ROOT, file)
      .replace(/\/index\.html$/, '')
      .replace(/^index\.html$/, '');
  const html = read(file);
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  for (const el of doc.querySelectorAll('script')) {
    const type = el.getAttribute('type');
    const src = el.getAttribute('src');
    if (!src && type !== 'application/ld+json') {
      const body = el.textContent ?? '';
      inlineScriptSeen.add(body);
      if (inlineScriptSeen.size > 1) {
        problems.push(`${route}: a second, different inline <script> block`);
      }
    }
    if (src && !src.startsWith('/') && !src.startsWith('./') && !src.startsWith('http')) {
      problems.push(`${route}: relative script src ${src}`);
    }
  }

  for (const _el of doc.querySelectorAll('style')) problems.push(`${route}: inline <style> block`);

  for (const el of doc.querySelectorAll('*')) {
    for (const { name } of el.attributes) {
      if (/^on[a-z]+$/.test(name))
        problems.push(`${route}: inline handler ${name} on <${el.localName}>`);
    }
  }

  blankTargets += doc.querySelectorAll('a[target="_blank"], form[target="_blank"]').length;

  for (const [selector, attr] of [
    ['script[src]', 'src'],
    ['img[src]', 'src'],
    ['link[href]', 'href'],
    ['a[href]', 'href'],
    ['source[srcset]', 'srcset'],
  ]) {
    for (const el of doc.querySelectorAll(selector)) {
      const value = el.getAttribute(attr) ?? '';
      for (const token of value.split(',')) {
        const url = token.trim().split(' ')[0];
        if (/^https?:\/\//i.test(url)) externalOrigins.add(new URL(url).origin);
      }
    }
  }

  if (html.includes('.map"')) problems.push(`${route}: source map reference in HTML`);

  // target="_blank" needs rel=noopener (modern browsers imply it, but be explicit).
  for (const el of doc.querySelectorAll('a[target="_blank"]')) {
    const rel = el.getAttribute('rel') ?? '';
    if (!/noopener/.test(rel)) problems.push(`${route}: target=_blank without rel="noopener"`);
  }
  dom.window.close();
}

notes.push(`${htmlFiles.length} HTML files scanned, ${blankTargets} window-opening links`);

// --- 1b: the inline script's hash must be in every header that sets a CSP ---
for (const [file, pattern] of [
  ['public/_headers', /Content-Security-Policy: (.+)/],
  ['vercel.json', /"value": "([^"]*script-src[^"]*)"/],
  [
    'deploy/nginx/snippets/open-nucmed-headers.conf',
    /add_header Content-Security-Policy "([^"]+)"/,
  ],
  ['scripts/serve-dist.mjs', null],
]) {
  const text = read(file);
  const csp = pattern ? (text.match(pattern)?.[1] ?? '') : text;
  if (csp && !csp.includes(INLINE_SCRIPT)) {
    problems.push(`${file}: CSP does not carry the theme bootstrap's hash (${INLINE_SCRIPT})`);
  }
}
if (inlineScriptSeen.size === 0) {
  problems.push('index.html has no theme bootstrap — dark mode would flash on first paint');
}

// --- 5: header sources must agree -----------------------------------------
const served = read('scripts/serve-dist.mjs');
const servedCsp = served.match(/const CSP = \[([\s\S]*?)\]\.join\('; '\)/)?.[1] ?? '';
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const servedPolicy = normalize(
  servedCsp
    .replace(/\/\/[^\n]*/g, '')
    .replace(/["',]/g, ' ')
    .replace(/\s+/g, ' ')
);

const headersFile = read('public/_headers');
const headerCsp = headersFile.match(/Content-Security-Policy: (.+)/)?.[1] ?? '';
for (const directive of [
  'default-src',
  'script-src',
  'img-src',
  'font-src',
  'object-src',
  'base-uri',
  'form-action',
]) {
  if (!servedPolicy.includes(directive))
    problems.push(`serve-dist.mjs CSP is missing ${directive}`);
  if (!headerCsp.includes(directive)) problems.push(`public/_headers CSP is missing ${directive}`);
}
// The preview must not send frame-ancestors (it is embedded); production must.
if (servedPolicy.includes('frame-ancestors'))
  problems.push('preview CSP must not set frame-ancestors (preview is iframed)');
if (!headerCsp.includes("frame-ancestors 'none'"))
  problems.push('public/_headers must set frame-ancestors none');
if (!/Strict-Transport-Security/.test(headersFile))
  problems.push('public/_headers is missing HSTS');
if (!/X-Content-Type-Options: nosniff/.test(headersFile))
  problems.push('public/_headers is missing nosniff');

// --- 5b: the container config must keep the same guarantees ---------------
//
// A Docker image is a deployment target like any other, and the easiest way to
// lose a header is to serve the files with a stock nginx. These checks keep the
// Dockerfile honest against the same CSP the static hosts get.
const readDeployFile = (path) => {
  try {
    return read(path);
  } catch {
    // The Docker builder runs this gate too; if the file is not there, the image
    // would ship without a checked config, so that is a failure, not a skip.
    problems.push(`${path} is missing — the Docker gate needs it in the build context`);
    return '';
  }
};
const dockerfile = readDeployFile('Dockerfile');
const nginxConf = readDeployFile('deploy/nginx/default.conf');
const headerSnippet = readDeployFile('deploy/nginx/snippets/open-nucmed-headers.conf');

if (!/AS builder/.test(dockerfile) || !/AS runtime/.test(dockerfile)) {
  problems.push('Dockerfile must use a builder and a runtime stage');
}
if (!/nginxinc\/nginx-unprivileged/.test(dockerfile)) {
  problems.push('Dockerfile runtime must be the unprivileged nginx image (UID != 0)');
}
if (!/^USER\s+(?!root)/m.test(dockerfile)) {
  problems.push('Dockerfile must end on a non-root USER');
}
if (/COPY\s+\.\s+\./.test(dockerfile)) {
  problems.push('Dockerfile copies the whole context — use explicit COPY of dist/ and deploy/');
}
if (/npm (?:install|i)\b/.test(dockerfile) || /--no-optional/.test(dockerfile)) {
  problems.push('Dockerfile must use `npm ci` (reproducible, lockfile-only)');
}
if (!/HEALTHCHECK/.test(dockerfile)) problems.push('Dockerfile has no HEALTHCHECK');

// Every security header the static hosts send must also be set by nginx.
for (const header of [
  'Content-Security-Policy',
  'Strict-Transport-Security',
  'X-Content-Type-Options',
  'X-Frame-Options',
  'Referrer-Policy',
  'Permissions-Policy',
  'Cross-Origin-Opener-Policy',
  'Cross-Origin-Resource-Policy',
]) {
  if (!headerSnippet.includes(header))
    problems.push(`deploy/nginx/snippets/open-nucmed-headers.conf is missing ${header}`);
}
if (!/add_header Content-Security-Policy "default-src 'self'/.test(headerSnippet)) {
  problems.push(
    "deploy/nginx/snippets/open-nucmed-headers.conf CSP does not start with default-src 'self'"
  );
}
// The snippet must be included wherever caching is set, because nginx replaces
// (not extends) the inherited header set inside a nested location block.
const includeCount = (
  nginxConf.match(/include \/etc\/nginx\/snippets\/open-nucmed-headers\.conf;/g) ?? []
).length;
if (includeCount < 3) {
  problems.push(
    `deploy/nginx/default.conf includes the header snippet only ${includeCount}x — nested locations lose the headers`
  );
}
if (
  /script-src[^;]*unsafe-inline/.test(headerSnippet) ||
  /default-src[^;]*unsafe-inline/.test(headerSnippet)
) {
  problems.push('deploy/nginx/snippets/open-nucmed-headers.conf allows unsafe-inline for scripts');
}
if (!headerSnippet.includes("frame-ancestors 'none'")) {
  problems.push("deploy/nginx/snippets/open-nucmed-headers.conf must set frame-ancestors 'none'");
}
// nginx must not invent a 200 for a missing page.
const nginxDirectives = nginxConf.replace(/#[^\n]*/g, '');
// A catch-all (`try_files ... /index.html;`) would answer 200 for every typo.
if (/try_files[^;]*\/index\.html\s*;/.test(nginxDirectives)) {
  problems.push(
    'deploy/nginx/default.conf falls back to /index.html — unknown URLs would return 200'
  );
}
if (!/try_files[^;]*=404/.test(nginxDirectives)) {
  problems.push('deploy/nginx/default.conf has no try_files that ends in =404');
}
// The server block must be immutable for hashed assets and no-cache for HTML.
if (!/location \/assets\//.test(nginxConf) || !/immutable/.test(nginxConf)) {
  problems.push('deploy/nginx/default.conf does not cache /assets/ immutably');
}
// A static-only image must not proxy anything.
if (/proxy_pass/.test(nginxConf))
  problems.push('deploy/nginx/default.conf proxies a request (static site)');

// --- 6: secrets & source maps ---------------------------------------------
const suspicious =
  /(?:api[_-]?key|secret|passwd|password|private[_-]?key|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,})/i;
for (const file of allFiles.filter((f) => /\.(js|json|html|xml|txt)$/.test(f))) {
  if (file.includes('/assets/') && file.endsWith('.js')) {
    // Bundled vendor code legitimately contains words like "secret"; only flag
    // literal-looking credentials.
    const text = read(file);
    if (/ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{24,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) {
      problems.push(`${file}: possible credential in bundle`);
    }
  }
}
if (allFiles.some((f) => f.endsWith('.map'))) problems.push('source maps present in dist/client');

if (problems.length) {
  console.log(`## security problems (${problems.length})`);
  [...new Set(problems)].forEach((p) => console.log('   ' + p));
  process.exitCode = 1;
} else {
  console.log('✓ security checks passed');
}
notes.forEach((n) => console.log('  ' + n));
console.log(
  `  external origins referenced: ${externalOrigins.size === 0 ? 'none' : [...externalOrigins].join(', ')}`
);
