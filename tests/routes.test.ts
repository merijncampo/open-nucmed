import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROUTES, ALIASES } from '../src/routes';
import { SITE } from '../src/content/site';
import { pageTitle, tabTitle, TITLE_MAX } from '../src/lib/title';
import { DEFAULT_SITE_URL } from '../src/lib/site-url';
import { PROCEDURES } from '../src/content/procedures';
import { ACADEMY_MODULES, CASES, LESSON_INDEX } from '../src/content/academy';
import { UPDATES } from '../src/content/library';
import type { HeadIndex } from '../src/lib/head-index';

/**
 * The route table is the single source of truth for the router, the prerenderer
 * and the sitemap. A typo here does not throw — it silently ships a page with the
 * wrong head or drops a URL from the sitemap — so the invariants are tested.
 */
describe('route table', () => {
  it('has unique paths', () => {
    const paths = ROUTES.map((route) => route.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('has exactly one catch-all and no other wildcard', () => {
    expect(ROUTES.filter((route) => route.path.includes('*'))).toHaveLength(1);
    expect(ROUTES.find((route) => route.path.includes('*'))?.path).toBe('*');
  });

  it('uses URL-safe kebab-case paths', () => {
    for (const route of ROUTES) {
      if (route.path === '*' || route.path === '') continue;
      expect(route.path, route.path).toMatch(/^[a-z0-9]+(?:[-/][a-z0-9:]+)*$/);
    }
  });

  it('publishes both names in the shell, the way the site declares them', () => {
    // `verify-dist` reads these two meta tags to decide whether a title carries the
    // brand, and `og:site_name` is also what a share card shows. They were a
    // literal in index.html and a literal in the checker; now one place each.
    const shell = readFileSync('index.html', 'utf8');
    expect(shell).toContain(`<meta property="og:site_name" content="${SITE.name}" />`);
    expect(shell).toContain(`<meta name="application-name" content="${SITE.shortName}" />`);
  });

  it('keeps every head within the length the verify gate enforces', () => {
    // The name is long — it is the name in the header — and the suffix is the
    // full one, so ~26 characters of the 75 are spent before the page says
    // anything. That is the price of not abbreviating the brand in the tab; the
    // remaining budget is what the title has to work with, and this list says
    // which route is over instead of failing 42 pages deep in `verify-dist`
    // without a name.
    const over: string[] = [];
    for (const route of ROUTES) {
      const full = tabTitle(route.head.title);
      // `verify-dist.mjs` fails a built page outside 10–75 characters.
      expect(full.length, `${route.path}: ${full}`).toBeGreaterThanOrEqual(10);
      if (full.length > TITLE_MAX) over.push(`${route.path} (${full.length}): ${full}`);
    }
    expect(over, `titels boven ${TITLE_MAX} tekens`).toEqual([]);

    // The long form is what a share card and the structured data use; it may be
    // long, but it must not be the *only* form.
    for (const route of ROUTES) {
      expect(pageTitle(route.head.title)).toContain(SITE.name);
      expect(tabTitle(route.head.title).length).toBeLessThanOrEqual(TITLE_MAX);
    }

    const bad = ROUTES.filter(
      (route) => route.head.description.length < 50 || route.head.description.length > 165
    );
    expect(bad.map((route) => `${route.path}: ${route.head.description.length}`)).toEqual([]);
  });

  it('marks the parameterised routes as sitemap entries', () => {
    for (const path of [
      'onderzoeken/:slug',
      'academie/:module',
      'academie/:module/:lesson',
      'academie/casussen/:id',
      'updates/:id',
    ]) {
      expect(ROUTES.find((route) => route.path === path)?.sitemap, path).toBe(true);
    }
  });

  it('never puts the 404, search or status page in the sitemap', () => {
    for (const path of ['*', 'zoeken', 'status']) {
      const route = ROUTES.find((candidate) => candidate.path === path);
      expect(route, path).toBeDefined();
      expect(route?.sitemap ?? false, path).toBe(false);
    }
  });

  it('has a headFor on every parameterised route', () => {
    for (const route of ROUTES.filter((candidate) => candidate.path.includes(':'))) {
      expect(route.headFor, route.path).toBeTypeOf('function');
    }
  });

  it('gives every parameterised route its own title and description', () => {
    // The static `head` is only a fallback. What a crawler and a shared link see
    // is `headFor`, so it has to resolve for every real slug — and the result has
    // to pass the same length rules as the fallback.
    const index: HeadIndex = {
      procedures: PROCEDURES.map((p) => ({ slug: p.slug, title: p.title, purpose: p.purpose })),
      modules: ACADEMY_MODULES.map((m) => ({
        slug: m.slug,
        title: m.title,
        description: m.description,
      })),
      lessons: LESSON_INDEX.map(({ module, lesson }) => ({
        moduleSlug: module.slug,
        slug: lesson.slug,
        title: lesson.title,
        goal: lesson.goal,
      })),
      cases: CASES.map((c) => ({ id: c.id, title: c.title, indication: c.indication })),
      updates: UPDATES.map((u) => ({ id: u.id, title: u.title, summary: u.summary })),
    };

    const target = (path: string, params: Record<string, string>) => {
      const route = ROUTES.find((candidate) => candidate.path === path);
      expect(route, path).toBeDefined();
      const head = route!.headFor!(params, index);
      expect(head, `${path} ${JSON.stringify(params)}`).not.toBeNull();
      return head!;
    };

    for (const procedure of PROCEDURES) {
      const head = target('onderzoeken/:slug', { slug: procedure.slug });
      expect(head.description.length, procedure.slug).toBeGreaterThanOrEqual(50);
      expect(head.description.length, procedure.slug).toBeLessThanOrEqual(165);
    }
    for (const module of ACADEMY_MODULES) {
      target('academie/:module', { module: module.slug });
      for (const lesson of module.lessons) {
        const head = target('academie/:module/:lesson', {
          module: module.slug,
          lesson: lesson.slug,
        });
        // The lesson title alone is short ("Ruis, resolutie en counts"); the
        // template adds "— les", and a crawler truncates around 60 characters.
        expect(head.title.length, lesson.slug).toBeLessThanOrEqual(80);
        expect(head.description.length, lesson.slug).toBeLessThanOrEqual(165);
      }
    }
    for (const teachingCase of CASES) target('academie/casussen/:id', { id: teachingCase.id });
    for (const update of UPDATES) target('updates/:id', { id: update.id });

    // An unknown id must fall back to the static head, not throw or render "null".
    const route = ROUTES.find((candidate) => candidate.path === 'onderzoeken/:slug')!;
    expect(route.headFor!({ slug: 'bestaat-niet' }, index)).toBeNull();
  });

  it('aliases old URLs to real routes', () => {
    const real = new Set(ROUTES.map((route) => route.path));
    for (const alias of ALIASES) {
      expect(real.has(alias.to), `${alias.path} → ${alias.to}`).toBe(true);
      expect(real.has(alias.path), `${alias.path} shadows a real route`).toBe(false);
    }
  });
});

/**
 * The sitemap is generated from the route table plus the content layer, and the
 * one bug that reached production was exactly there: a parameterised route that
 * nobody expanded shipped `/academie/:module` to Google. The generator now refuses
 * to write a pattern, so these tests pin the property rather than the script.
 */
describe('sitemap', () => {
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  it('is committed with the public origin, whatever SITE_URL was set', () => {
    // `npm run build` writes sitemap.xml to public/ *and* to dist/client (the
    // feed and robots.txt are part of the tracked source of truth). So a build
    // with SITE_URL set — the container job does exactly that to prove the knob
    // reaches every absolute URL — rewrites the tracked file in the working tree.
    // The tests then ran against a different origin depending on what had been
    // built last, which is how this passed locally and failed in CI.
    //
    // Caught by its effect: every URL must be on the default origin, so a
    // self-hosted build leaves a diff instead of a silently different test input.
    for (const loc of locs) {
      expect(loc.startsWith(`${DEFAULT_SITE_URL}/`), `${loc} is not on ${DEFAULT_SITE_URL}`).toBe(
        true
      );
    }
  });

  it('omits misleading global last-modified dates', () => {
    expect(sitemap).not.toContain('<lastmod>');
  });

  it('contains no route patterns', () => {
    for (const loc of locs) {
      // Only the scheme colon is allowed: `https://` is not a route pattern.
      const withoutScheme = loc.replace(/^https?:\/\//, '');
      expect(withoutScheme, 'a URL pattern leaked into the sitemap').not.toMatch(/[:*]/);
    }
  });

  it('lists every lesson and every module', () => {
    // A lesson that is prerendered but not in the sitemap is a page nobody finds;
    // a lesson in the sitemap that is not prerendered is a 404.
    for (const module of ACADEMY_MODULES) {
      expect(locs).toContain(`${DEFAULT_SITE_URL}/academie/${module.slug}`);
      for (const lesson of module.lessons) {
        expect(locs).toContain(`${DEFAULT_SITE_URL}/academie/${module.slug}/${lesson.slug}`);
      }
    }
  });

  it('has no duplicate URLs', () => {
    expect(new Set(locs).size).toBe(locs.length);
  });

  it('gives every module a URL that is not shadowed by a page', () => {
    // This is the bug the duplicate check found: the module was called `hotlab`,
    // and `/academie/hotlab` is the simulator. React Router prefers the static
    // segment, so the module existed, was prerendered, and could not be reached —
    // and its URL was in the sitemap twice. A static route under `academie/` must
    // never be a module slug.
    const staticUnderAcademy = ROUTES.filter(
      (r) => r.path.startsWith('academie/') && !r.path.includes(':')
    ).map((r) => r.path.slice('academie/'.length));
    for (const module of ACADEMY_MODULES) {
      expect(staticUnderAcademy, `module slug "${module.slug}" shadows a page`).not.toContain(
        module.slug
      );
    }
  });
});

describe('the sitemap generator', () => {
  const raw = readFileSync('scripts/gen-sitemap.mjs', 'utf8');

  it('only writes the tracked copy when the origin is the public one', () => {
    // Writing public/ unconditionally put the container job's test origin
    // (`https://nucmed.example.nl`) into a tracked file. That is a diff nobody
    // asked for, and tests reading public/ then saw a different origin than CI.
    expect(raw).toContain('const writesSource = !BASE || BASE === DEFAULT_SITE_URL;');
    expect(raw).toMatch(
      /for \(const dir of writesSource \? \['public', 'dist\/client'\] : \['dist\/client'\]\)/
    );
  });

  it('still writes the served copy for a custom origin', () => {
    // The reason the second write exists: dist/client is what the image serves,
    // and a self-hosted build that only updated public/ would ship the old URLs.
    expect(raw).toContain("'dist/client'");
    expect(raw).toContain("writeFileSync(join(dir, 'sitemap.xml'), xml)");
    expect(raw).toContain("writeFileSync(join(dir, 'robots.txt'), robots)");
  });
});
