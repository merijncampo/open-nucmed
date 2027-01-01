import { useEffect } from 'react';
import { SITE } from '../content/site';
import { pageTitle, tabTitle } from './title';
import { buildSchema, type SchemaInput } from './schema';
import { readVisibleTrail } from './trail';
import type { FAQItem } from './types';

/** What a page can say about itself beyond title and description. */
export interface SeoSchema {
  kind?: 'website' | 'webpage' | 'article' | 'medical';
  faqs?: FAQItem[];
  procedure?: SchemaInput['procedure'];
  article?: SchemaInput['article'];
}

interface SeoOptions {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  schema?: SeoSchema;
}

const absolute = (path = '/') => `${SITE.url}${path === '/' ? '' : path}`;

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * The prerendered HTML carries one JSON-LD block with a stable id; the client
 * rewrites that node instead of appending a second one. Both sides go through
 * `buildSchema`, so the graph a crawler reads before hydration is the graph the
 * app keeps afterwards — not "MedicalWebPage, plus a stray FAQPage".
 */
const JSONLD_ID = 'open-nucmed-jsonld';

/**
 * Client-side document head management for the SPA.
 * Keeps titles, descriptions, OG/Twitter cards and JSON-LD in sync per route.
 */
export function useSeo({
  title,
  description,
  path = '/',
  type = 'website',
  noindex,
  schema,
}: SeoOptions) {
  useEffect(() => {
    const fullTitle = pageTitle(title);
    document.title = tabTitle(title);

    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', absolute(path));
    setMeta('property', 'og:site_name', SITE.name);
    setMeta('property', 'og:locale', SITE.locale);
    setMeta('name', 'twitter:card', 'summary_large_image');
    // Absolute, like the prerendered shell: a relative image is ignored by every
    // social crawler. Same origin as the canonical, so a self-hosted copy shows
    // its own domain in its own preview card.
    setMeta('property', 'og:image', `${SITE.url}/og-image.png`);
    setMeta('name', 'twitter:image', `${SITE.url}/og-image.png`);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);

    setLink('canonical', absolute(path));
    let alternate = document.head.querySelector<HTMLLinkElement>(
      'link[rel="alternate"][type="text/markdown"]'
    );
    if (noindex) {
      alternate?.remove();
    } else {
      if (!alternate) {
        alternate = document.createElement('link');
        alternate.rel = 'alternate';
        alternate.type = 'text/markdown';
        document.head.appendChild(alternate);
      }
      alternate.href = `${SITE.url}${path === '/' ? '/index' : path}.md`;
    }

    let script = document.getElementById(JSONLD_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = JSONLD_ID;
      document.head.appendChild(script);
    }
    const kind = schema?.kind ?? (type === 'article' ? 'article' : 'medical');
    script.textContent = JSON.stringify(
      buildSchema({
        url: absolute(path),
        site: { name: SITE.name, url: SITE.url },
        // Read from the breadcrumb the page just rendered: one source of truth for
        // the crumb a reader sees and the crumb a crawler reads.
        breadcrumbs: readVisibleTrail(document).map((crumb) => ({
          ...crumb,
          path: crumb.path?.startsWith('/')
            ? crumb.path.replace(
                new RegExp(`^${import.meta.env.BASE_URL.replace(/\/$/, '')}(?=/|$)`),
                ''
              ) || '/'
            : '/',
        })),
        page: { title: fullTitle, description },
        website:
          kind === 'website'
            ? { description, searchPath: '/zoeken?q={search_term_string}' }
            : undefined,
        webPage: kind === 'webpage',
        article: kind === 'article' ? schema?.article : undefined,
        procedure: schema?.procedure,
        faqs: schema?.faqs,
      })
    );
  }, [title, description, path, type, noindex, schema]);
}
