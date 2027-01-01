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
import { JSDOM } from 'jsdom';
import { resolveBasePath, resolveSiteUrl, withBasePath } from '../src/lib/site-url.ts';

const ROOT = 'dist/client';
// The build's own origin, not a hard-coded one: a self-hosted copy built with
// SITE_URL=https://hospital.example is correct with that origin, and this gate
// must judge it against the origin it was actually built for.
// `||` on purpose: the Docker build passes SITE_URL="" by default, and an empty
// string is not nullish — it would win over the fallback and empty every URL.
const BASE_PATH = resolveBasePath(process.env.SITE_BASE_PATH || process.env.VITE_SITE_BASE_PATH);
const SITE = resolveSiteUrl(process.env.SITE_URL || process.env.VITE_SITE_URL) + BASE_PATH;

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
const internalPaths = new Set([BASE_PATH || '/', withBasePath('/', BASE_PATH)]);
for (const file of files) {
  const dir = relative(ROOT, file).split(sep).slice(0, -1).join('/');
  internalPaths.add(withBasePath('/' + dir, BASE_PATH));
}
for (const asset of readdirSync(ROOT)) {
  if (!asset.endsWith('.html')) internalPaths.add(withBasePath('/' + asset, BASE_PATH));
  if (asset === 'assets') {
    for (const chunk of readdirSync(join(ROOT, 'assets')))
      internalPaths.add(withBasePath('/assets/' + chunk, BASE_PATH));
    internalPaths.add(withBasePath('/assets/', BASE_PATH));
  }
}

/**
 * Structured data is only worth shipping when it describes *this* page.
 *
 * The bug this exists for: every page used to receive the same hard-coded
 * "MedicalWebPage + BreadcrumbList", so the FAQ page advertised no questions and
 * an update advertised no article, while the visible page said otherwise. A
 * parseable block is not enough; the graph must name the thing the page is and
 * its trail must end at the page's own URL.
 */
const checkSchema = (route, graph, document) => {
  const nodes = graph['@graph'] ?? [graph];
  if (!Array.isArray(nodes) || nodes.length === 0) {
    add(route, 'JSON-LD has no @graph nodes');
    return;
  }
  for (const node of nodes) {
    if (!node['@type']) add(route, 'JSON-LD node without @type');
  }
  const types = new Set(nodes.map((n) => n['@type']));
  const expected = SITE + (route === '/' || route === '/404' ? '' : route);

  // Exactly one trail, and it must end at this page rather than at the site root.
  const trails = nodes.filter((n) => n['@type'] === 'BreadcrumbList');
  if (route === '/' && trails.length > 0) add(route, 'BreadcrumbList on the home page');
  if (trails.length > 1) add(route, `${trails.length} BreadcrumbLists`);
  if (trails.length === 1 && route !== '/') {
    const items = trails[0].itemListElement ?? [];
    for (const [index, item] of items.entries()) {
      if (!item.name) add(route, `breadcrumb ${index + 1} has no name`);
      if (!item.item) add(route, `breadcrumb ${index + 1} has no item URL`);
      else if (!item.item.startsWith(SITE))
        add(route, `breadcrumb URL is not absolute: ${item.item}`);
      if (!Number.isInteger(item.position)) add(route, `breadcrumb ${index + 1} has no position`);
    }
    const last = items.at(-1);
    if (last && last.item !== expected) {
      add(route, `breadcrumb ends at ${last.item}, not at ${expected}`);
    }
    const positions = items.map((i) => i.position);
    if (positions.some((p, i) => p !== i + 1)) add(route, 'breadcrumb positions are not 1..n');
  }

  // The visible breadcrumb and the published trail must be the same list. This is
  // the invariant that broke silently: a component rendered "Casussen" while the
  // JSON-LD said "Casusbibliotheek". Both now come from the rendered nav, so a
  // mismatch means someone reintroduced a hand-written second trail.
  const visible = [...document.querySelectorAll('nav[aria-label="Kruimelpad"] li')].map((el) =>
    (el.textContent ?? '').replace(/\s+/g, ' ').trim()
  );
  const published = trails.length === 1 ? trails[0].itemListElement.map((i) => i.name) : [];
  if (visible.length > 1 && JSON.stringify(visible) !== JSON.stringify(published)) {
    add(
      route,
      `breadcrumb mismatch: the page shows "${visible.join(' > ')}", the schema says "${published.join(' > ')}"`
    );
  }

  // The page's own type. A FAQ list without FAQPage tells search engines nothing.
  if (route === '/') {
    if (!types.has('WebSite')) add(route, 'home page is not a WebSite node');
  } else if (route === '/is-het-al-tijd') {
    if (!types.has('WebPage')) add(route, 'work clock is not a WebPage node');
  } else if (![...types].some((t) => ['MedicalWebPage', 'Article', 'Organization'].includes(t))) {
    // Organization is allowed for exactly one kind of page: the one about the
    // project itself. Clinical pages must stay MedicalWebPage/Article, so this
    // list stays short on purpose.
    add(route, 'page has no MedicalWebPage, Article or Organization node');
  }

  if (route === '/faq') {
    const faq = nodes.find((n) => n['@type'] === 'FAQPage');
    if (!faq) add(route, 'FAQ page has no FAQPage node');
    else if (!Array.isArray(faq.mainEntity) || faq.mainEntity.length < 5) {
      add(route, `FAQPage lists ${faq.mainEntity?.length ?? 0} questions`);
    } else {
      for (const entry of faq.mainEntity) {
        if (entry['@type'] !== 'Question' || !entry.name || !entry.acceptedAnswer?.text) {
          add(route, 'FAQPage entry is not a complete Question/Answer pair');
          break;
        }
      }
    }
  }

  if (/^\/updates\/[^/]+$/.test(route)) {
    const article = nodes.find((n) => n['@type'] === 'Article');
    if (!article) add(route, 'update has no Article node');
    else if (!article.headline || !article.datePublished || !article.author?.name) {
      add(route, 'Article lacks headline, date or author');
    }
  }

  if (/^\/onderzoeken\/[^/]+$/.test(route)) {
    const page = nodes.find((n) => n['@type'] === 'MedicalWebPage');
    if (!page?.about || page.about['@type'] !== 'MedicalProcedure') {
      add(route, 'procedure page does not describe a MedicalProcedure');
    }
  }
};

