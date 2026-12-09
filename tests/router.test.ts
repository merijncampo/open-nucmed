import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ROUTES } from '../src/routes';
import { APP_ROUTES, ROUTER_PATHS } from '../src/lib/router';

/**
 * The router table used to be hand-written with numeric indices into ROUTES.
 * Adding one route shifted every index after it, and `/samenwerken` rendered the
 * isotope lab in the built site without a single gate failing. These tests pin
 * the properties that make that impossible now.
 */
describe('client router', () => {
  it('has exactly one route per page in the shared table', () => {
    const pages = ROUTES.filter((route) => route.path !== '' && route.path !== '*');
    const routed = APP_ROUTES.filter((route) => route.kind === 'route');
    expect(routed.map((route) => route.path).sort()).toEqual(pages.map((r) => r.path).sort());
  });

  it('keeps the home route as the index and the catch-all last', () => {
    expect(APP_ROUTES[0].kind).toBe('index');
    expect(APP_ROUTES[APP_ROUTES.length - 1].kind).toBe('not-found');
    expect(APP_ROUTES.filter((route) => route.kind === 'index')).toHaveLength(1);
  });

  it('does not list a path twice, and every alias points at a real route', () => {
    const paths = APP_ROUTES.flatMap((route) =>
      route.kind === 'alias' || route.kind === 'index' ? [] : [route.path]
    );
    expect(new Set(paths).size).toBe(paths.length);
    const real = new Set<string>(ROUTES.map((route) => route.path));
    for (const route of APP_ROUTES) {
      if (route.kind === 'alias') expect(real.has(route.to), route.to).toBe(true);
    }
  });

  it('exposes the navigable paths for /samenwerken without shifting the rest', () => {
    // The specific regression: the partners page must resolve to its own route.
    expect(ROUTER_PATHS).toContain('/samenwerken');
    const index = ROUTER_PATHS.indexOf('/samenwerken');
    expect(ROUTER_PATHS[index - 1]).toBe('/over');
    expect(ROUTER_PATHS[index + 1]).toBe('/status');
  });

  it('is derived, not typed out: App.tsx has no lazyPage(index)', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain('APP_ROUTES.map');
    expect(app).not.toMatch(/lazyPage\(/);
    // A literal index into ROUTES outside src/lib/router.ts is the smell.
    expect(app).not.toMatch(/ROUTES\[\d+\]/);
  });
});
