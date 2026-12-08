import { describe, expect, it } from 'vitest';
import { ROUTES, ALIASES } from '../src/routes';
import { SITE } from '../src/content/site';
import { PROCEDURES } from '../src/content/procedures';
import { CASES } from '../src/content/academy';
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

  it('keeps every head within the length the verify gate enforces', () => {
    for (const route of ROUTES) {
      const full = route.head.title.includes(SITE.name)
        ? route.head.title
        : `${route.head.title} · ${SITE.name}`;
      // `verify-dist.mjs` fails a built page outside 10–75 characters.
      expect(full.length, `${route.path}: ${full}`).toBeGreaterThanOrEqual(10);
      expect(full.length, `${route.path}: ${full}`).toBeLessThanOrEqual(75);
      expect(route.head.description.length, `${route.path}`).toBeGreaterThanOrEqual(50);
      expect(route.head.description.length, `${route.path}`).toBeLessThanOrEqual(165);
    }
  });

  it('marks the parameterised routes as sitemap entries', () => {
    for (const path of ['onderzoeken/:slug', 'academie/casussen/:id', 'updates/:id']) {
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
