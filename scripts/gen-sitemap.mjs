// Generates public/sitemap.xml and public/robots.txt from the route table and
// the content layer, so new procedures, cases and updates are discoverable
// without manual edits.  Runs automatically after a prerender.
//
// Determinism: `<lastmod>` is the date of the last commit that touched content,
// not "today". A clock date would differ on every run, so the maintenance
// workflow could never report "no drift" and every build would produce a diff.
// `SOURCE_DATE_EPOCH` is honoured for reproducible builds.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_SITE_URL } from '../src/lib/site-url.ts';
import { join } from 'node:path';

// The canonical origin is chosen once, in vite.config.ts (SITE_URL), and handed
// to the post-build scripts through the environment. Falls back to the public
// site so running this file on its own still produces a valid sitemap.
// `||` on purpose: the Docker build passes SITE_URL="" by default, and an empty
// string is not nullish — it would win over the fallback and empty every URL.
const BASE = (process.env.SITE_URL || process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(
  /\/+$/,
  ''
);

// `public/` is the tracked copy of the sitemap, robots.txt and the feed. It is
// only rewritten when SITE_URL is the default origin or absent: a build that
// canonicalises to another host — `docker build --build-arg SITE_URL=...`, which
// the container job runs on purpose — must still produce the right files in
// dist/client, but it must not leave someone else's domain in the commit diff.
// The symptom that found this: the tests read public/sitemap.xml, so they passed
// locally and failed in CI depending on which build had run last.
const writesSource = !BASE || BASE === DEFAULT_SITE_URL;

const contentDate = () => {
  const epoch = process.env.SOURCE_DATE_EPOCH;
  if (epoch && /^\d+$/.test(epoch))
    return new Date(Number(epoch) * 1000).toISOString().slice(0, 10);
  const gitDate = (args) => {
    try {
      const iso = execFileSync('git', ['log', '-1', '--format=%cs', ...args], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : null;
    } catch {
      return null;
    }
  };
  // Prefer "last time content changed"; a shallow clone may not know that, in which
  // case the HEAD commit date is still stable across rebuilds of the same commit.
  return (
    gitDate(['--', 'src/content']) ??
    gitDate([]) ??
    // Not a git checkout at all (a tarball): the clock is the last resort.
    new Date().toISOString().slice(0, 10)
  );
};

// `src/routes.ts` is the single source of truth for which routes exist. Parse the
// literal `path: '...'` entries (and their `sitemap: false` opt-outs) instead of
// importing TS into this dependency-free Node script.
const source = readFileSync('src/routes.ts', 'utf8');

const routeBlocks = [...source.matchAll(/\{\s*\n\s*path: '([^']*)'/g)].map((match, index, all) => {
  const start = match.index ?? 0;
  const end = index + 1 < all.length ? (all[index + 1].index ?? source.length) : source.length;
  const block = source.slice(start, end);
  return {
    path: match[1],
    // `*` is the 404 page, noindex routes never belong in a sitemap, and
    // parameterised routes are expanded from the content layer below.
    excluded: /sitemap:\s*false/.test(block) || /noindex:\s*true/.test(block) || match[1] === '*',
  };
});

const priorities = {
  '': 1.0,
  onderzoeken: 0.9,
  therapie: 0.9,
  voorbereiding: 0.9,
  veiligheid: 0.8,
  academie: 0.8,
  locaties: 0.7,
  faq: 0.7,
  kennisbank: 0.7,
  'kennisbank/isotopen': 0.7,
  'academie/casussen': 0.7,
  'academie/isotopen': 0.7,
  praktisch: 0.6,
  status: 0.3,
  'academie/quiz': 0.6,
  updates: 0.6,
  over: 0.5,
  'onderzoeken/:slug': 0.8,
  'academie/:module': 0.7,
  'academie/:module/:lesson': 0.7,
  'academie/casussen/:id': 0.5,
  'updates/:id': 0.5,
  contact: 0.4,
  vacatures: 0.3,
  privacy: 0.2,
};

let procedures = [];
let cases = [];
let updates = [];
let modules = [];

const collect = async () => {
  ({ PROCEDURES: procedures } = await import('../src/content/procedures.ts'));
  ({ CASES: cases, ACADEMY_MODULES: modules } = await import('../src/content/academy.ts'));
  ({ UPDATES: updates } = await import('../src/content/library.ts'));
};
await collect();

/**
 * Every parameterised route has to be listed here.
 *
 * The previous version fell back to `[/${path}]`, which put the *pattern* in the
 * sitemap: `/academie/:module`. Google got 54 URLs of which two were guaranteed
 * 404s with a colon in the path. The fallback is gone; an unexpanded pattern is
 * now a build error, which is the only way this cannot come back.
 */
const urlFor = (path) =>
  ({
    'onderzoeken/:slug': procedures.map((p) => `/onderzoeken/${p.slug}`),
    'academie/:module': modules.map((m) => `/academie/${m.slug}`),
    'academie/:module/:lesson': modules.flatMap((m) =>
      m.lessons.map((l) => `/academie/${m.slug}/${l.slug}`)
    ),
    'academie/casussen/:id': cases.map((c) => `/academie/casussen/${c.id}`),
    'updates/:id': updates.map((u) => `/updates/${u.id}`),
  })[path] ?? (path.includes(':') ? [] : [`/${path}`]);

const urls = routeBlocks
  .filter((route) => !route.excluded)
  .flatMap((route) =>
    urlFor(route.path).map((path) => ({
      path,
      priority: priorities[route.path] ?? 0.5,
      changefreq:
        route.path.endsWith('/:slug') || route.path.startsWith('onderzoeken')
          ? 'monthly'
          : 'yearly',
    }))
  );

const unexpanded = routeBlocks.filter(
  (route) => !route.excluded && route.path.includes(':') && !(urls.length && priorities[route.path])
);
const dangling = urls.filter((u) => u.path.includes(':'));
if (dangling.length > 0 || unexpanded.length > 0) {
  console.error(
    'sitemap: een route met een parameter is niet uitgevouwen:',
    [...unexpanded.map((r) => r.path), ...dangling.map((u) => u.path)].join(', ')
  );
  process.exit(1);
}

const lastmod = contentDate();

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${BASE}${u.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority.toFixed(1)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

// Written twice: public/ is the tracked source of truth for the public site, and
// dist/client is what the build actually serves. Without the second write the
// image copy would still contain the URLs of the previous build.
// Atom feed for /updates. Written next to the sitemap, in the same two places,
// because a feed that only exists in public/ never reaches the deployed site.
const { buildAtomFeed } = await import('../src/lib/feed.ts');
const { UPDATES } = await import('../src/content/library.ts');
const feed = buildAtomFeed(UPDATES, BASE);
const { buildLlmsText } = await import('../src/lib/llms.ts');
const llms = buildLlmsText(BASE);

const robots = `User-agent: *
Allow: /
Disallow: /zoeken
Disallow: /404

Sitemap: ${BASE}/sitemap.xml
`;
const written = [];
for (const dir of writesSource ? ['public', 'dist/client'] : ['dist/client']) {
  if (!existsSync(dir)) continue;
  writeFileSync(join(dir, 'sitemap.xml'), xml);
  writeFileSync(join(dir, 'robots.txt'), robots);
  writeFileSync(join(dir, 'updates.xml'), feed);
  writeFileSync(join(dir, 'llms.txt'), llms);
  written.push(dir);
}
console.log(
  `wrote sitemap.xml (${urls.length} urls), robots.txt, updates.xml and llms.txt for: ${written.join(', ')} (${BASE})`
);
