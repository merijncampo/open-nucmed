/**
 * `gen-sitemap.mjs` is a dependency-free plain-JS build script: it is executed for
 * its side effects (writing `public/sitemap.xml` and `public/robots.txt`) rather
 * than for its exports, so an empty module declaration is enough to let the
 * type-checked prerender import it.
 */
export {};
