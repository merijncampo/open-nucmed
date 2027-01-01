/**
 * Build-time prerender.
 *
 *   vite build            → dist/client/  (hashed assets, relative base)
 *   vite-node prerender   → writes a static HTML file per route into dist/client
 *
 * Each page is rendered with React DOM's server renderer using the *real*
 * route component and content, so crawlers, social scrapers and no-JS visitors
 * get meaningful markup and per-page <title>/description/OG tags. The client
 * bundle then hydrates the same tree, so the hand-off is seamless.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { JSDOM } from 'jsdom';

import { ROUTES } from '../src/routes';
import { CONTENT_REVIEWED } from '../src/content/site';
import { Layout } from '../src/components/layout/Layout';
import { CATEGORY_META, PROCEDURES } from '../src/content/procedures';
import { ACADEMY_MODULES, CASES } from '../src/content/academy';
import { FAQS, UPDATES } from '../src/content/library';
import { SITE } from '../src/content/site';
import { resolveBasePath } from '../src/lib/site-url';
import { tabTitle } from '../src/lib/title';
import type { HeadIndex } from '../src/lib/head-index';
import { setStats, statsSnapshot } from '../src/lib/stats';
import { buildSchema, serializeJsonLd } from '../src/lib/schema';
import { trailFromList, type CrumbItem } from '../src/lib/trail';

const CLIENT_DIR = join(process.cwd(), 'dist/client');
const BASE_PATH = resolveBasePath(process.env.SITE_BASE_PATH || process.env.VITE_SITE_BASE_PATH);

// Vite does not copy public/ when an explicit outDir is combined with SSR-style
// flows, so mirror it explicitly. Safe to re-run: target is overwritten.
if (existsSync(join(process.cwd(), 'public'))) {
  cpSync(join(process.cwd(), 'public'), CLIENT_DIR, { recursive: true });
}
const manifestPath = join(CLIENT_DIR, 'site.webmanifest');
if (BASE_PATH && existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  manifest.start_url = `${BASE_PATH}/`;
  for (const icon of manifest.icons ?? []) icon.src = `${BASE_PATH}${icon.src}`;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}
const SHELL = readFileSync(join(CLIENT_DIR, 'index.html'), 'utf8');

/**
 * og:image (and twitter:image) must be absolute: social crawlers ignore a
 * relative URL, so a shared link silently lost its preview card. The origin is
 * known at build time (SITE_URL, see vite.config.ts). Done once on the shell,
 * because every page starts from it — the per-route loop below only rewrites
 * the icons, which do need to stay route-relative.
 */
const absoluteImages = (html: string): string =>
  html.replace(
    /(<meta (?:property="og:image"|name="twitter:image") content=")([^"]*)(")/g,
    (_m, open: string, value: string, close: string) =>
      `${open}${value.startsWith('http') ? value : `${SITE.url}${value.startsWith('/') ? '' : '/'}${value}`}${close}`
  );

const SHELL_ABS = absoluteImages(SHELL);

interface PrerenderTarget {
  /** URL path, e.g. /onderzoeken/botscan */
  url: string;
  /** React Router pattern to match, e.g. onderzoeken/:slug */
  pattern: string;
  params: Record<string, string>;
}

const targets: PrerenderTarget[] = [];

for (const route of ROUTES) {
  if (route.path === '*') {
    // Not a real URL: rendered once and written to 404.html below.
    targets.push({ url: '/404', pattern: '*', params: {} });
    continue;
  }

  if (route.path === '') {
    targets.push({ url: '/', pattern: '*', params: {} });
  } else if (route.path === 'onderzoeken/:slug') {
    for (const p of PROCEDURES) {
      targets.push({
        url: `/onderzoeken/${p.slug}`,
        pattern: route.path,
        params: { slug: p.slug },
      });
    }
  } else if (route.path === 'academie/:module') {
    for (const module of ACADEMY_MODULES) {
      targets.push({
        url: `/academie/${module.slug}`,
        pattern: route.path,
        params: { module: module.slug },
      });
    }
  } else if (route.path === 'academie/:module/:lesson') {
    for (const module of ACADEMY_MODULES) {
      for (const lesson of module.lessons) {
        targets.push({
          url: `/academie/${module.slug}/${lesson.slug}`,
          pattern: route.path,
          params: { module: module.slug, lesson: lesson.slug },
        });
      }
    }
  } else if (route.path === 'academie/casussen/:id') {
    for (const c of CASES) {
      targets.push({
        url: `/academie/casussen/${c.id}`,
        pattern: route.path,
        params: { id: c.id },
      });
    }
  } else if (route.path === 'updates/:id') {
    for (const u of UPDATES) {
      targets.push({ url: `/updates/${u.id}`, pattern: route.path, params: { id: u.id } });
    }
  } else {
    targets.push({ url: `/${route.path}`, pattern: route.path, params: {} });
  }
}

