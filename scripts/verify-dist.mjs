/**
 * Structural QA over the prerendered HTML — the part that no type checker sees.
 *
 * Checks per page: language, single <h1>, sane heading order, one <main>,
 * title/description/canonical/OG, image alt text, duplicate ids, dangling
 * aria references, and no element that is guaranteed to overflow the viewport
 * (fixed pixel widths wider than the smallest supported screen).
 *
 *   node scripts/verify-dist.mjs
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { load } from 'cheerio';

const ROOT = 'dist/client';
const SITE = 'https://open-nucmed.org';

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (entry === 'index.html' || entry === '404.html') files.push(path);
  }
};
walk(ROOT);
files.sort();

/** Every URL the static build can actually serve. */
const internalPaths = new Set(['/']);
for (const file of files) {
  const dir = relative(ROOT, file).split(sep).slice(0, -1).join('/');
  internalPaths.add('/' + dir);
}
for (const asset of readdirSync(ROOT)) {
  if (!asset.endsWith('.html')) internalPaths.add('/' + asset);
  if (asset === 'assets') {
    for (const chunk of readdirSync(join(ROOT, 'assets'))) internalPaths.add('/assets/' + chunk);
    internalPaths.add('/assets/');
  }
}

const problems = [];
const warn = [];
const add = (file, message) => problems.push(`${file}  ${message}`);

let checked = 0;

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const $ = load(html);
  const relPath = relative(ROOT, file);
  const url = relPath === '404.html' ? '/404' : '/' + relPath.split(sep).slice(0, -1).join('/');
  const route = url === '/' ? '/' : url.replace(/\/$/, '');

  // --- language & landmarks -------------------------------------------------
  if ($('html').attr('lang') !== 'nl') add(route, 'html[lang] is not "nl"');
  if ($('main').length !== 1) add(route, `<main> count is ${$('main').length}`);
  if ($('nav').length === 0) warn.push(`${route}  no <nav>`);

  // --- headings -------------------------------------------------------------
  const h1 = $('h1');
  if (h1.length !== 1) add(route, `<h1> count is ${h1.length}`);
  let previous = 0;
  $('h1, h2, h3, h4, h5, h6').each((_i, el) => {
    const level = Number(el.tagName.slice(1));
    if (previous && level > previous + 1) {
      add(route, `heading jump h${previous} → h${level}: "${$(el).text().trim().slice(0, 40)}"`);
    }
    previous = level;
  });

  // --- SEO ------------------------------------------------------------------
  const base = route === '/' ? '' : route;
  const title = $('title').text().trim();
  if (title.length < 10 || title.length > 75) add(route, `title length ${title.length}`);
  if (!title.includes('OpenNucMed') && route !== '/404')
    warn.push(`${route}  title lacks brand: ${title}`);

  const description = $('meta[name="description"]').attr('content')?.trim() ?? '';
  if (description.length < 50 || description.length > 165)
    add(route, `description length ${description.length}`);

  const canonical = $('link[rel="canonical"]').attr('href');
  // A 404 document deliberately canonicalises to the site root.
  const expected = route === '/404' ? SITE : SITE + base;
  if (canonical !== expected) add(route, `canonical ${canonical} ≠ ${expected}`);

  for (const prop of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
    if (!$(`meta[property="${prop}"]`).attr('content')) add(route, `missing ${prop}`);
  }
  if (!$('meta[name="twitter:card"]').attr('content')) add(route, 'missing twitter:card');

  const robots = $('meta[name="robots"]').attr('content') ?? '';
  const noindex = robots.includes('noindex');
  // Pages that are deliberately excluded from the sitemap but still prerendered.
  const ALLOWED_NOINDEX = new Set(['/zoeken', '/404', '/status']);
  if (ALLOWED_NOINDEX.has(route)) {
    if (!noindex) add(route, 'should be noindex');
  } else if (noindex) {
    add(route, 'unexpectedly noindex');
  }

  const ld = $('script[type="application/ld+json"]');
  if (ld.length === 0) add(route, 'missing JSON-LD');
  if (ld.length > 1) add(route, `${ld.length} JSON-LD blocks (duplicate schema)`);
  ld.each((_i, el) => {
    try {
      const parsed = JSON.parse($(el).text());
      if (!parsed['@context']) add(route, 'JSON-LD without @context');
    } catch {
      add(route, 'JSON-LD is not valid JSON');
    }
  });

  // --- internal links + in-page anchors -------------------------------------
  $('a[href]').each((_i, el) => {
    const href = $(el).attr('href');
    if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) return;
    if (/^[a-z]+:/i.test(href)) return;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) return;
    if (!internalPaths.has(clean)) add(route, `dead internal link → ${href}`);
  });

  // --- images ---------------------------------------------------------------
  $('img').each((_i, el) => {
    const alt = $(el).attr('alt');
    if (alt === undefined) add(route, `<img> without alt (${$(el).attr('src')})`);
    if (!$(el).attr('loading') && !$(el).attr('width')) {
      warn.push(`${route}  <img> without loading/width (${$(el).attr('src')})`);
    }
  });

  // --- ids & aria ------------------------------------------------------------
  const ids = new Map();
  $('[id]').each((_i, el) => {
    const id = $(el).attr('id');
    ids.set(id, (ids.get(id) ?? 0) + 1);
  });
  for (const [id, count] of ids) if (count > 1) add(route, `duplicate id "${id}"`);

  $('[aria-labelledby], [aria-describedby], [aria-controls]').each((_i, el) => {
    for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
      const value = $(el).attr(attr);
      if (!value) continue;
      for (const token of value.split(/\s+/)) {
        if (!ids.has(token)) add(route, `${attr}="${token}" points at a missing id`);
      }
    }
  });

  // interactive elements must have an accessible name
  $('button, a[href]').each((_i, el) => {
    const node = $(el);
    const name =
      node.attr('aria-label') ||
      node.attr('aria-labelledby') ||
      node.attr('title') ||
      node.text().replace(/\s+/g, ' ').trim();
    if (!name) add(route, `unnamed ${el.tagName}`);
  });

  // --- layout risks ---------------------------------------------------------
  const viewportWidth = 320; // smallest screen we support
  $('[style*="width"]').each((_i, el) => {
    const style = $(el).attr('style') ?? '';
    const match = style.match(/(?:^|;)\s*width:\s*(\d+)px/);
    if (match && Number(match[1]) > viewportWidth) {
      warn.push(`${route}  inline width ${match[1]}px (${el.tagName})`);
    }
  });
  if (/\bw-screen\b/.test(html)) warn.push(`${route}  uses w-screen (100vw ignores the scrollbar)`);

  // prerendered markup must not be a loading skeleton
  if (/aria-busy="true"/.test(html)) add(route, 'prerendered while still loading');
  if ($('#root').text().trim().length < 200) add(route, 'root content looks empty');

  checked++;
}

