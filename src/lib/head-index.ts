/**
 * The minimal slice of content a route needs to produce its `<head>`.
 *
 * Parameterised routes (`/onderzoeken/:slug`, `/updates/:id`, …) want a real
 * title and description, not the generic fallback. Importing the content files
 * for that would drag all 18 procedures, 24 departments and the glossary into
 * the entry chunk — `routes.ts` is loaded before the first paint. So the index
 * is passed in: `scripts/prerender.tsx` hands over the full content it already
 * has, and the client passes whatever the page's own (lazy) content module
 * exports. Missing a section simply means "use the fallback".
 */

export interface HeadIndexItem {
  slug: string;
  title: string;
  purpose: string;
  /** Display label of the procedure's category, for the breadcrumb trail. */
  category?: string;
  /** That category's tab id on /onderzoeken (the `#filter=` target). */
  categoryId?: string;
}

export interface HeadIndex {
  procedures?: ReadonlyArray<HeadIndexItem>;
  cases?: ReadonlyArray<{ id: string; title: string; indication: string }>;
  updates?: ReadonlyArray<{ id: string; title: string; summary: string }>;
}
