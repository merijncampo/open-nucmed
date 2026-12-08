// Generates public/sitemap.xml and public/robots.txt from the route table and
// the content layer, so new procedures, cases and updates are discoverable
// without manual edits.  Runs automatically after a prerender.
//
// Determinism: `<lastmod>` is the date of the last commit that touched content,
// not "today". A clock date would differ on every run, so the maintenance
// workflow could never report "no drift" and every build would produce a diff.
// `SOURCE_DATE_EPOCH` is honoured for reproducible builds.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const BASE = 'https://open-nucmed.org';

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
  'academie/casussen/:id': 0.5,
  'updates/:id': 0.5,
  contact: 0.4,
  vacatures: 0.3,
  privacy: 0.2,
};

let procedures = [];
let cases = [];
let updates = [];

const collect = async () => {
  ({ PROCEDURES: procedures } = await import('../src/content/procedures.ts'));
  ({ CASES: cases } = await import('../src/content/academy.ts'));
  ({ UPDATES: updates } = await import('../src/content/library.ts'));
};
await collect();

const urlFor = (path) =>
  ({
    'onderzoeken/:slug': procedures.map((p) => `/onderzoeken/${p.slug}`),
    'academie/casussen/:id': cases.map((c) => `/academie/casussen/${c.id}`),
    'updates/:id': updates.map((u) => `/updates/${u.id}`),
  })[path] ?? [`/${path}`];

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

writeFileSync('public/sitemap.xml', xml);
writeFileSync(
  'public/robots.txt',
  `User-agent: *
Allow: /
Disallow: /zoeken
Disallow: /404

Sitemap: ${BASE}/sitemap.xml
`
);
console.log(`wrote public/sitemap.xml (${urls.length} urls) and public/robots.txt`);