/**
 * Real numbers from this build, so /status can never drift from what shipped:
 * page count, gzipped weights of the entry chunks and the content totals.
 */
const measureBuild = async () => {
  const { gzipSync } = await import('node:zlib');
  const assetsDir = join(CLIENT_DIR, 'assets');
  const weights: Array<{ file: string; bytes: number }> = [];

  for (const file of readdirSync(assetsDir)) {
    if (!/\.(js|css)$/.test(file)) continue;
    const base = file.replace(/-[A-Za-z0-9_-]{8}\.(js|css)$/, '.$1');
    // `site` is the shared content chunk; `react` is the framework. Those three
    // are exactly what a first visit downloads.
    if (!/^(index|site|react)\.(js|css)$/.test(base)) continue;
    weights.push({ file: base, bytes: gzipSync(readFileSync(join(assetsDir, file))).length });
  }
  weights.sort((a, b) => b.bytes - a.bytes);

  const css = weights.find((w) => w.file.endsWith('.css'));
  const { PROCEDURES } = await import('../src/content/procedures');
  const { THERAPIES } = await import('../src/content/therapies');
  const { RADIONUCLIDES } = await import('../src/content/radionuclides');
  const { CASES, QUIZ_QUESTIONS, ACADEMY_MODULES } = await import('../src/content/academy');
  const { FAQS, HOSPITALS, GLOSSARY } = await import('../src/content/library');

  setStats({
    // The `*` target is written to 404.html, so it is not a prerendered page of
    // its own: count only the URLs that get an index.html (README counts those).
    pages: targets.filter((t) => t.url !== '/404').length,
    routes: ROUTES.filter((r) => r.path !== '*').length,
    procedures: PROCEDURES.length,
    therapies: THERAPIES.length,
    nuclides: RADIONUCLIDES.length,
    cases: CASES.length,
    faqs: FAQS.length,
    hospitals: HOSPITALS.length,
    sitemapUrls: 0,
    // Deliberately the content date, not the build date: the clock says when the
    // HTML was generated, and a "last checked" label must say when a human did.
    reviewed: contentReviewed,
    css: css ? `${(css.bytes / 1024).toFixed(1).replace('.', ',')} kB` : '—',
    // Everything a first visit downloads: react + entry + shared content + CSS.
    // Truncating to three used to hide the CSS from the table that claims to show
    // the weight of the build.
    files: weights,
    quality: [
      {
        label: 'Toegankelijkheid',
        detail: 'automatische controles; handmatige toets blijft nodig',
      },
      { label: 'CSP zonder unsafe-inline', detail: 'geen inline scripts, stijlen of on*-handlers' },
      { label: '0 externe requests', detail: 'geen CDN, analytics, cookies of fonts van derden' },
    ],
    checks: [
      {
        name: 'format',
        command: 'npm run format:check',
        detail: 'Prettier: één stijl voor de hele repo, geen ruis in diffs',
      },
      {
        name: 'test',
        command: 'npm test',
        detail: 'unittests voor formatteren, verval, zoeken, inhoud, routes en structured data',
      },
      {
        name: 'budget',
        command: 'npm run check:budget',
        detail: 'eerste lading (React, entry, css) onder 120 kB gzip',
      },
      {
        name: 'copy',
        command: 'npm run check:copy',
        detail: 'komma’s, eenheden en lekwaarden in wat de bezoeker leest',
      },
      {
        name: 'a11y',
        command: 'npm run check:a11y',
        detail: `axe-core over ${targets.filter((t) => t.url !== '/404').length} pagina’s, WCAG 2.2 A/AA`,
      },
      {
        name: 'build',
        command: 'npm run build',
        detail: `typecheck → ${targets.length} pagina’s prerenderen → sitemap`,
      },
      {
        name: 'verify',
        command: 'npm run verify',
        detail: 'koppen, meta, ARIA-refs, links, ankers en JSON-LD dat de pagina klopt',
      },
      {
        name: 'css',
        command: 'npm run check:css',
        detail: 'elke gebruikte klasse bestaat in de build',
      },
      {
        name: 'security',
        command: 'npm run check:security',
        detail: 'CSP, headers, externe origins, secrets, source maps',
      },
      {
        name: 'content',
        command: 'npm run check:content',
        detail: 'slugs, nucliden, doses, quizantwoorden en datums',
      },
      {
        name: 'smoke',
        command: 'npm run smoke',
        detail: `${targets.filter((t) => t.url !== '/404').length} routes server-renderen zonder crash`,
      },
    ],
  });

  console.log(
    `content: ${PROCEDURES.length} onderzoeken · ${THERAPIES.length} therapieën · ${RADIONUCLIDES.length} nucliden · ` +
      `${CASES.length} casussen · ${QUIZ_QUESTIONS.length} quizvragen · ${ACADEMY_MODULES.length} modules · ` +
      `${ACADEMY_MODULES.reduce((n, m) => n + m.lessons.length, 0)} lessen · ` +
      `${FAQS.length} FAQ · ${HOSPITALS.length} afdelingen · ${GLOSSARY.length} begrippen`
  );
};

