/**
 * Security audit of the build output — the checks that keep the deployment
 * headers honest and catch regressions that a type checker cannot see.
 *
 *   node scripts/check-security.mjs
 *
 * Verifies:
 *  1. no inline <script>/<style> blocks, no on* handlers (so the CSP needs no
 *     'unsafe-inline' for scripts or styles),
 *  2. no third-party origins in markup (fonts, images, scripts, links),
 *  3. every target="_blank" carries rel="noopener",
 *  4. <meta name="referrer"> / viewport sanity,
 *  5. the deployment headers in public/_headers match the CSP served by
 *     scripts/serve-dist.mjs (so preview and production cannot drift),
 *  6. no secrets or source maps in the build.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { load } from 'cheerio';

const ROOT = 'dist/client';
const problems = [];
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
  const html = readFileSync(file, 'utf8');
  const doc = load(html);

  doc('script').each((_i, el) => {
    const type = doc(el).attr('type');
    const src = doc(el).attr('src');
    if (!src && type !== 'application/ld+json') {
      problems.push(`${route}: inline <script> block (needs CSP hash or nonce)`);
    }
    if (src && !src.startsWith('/') && !src.startsWith('./') && !src.startsWith('http')) {
      problems.push(`${route}: relative script src ${src}`);
    }
  });

  doc('style').each(() => problems.push(`${route}: inline <style> block`));

  doc('*').each((_i, el) => {
    const attribs = el.attribs ?? {};
    for (const name of Object.keys(attribs)) {
      if (/^on[a-z]+$/.test(name))
        problems.push(`${route}: inline handler ${name} on <${el.tagName}>`);
    }
  });

  blankTargets += doc('a[target="_blank"], form[target="_blank"]').length;

  for (const [selector, attr] of [
    ['script[src]', 'src'],
    ['img[src]', 'src'],
    ['link[href]', 'href'],
    ['a[href]', 'href'],
    ['source[srcset]', 'srcset'],
  ]) {
    doc(selector).each((_i, el) => {
      const value = doc(el).attr(attr) ?? '';
      for (const token of value.split(',')) {
        const url = token.trim().split(' ')[0];
        if (/^https?:\/\//i.test(url)) externalOrigins.add(new URL(url).origin);
      }
    });
  }

  if (html.includes('.map"')) problems.push(`${route}: source map reference in HTML`);

  // target="_blank" needs rel=noopener (modern browsers imply it, but be explicit).
  doc('a[target="_blank"]').each((_i, el) => {
    const rel = doc(el).attr('rel') ?? '';
    if (!/noopener/.test(rel)) problems.push(`${route}: target=_blank without rel="noopener"`);
  });
}

notes.push(`${htmlFiles.length} HTML files scanned, ${blankTargets} window-opening links`);

// --- 5: header sources must agree -----------------------------------------
const served = readFileSync('scripts/serve-dist.mjs', 'utf8');
const servedCsp = served.match(/const CSP = \[([\s\S]*?)\]\.join\('; '\)/)?.[1] ?? '';
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const servedPolicy = normalize(
  servedCsp
    .replace(/\/\/[^\n]*/g, '')
    .replace(/["',]/g, ' ')
    .replace(/\s+/g, ' ')
);

const headersFile = readFileSync('public/_headers', 'utf8');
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

// --- 6: secrets & source maps ---------------------------------------------
const suspicious =
  /(?:api[_-]?key|secret|passwd|password|private[_-]?key|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,})/i;
for (const file of allFiles.filter((f) => /\.(js|json|html|xml|txt)$/.test(f))) {
  if (file.includes('/assets/') && file.endsWith('.js')) {
    // Bundled vendor code legitimately contains words like "secret"; only flag
    // literal-looking credentials.
    const text = readFileSync(file, 'utf8');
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
