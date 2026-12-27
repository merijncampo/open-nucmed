/**
 * The canonical origin of a build.
 *
 * The default build origin is https://open-nucmed.org; it does not establish that
 * the domain is registered or the site is deployed. The same source is
 * meant to be copied by a hospital, a university or a department and served
 * from their own hostname (see docs/deploy-docker.md). Every absolute URL the
 * build writes — canonical links, og:url, og:image, the sitemap, robots.txt and
 * the JSON-LD — comes from this one value, because a copy that canonicalises to
 * someone else's domain is invisible to search engines and its shared links
 * point at the wrong place.
 *
 * Rules, deliberately strict:
 *  - an absolute http(s) origin, no path, no query (a path would silently
 *    corrupt every URL that gets concatenated with it);
 *  - no trailing slash (the concatenations already add one);
 *  - the default is a placeholder origin until a public deployment is confirmed.
 */
export const DEFAULT_SITE_URL = 'https://open-nucmed.org';

export function resolveSiteUrl(raw?: string | null): string {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (!value) return DEFAULT_SITE_URL;
  if (!/^https?:\/\/[^/\s?#]+$/i.test(value)) {
    throw new Error(
      `SITE_URL must be an absolute origin like https://open-nucmed.org (no path, no trailing slash); got: ${raw}`
    );
  }
  return value;
}

/** True when a build uses an origin other than the default placeholder. */
export const isSelfHosted = (url: string): boolean => url !== DEFAULT_SITE_URL;
