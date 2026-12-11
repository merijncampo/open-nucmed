import { SITE } from '../content/site';

/**
 * The page title as the tab and the search result show it.
 *
 * One function, because three places build the same string — the client
 * (`useSeo`), the prerenderer and the route test — and they drifted apart the
 * moment the suffix changed: the router test passed while `verify-dist` failed on
 * 42 pages, because each had its own copy of `${title} · ${SITE.name}`.
 *
 * If a title already mentions the name (some hand-written ones say "Over
 * Nucleaire Geneeskunde Info"), it is left alone rather than suffixed twice.
 */
export const pageTitle = (title: string): string =>
  title.includes(SITE.name) ? title : `${title} · ${SITE.name}`;

/**
 * The same title for the browser tab, where the budget is real.
 *
 * A tab shows about thirty characters before it truncates, and `verify-dist.mjs`
 * fails a page whose `<title>` is longer than 75 — a limit the head has to respect
 * even though no human reads that far. The mobile name is therefore short
 * (`SITE.shortName`), while `og:title` and the `<h1>` keep the full one, so a share
 * card is not abbreviated for a constraint that does not apply to it.
 */
export const tabTitle = (title: string): string =>
  title.includes(SITE.shortName) ? title : `${title} · ${SITE.shortName}`;

/** The longest a full title may be; `verify-dist.mjs` fails above this. */
export const TITLE_MAX = 75;