const problems = [];
const warn = [];
const add = (file, message) => problems.push(`${file}  ${message}`);

let checked = 0;

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const all = (selector) => document.querySelectorAll(selector);
  const attr = (selector, name) =>
    document.querySelector(selector)?.getAttribute(name) ?? undefined;
  const text = (selector) => document.querySelector(selector)?.textContent ?? '';
  const relPath = relative(ROOT, file);
  const url = relPath === '404.html' ? '/404' : '/' + relPath.split(sep).slice(0, -1).join('/');
  const route = url === '/' ? '/' : url.replace(/\/$/, '');

  // --- language & landmarks -------------------------------------------------
  if (attr('html', 'lang') !== 'nl') add(route, 'html[lang] is not "nl"');
  if (all('main').length !== 1) add(route, `<main> count is ${all('main').length}`);
  if (all('nav').length === 0) warn.push(`${route}  no <nav>`);

  // --- headings -------------------------------------------------------------
  const h1 = all('h1');
  if (h1.length !== 1) add(route, `<h1> count is ${h1.length}`);
  let previous = 0;
  for (const el of all('h1, h2, h3, h4, h5, h6')) {
    const level = Number(el.tagName.slice(1));
    if (previous && level > previous + 1) {
      add(
        route,
        `heading jump h${previous} → h${level}: "${(el.textContent ?? '').trim().slice(0, 40)}"`
      );
    }
    previous = level;
  }

  // --- SEO ------------------------------------------------------------------
  const base = route === '/' ? '' : route;
  const title = text('title').trim();
  if (title.length < 10 || title.length > 75) add(route, `title length ${title.length}`);
  // The brand is whichever name the title actually carries: the full name
  // (`og:site_name`) or the short one a tab uses (`application-name`). The values
  // come from the page, not from a literal in this file — one lived here, and after
  // a rename it warned on all 129 pages at once.
  const brand =
    attr('meta[property="og:site_name"]', 'content')?.trim() ??
    attr('meta[name="application-name"]', 'content')?.trim() ??
    '';
  const short = attr('meta[name="application-name"]', 'content')?.trim() ?? '';
  const carried =
    (brand && title.includes(brand)) || (short && title.includes(short)) || (!brand && !short);
  if (!carried && route !== '/404') {
    warn.push(`${route}  title lacks brand (${brand || short}): ${title}`);
  }

  const description = attr('meta[name="description"]', 'content')?.trim() ?? '';
  if (description.length < 50 || description.length > 165)
    add(route, `description length ${description.length}`);

  const canonical = attr('link[rel="canonical"]', 'href');
  // A 404 document deliberately canonicalises to the site root.
  const expected = route === '/404' ? SITE : SITE + base;
  if (canonical !== expected) add(route, `canonical ${canonical} ≠ ${expected}`);

  for (const prop of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
    if (!attr(`meta[property="${prop}"]`, 'content')) add(route, `missing ${prop}`);
  }
  // A relative og:image is silently ignored by every social crawler, which is
  // how a shared link loses its preview card without anyone noticing.
  for (const [selector, name] of [
    ['meta[property="og:image"]', 'og:image'],
    ['meta[name="twitter:image"]', 'twitter:image'],
  ]) {
    const value = attr(selector, 'content') ?? '';
    if (!value.startsWith(`${SITE}/`))
      add(route, `${name} is not absolute on this origin: ${value}`);
  }
  if (!attr('meta[name="twitter:card"]', 'content')) add(route, 'missing twitter:card');

  const robots = attr('meta[name="robots"]', 'content') ?? '';
  const noindex = robots.includes('noindex');
  // Pages that are deliberately excluded from the sitemap but still prerendered.
  const ALLOWED_NOINDEX = new Set(['/zoeken', '/404', '/status']);
  if (ALLOWED_NOINDEX.has(route)) {
    if (!noindex) add(route, 'should be noindex');
  } else if (noindex) {
    add(route, 'unexpectedly noindex');
  }

  const ld = all('script[type="application/ld+json"]');
  if (ld.length === 0) add(route, 'missing JSON-LD');
  if (ld.length > 1) add(route, `${ld.length} JSON-LD blocks (duplicate schema)`);
  for (const el of ld) {
    try {
      const parsed = JSON.parse(el.textContent ?? '');
      if (!parsed['@context']) add(route, 'JSON-LD without @context');
      checkSchema(route, parsed, document);
    } catch {
      add(route, 'JSON-LD is not valid JSON');
    }
  }

  // --- internal links + in-page anchors -------------------------------------
  for (const el of all('a[href]')) {
    const href = el.getAttribute('href');
    if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) continue;
    if (/^[a-z]+:/i.test(href)) continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (!internalPaths.has(clean)) add(route, `dead internal link → ${href}`);
  }

  // --- images ---------------------------------------------------------------
  for (const el of all('img')) {
    const alt = el.getAttribute('alt');
    if (alt === null) add(route, `<img> without alt (${el.getAttribute('src')})`);
    if (!el.getAttribute('loading') && !el.getAttribute('width')) {
      warn.push(`${route}  <img> without loading/width (${el.getAttribute('src')})`);
    }
  }

  // --- ids & aria ------------------------------------------------------------
  const ids = new Map();
  for (const el of all('[id]')) {
    const id = el.getAttribute('id');
    ids.set(id, (ids.get(id) ?? 0) + 1);
  }
  for (const [id, count] of ids) if (count > 1) add(route, `duplicate id "${id}"`);

  for (const el of all('[aria-labelledby], [aria-describedby], [aria-controls]')) {
    for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      for (const token of value.split(/\s+/)) {
        if (!ids.has(token)) add(route, `${attr}="${token}" points at a missing id`);
      }
    }
  }

  // interactive elements must have an accessible name
  for (const el of all('button, a[href]')) {
    const name =
      el.getAttribute('aria-label') ||
      el.getAttribute('aria-labelledby') ||
      el.getAttribute('title') ||
      (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!name) add(route, `unnamed ${el.tagName}`);
  }

  // --- layout risks ---------------------------------------------------------
  const viewportWidth = 320; // smallest screen we support
  for (const el of all('[style*="width"]')) {
    const style = el.getAttribute('style') ?? '';
    const match = style.match(/(?:^|;)\s*width:\s*(\d+)px/);
    if (match && Number(match[1]) > viewportWidth) {
      warn.push(`${route}  inline width ${match[1]}px (${el.tagName})`);
    }
  }
  if (/\bw-screen\b/.test(html)) warn.push(`${route}  uses w-screen (100vw ignores the scrollbar)`);

  // prerendered markup must not be a loading skeleton
  if (/aria-busy="true"/.test(html)) add(route, 'prerendered while still loading');
  if (text('#root').trim().length < 200) add(route, 'root content looks empty');

  checked++;
  dom.window.close();
}