const fullTitle = tabTitle;

const contentReviewed = CONTENT_REVIEWED;

// The route table deliberately does not import the content layer (that would put
// every procedure in the entry chunk); the prerender already has it, so it hands
// it over for the parameterised routes' <title>/description.
const HEAD_INDEX: HeadIndex = {
  procedures: PROCEDURES.map((p) => ({
    slug: p.slug,
    title: p.title,
    purpose: p.purpose,
    category: CATEGORY_META[p.category].label,
    categoryId: p.category,
  })),
  modules: ACADEMY_MODULES.map((m) => ({
    slug: m.slug,
    title: m.title,
    description: m.description,
  })),
  lessons: ACADEMY_MODULES.flatMap((m) =>
    m.lessons.map((l) => ({
      moduleSlug: m.slug,
      slug: l.slug,
      title: l.title,
      goal: l.goal,
    }))
  ),
  cases: CASES.map((c) => ({ id: c.id, title: c.title, indication: c.indication })),
  updates: UPDATES.map((u) => ({ id: u.id, title: u.title, summary: u.summary })),
};

await measureBuild();

let ok = 0;
let failed = 0;

for (const target of targets) {
  const def = ROUTES.find((r) => r.path === (target.url === '/' ? '' : target.pattern));
  if (!def) {
    console.warn('no route definition for', target.url);
    continue;
  }
  const head = def.headFor?.(target.params, HEAD_INDEX) ?? def.head;

  try {
    const Page = (await def.load()).default;

    // Hydration-safety probes: these APIs must not influence the first render.
    const forbidden = new Set<string>();
    const guard = <T extends object>(name: string, target: T) =>
      new Proxy(target, {
        get(obj, prop, receiver) {
          if (typeof prop === 'string' && /^(getItem|matchMedia)$/.test(prop)) forbidden.add(name);
          return Reflect.get(obj, prop, receiver);
        },
      });
    const g = globalThis as unknown as Record<string, unknown>;
    const prev = { window: g.window };
    if (!g.window) {
      g.window = {
        localStorage: guard('localStorage', { getItem: () => null, setItem: () => {} }),
        matchMedia: (_query: string) => {
          forbidden.add('matchMedia');
          return { matches: false, addEventListener() {}, removeEventListener() {} };
        },
        addEventListener() {},
        removeEventListener() {},
        setTimeout: globalThis.setTimeout,
        clearTimeout: globalThis.clearTimeout,
        scrollTo() {},
        innerWidth: 1440,
        location: { href: 'https://open-nucmed.org/' },
      };
    }

    const appHtml = renderToString(
      createElement(
        StaticRouter,
        { location: `${BASE_PATH}${target.url}`, basename: BASE_PATH || '/' },
        createElement(
          Routes,
          null,
          createElement(
            Route,
            { element: createElement(Layout) },
            createElement(Route, {
              path: target.pattern === '*' ? '*' : target.pattern,
              element: createElement(Page),
            })
          )
        )
      )
    );

    if (prev.window === undefined) delete g.window;
    if (forbidden.size > 0) {
      throw new Error(
        `non-deterministic first render: ${[...forbidden].join(', ')} accessed during SSR`
      );
    }

    const dom = new JSDOM(SHELL_ABS);
    const document = dom.window.document;
    const root = document.querySelector('#root');
    if (!root) throw new Error('Prerender shell has no #root');
    root.innerHTML = appHtml;

    // Bundle asset URLs include the configured base path; static files in
    // public/ become route-relative so nested pages work on a project site.
    const depth = target.url === '/' ? 0 : target.url.split('/').filter(Boolean).length;
    const prefix = depth === 0 ? './' : '../'.repeat(depth);
    const relative = (value?: string) =>
      value && !value.startsWith('http') && !value.startsWith('/assets/')
        ? prefix + value.replace(new RegExp(`^${BASE_PATH}/`), '').replace(/^\//, '')
        : value;

    for (const el of document.querySelectorAll(
      'link[rel="icon"], link[rel="alternate icon"], link[rel="apple-touch-icon"], link[rel="manifest"]'
    )) {
      const href = el.getAttribute('href');
      if (href && !href.startsWith('http')) el.setAttribute('href', relative(href) as string);
    }
    const feedLink = document.querySelector('link[rel="alternate"][type="application/atom+xml"]');
    if (feedLink) feedLink.setAttribute('href', `${SITE.url}/updates.xml`);
    // og:image must be an absolute URL: most crawlers and every social preview
    // ignore a relative one, so a shared link lost its card. The build already
    // knows the origin (SITE_URL), so use it here instead of the route-relative
    // rewrite that the icons need.

    // Two titles on purpose: the tab gets the short name (a tab truncates at
    // about thirty characters and the build caps the element at 75), the share
    // cards keep the full site name, which is what a reader recognises in a feed.
    const title = fullTitle(head.title);
    const shareTitle = title.includes(SITE.name) ? title : `${head.title} · ${SITE.name}`;
    const description = head.description;
    // A 404 page has no canonical URL of its own; point it at the site root.
    const canonical =
      target.url === '/404' ? SITE.url : `${SITE.url}${target.url === '/' ? '' : target.url}`;

    const titleElement = document.querySelector('title');
    if (!titleElement) throw new Error('Prerender shell has no title');
    titleElement.textContent = title;
    for (const [selector, attribute, value] of [
      ['meta[name="description"]', 'content', description],
      ['meta[property="og:title"]', 'content', shareTitle],
      ['meta[property="og:description"]', 'content', description],
      ['meta[property="og:url"]', 'content', canonical],
      ['meta[name="twitter:title"]', 'content', shareTitle],
      ['meta[name="twitter:description"]', 'content', description],
      ['link[rel="canonical"]', 'href', canonical],
      ['meta[name="robots"]', 'content', def.noindex ? 'noindex,nofollow' : 'index,follow'],
    ]) {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`Prerender shell is missing ${selector}`);
      element.setAttribute(attribute, value);
    }

    // Replace the site-level JSON-LD with the graph this route actually owns.
    //
    // This used to be hard-coded to "MedicalWebPage + BreadcrumbList" for every
    // page, which silently threw away everything the page itself declared: the
    // FAQ page had no FAQPage node despite rendering all fourteen questions, and
    // an update had no Article. Type, trail and FAQ list now come from the route
    // table (`schema`), with the content index supplying the real names.
    const procedure = target.params.slug
      ? PROCEDURES.find((p) => p.slug === target.params.slug)
      : undefined;
    const update = target.params.id ? UPDATES.find((u) => u.id === target.params.id) : undefined;

    // The trail comes from the rendered <nav aria-label="Kruimelpad"> — the exact
    // words and links the visitor sees, through the same reader the app uses.
    // A page without a breadcrumb publishes no trail; a page with one publishes
    // exactly that trail, so the two can never disagree.
    const visibleItems: CrumbItem[] = [
      ...document.querySelectorAll('nav[aria-label="Kruimelpad"] li'),
    ].map((item) => ({
      name: item.textContent ?? '',
      href:
        item
          .querySelector('a')
          ?.getAttribute('href')
          ?.replace(new RegExp(`^${BASE_PATH}(?=/|$)`), '') || '/',
    }));
    const visible = trailFromList(visibleItems);
    const breadcrumbs = visible.length > 1 ? visible : [];

    const schema = buildSchema({
      url: canonical,
      site: { name: SITE.name, url: SITE.url },
      breadcrumbs,
      page: { title, description },
      website:
        def.schema?.kind === 'website'
          ? { description, searchPath: '/zoeken?q={search_term_string}' }
          : undefined,
      webPage: def.schema?.kind === 'webpage',
      article:
        def.schema?.kind === 'article' && update
          ? { headline: update.title, date: update.date, author: update.author }
          : undefined,
      procedure: procedure
        ? {
            title: procedure.title,
            purpose: procedure.purpose,
            category: { name: CATEGORY_META[procedure.category].label, path: '/onderzoeken' },
          }
        : undefined,
      organization:
        def.schema?.kind === 'organization'
          ? {
              github: SITE.contact.github,
              license: `${SITE.url}/over#licentie`,
            }
          : undefined,
      faqs: def.schema?.faqs ? FAQS : undefined,
    });

    const jsonLd = document.querySelector('script[type="application/ld+json"]');
    if (!jsonLd) throw new Error('Prerender shell has no JSON-LD script');
    jsonLd.id = 'open-nucmed-jsonld';
    jsonLd.textContent = serializeJsonLd(schema);

    // Make the shell's inline fallback copy match the page for no-JS users.
    document.querySelectorAll('noscript').forEach((element) => element.remove());

    const outPath =
      target.url === '/'
        ? join(CLIENT_DIR, 'index.html')
        : target.url === '/404'
          ? // Hosting platforms look for /404.html; it is the React-rendered page, so
            // it inherits the design, the CSP-compatible markup and the noindex meta.
            join(CLIENT_DIR, '404.html')
          : join(CLIENT_DIR, target.url, 'index.html');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, dom.serialize());
    dom.window.close();

    ok++;
  } catch (error) {
    failed++;
    console.error(`✗ ${target.url}`);
    console.error(error instanceof Error ? error.stack?.split('\n').slice(0, 6).join('\n') : error);
  }
}

