import { describe, expect, it } from 'vitest';
import { ROUTES, ALIASES } from '../src/routes';
import { SITE } from '../src/content/site';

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

  it('aliases old URLs to real routes', () => {
    const real = new Set(ROUTES.map((route) => route.path));
    for (const alias of ALIASES) {
      expect(real.has(alias.to), `${alias.path} → ${alias.to}`).toBe(true);
      expect(real.has(alias.path), `${alias.path} shadows a real route`).toBe(false);
    }
  });
});
