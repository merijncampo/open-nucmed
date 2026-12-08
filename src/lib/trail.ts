/**
 * The breadcrumb trail, read from the breadcrumb the visitor actually sees.
 *
 * `PageHeader` renders a `<nav aria-label="Kruimelpad">` on every page that has
 * one. That markup is the only place the trail is written down: the words come
 * from the page's own content ("Casussen", not the `<title>` "Casusbibliotheek"),
 * and the links are the ones that are really clickable. So the browser, the
 * prerenderer and the verify gate all describe the trail from that list, and
 * "visible breadcrumb = published trail" holds by construction.
 *
 * Before this, three lists existed: the component's `breadcrumbs` prop, a `trail`
 * in the route table for the build, and a `trail` in `useSeo` for the client.
 * They drifted — the FAQ page published no questions at all, and the case page
 * advertised "Casusbibliotheek" where the page says "Casussen".
 */
import type { TrailCrumb } from './schema';

/** The two facts a crumb needs: the words and, for a link, the target. */
export interface CrumbItem {
  name: string;
  href?: string;
}

/**
 * Turn list items into a trail. The last item has no link (it is the page you
 * are on); everything else must point somewhere, and only root-absolute targets
 * are accepted — `new URL()` resolution would quietly mark the home crumb as the
 * current page.
 */
export function trailFromList(items: CrumbItem[]): TrailCrumb[] {
  return items
    .map(({ name, href }) => ({
      name: name.replace(/\s+/g, ' ').trim(),
      path: href && href.startsWith('/') ? href : '/',
    }))
    .filter((crumb) => crumb.name.length > 0);
}

/** Browser side: read the rendered nav. */
export function readVisibleTrail(root: ParentNode): TrailCrumb[] {
  const nav = root.querySelector('nav[aria-label="Kruimelpad"]');
  if (!nav) return [];
  const items: CrumbItem[] = Array.from(nav.querySelectorAll('li')).map((item) => ({
    name: item.textContent ?? '',
    href: item.querySelector('a')?.getAttribute('href') ?? undefined,
  }));
  return trailFromList(items);
}