// staticsearch page is noindex: still prerender so direct visits work offline.
console.log(`\nprerender: ${ok} pages written, ${failed} failed`);
if (failed > 0) process.exit(1);

// Keep sitemap/robots in sync with the route table. Imported (not shelled out)
// so the TypeScript content modules resolve under any supported Node version.
await import('./gen-sitemap.mjs');

// The sitemap is written after the pages, so the /status page is re-rendered once
// with the authoritative URL count instead of a guess.
const urlCount = (
  readFileSync(join(process.cwd(), 'public/sitemap.xml'), 'utf8').match(/<url>/g) ?? []
).length;
if (urlCount !== statsSnapshot().sitemapUrls) {
  setStats({ ...statsSnapshot(), sitemapUrls: urlCount });
  const page = await ROUTES.find((r) => r.path === 'status')?.load();
  if (page) {
    const html = renderToString(
      createElement(
        StaticRouter,
        { location: `${BASE_PATH}/status`, basename: BASE_PATH || '/' },
        createElement(
          Routes,
          null,
          createElement(
            Route,
            { element: createElement(Layout) },
            createElement(Route, { path: 'status', element: createElement(page.default) })
          )
        )
      )
    );
    const dom = new JSDOM(readFileSync(join(CLIENT_DIR, 'status/index.html'), 'utf8'));
    const root = dom.window.document.querySelector('#root');
    if (!root) throw new Error('Prerendered status page has no #root');
    root.innerHTML = html;
    writeFileSync(join(CLIENT_DIR, 'status/index.html'), dom.serialize());
    dom.window.close();
    console.log(`re-rendered /status with ${urlCount} sitemap URLs`);
  }
}