// Anchors must resolve to an id on the page they point at (FAQs, isotopes, hospitals,
// therapies). Without this, deep links silently land at the top of the page.
const idsByRoute = new Map();
for (const file of files) {
  const dir = relative(ROOT, file).split(sep).slice(0, -1).join('/');
  const dom = new JSDOM(readFileSync(file, 'utf8'));
  const set = new Set([...dom.window.document.querySelectorAll('[id]')].map((el) => el.id));
  idsByRoute.set('/' + dir, set);
  dom.window.close();
}

for (const file of files) {
  const dir = relative(ROOT, file).split(sep).slice(0, -1).join('/');
  const dom = new JSDOM(readFileSync(file, 'utf8'));
  for (const el of dom.window.document.querySelectorAll('a[href*="#"]')) {
    const href = el.getAttribute('href');
    if (!href || /^(https?:|mailto:|tel:)/.test(href)) continue;
    const [path, fragment] = href.split('#');
    if (!fragment) continue;
    const targetRoute = path || '/' + dir;
    const targetIds = idsByRoute.get(targetRoute);
    if (!targetIds) continue;
    if (!targetIds.has(fragment)) {
      problems.push(`${'/' + dir}  anchor #${fragment} does not exist on ${targetRoute}`);
    }
  }
  dom.window.close();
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