// Anchors must resolve to an id on the page they point at (FAQs, isotopes, hospitals,
// therapies). Without this, deep links silently land at the top of the page.
const idsByRoute = new Map();
for (const file of files) {
  const dir = relative(ROOT, file).split(sep).slice(0, -1).join('/');
  const $ = load(readFileSync(file, 'utf8'));
  const set = new Set();
  $('[id]').each((_i, el) => set.add($(el).attr('id')));
  idsByRoute.set('/' + dir, set);
}

for (const file of files) {
  const dir = relative(ROOT, file).split(sep).slice(0, -1).join('/');
  const $ = load(readFileSync(file, 'utf8'));
  $('a[href*="#"]').each((_i, el) => {
    const href = $(el).attr('href');
    if (!href || /^(https?:|mailto:|tel:)/.test(href)) return;
    const [path, fragment] = href.split('#');
    if (!fragment) return;
    const targetRoute = path || '/' + dir;
    const targetIds = idsByRoute.get(targetRoute);
    if (!targetIds) return;
    if (!targetIds.has(fragment)) {
      problems.push(`${'/' + dir}  anchor #${fragment} does not exist on ${targetRoute}`);
    }
  });
}

const unique = [...new Set(problems)];
console.log(`verified ${checked} prerendered pages`);
if (warn.length) {
  console.log(`\n## warnings (${warn.length})`);
  warn.slice(0, 30).forEach((w) => console.log('   ' + w));
}
if (unique.length) {
  console.log(`\n## problems (${unique.length})`);
  unique.slice(0, 60).forEach((p) => console.log('   ' + p));
  process.exitCode = 1;
} else {
  console.log('\n✓ no structural problems found');
}
