/**
 * The client router's route table, derived from `ROUTES`.
 *
 * It used to be typed out by hand in `App.tsx` as `lazyPage(n)` with a numeric
 * index into `ROUTES`. That is a trap: inserting one route shifts every index
 * after it, so `/samenwerken` silently rendered the isotope lab for a while and
 * no gate noticed — the smoke test renders each page from its own module, not
 * through the router. Deriving the children from the same table removes the
 * class of bug instead of fixing one instance of it.
 *
 * `lazy()` must be called once per page, outside render, or React remounts the
 * subtree on every pass; `LAZY` is therefore a module-level map.
 */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { ALIASES, ROUTES } from '../routes';

export type AppRoute =
  | { kind: 'index'; element: LazyExoticComponent<ComponentType> }
  | { kind: 'route'; path: string; element: LazyExoticComponent<ComponentType> }
  | { kind: 'alias'; path: string; to: string }
  | { kind: 'not-found'; path: '*'; element: LazyExoticComponent<ComponentType> };

const LAZY = new Map<number, LazyExoticComponent<ComponentType>>();

const page = (index: number) => {
  let component = LAZY.get(index);
  if (!component) {
    component = lazy(ROUTES[index].load);
    LAZY.set(index, component);
  }
  return component;
};

/** Index of the route that catches everything, and of the home route. */
const NOT_FOUND = ROUTES.findIndex((route) => route.path === '*');
const HOME = ROUTES.findIndex((route) => route.path === '');

export const APP_ROUTES: AppRoute[] = [
  HOME >= 0 ? { kind: 'index' as const, element: page(HOME) } : null,
  ...ROUTES.filter((route) => route.path !== '' && route.path !== '*').map((route) => ({
    kind: 'route' as const,
    path: route.path,
    element: page(ROUTES.indexOf(route)),
  })),
  ...ALIASES.map((alias) => ({ kind: 'alias' as const, path: alias.path, to: alias.to })),
  NOT_FOUND >= 0
    ? { kind: 'not-found' as const, path: '*' as const, element: page(NOT_FOUND) }
    : null,
].filter((entry): entry is AppRoute => entry !== null);

/** The path a reader can actually navigate to, for tests and for the sitemap. */
export const ROUTER_PATHS = APP_ROUTES.flatMap((entry) => {
  if (entry.kind === 'index') return ['/'];
  if (entry.kind === 'alias') return []; // aliases redirect, they are not pages
  if (entry.kind === 'not-found') return []; // the catch-all is not a page either
  return [`/${entry.path}`];
});
