import { useEffect } from 'react';
import { SITE } from '../content/site';

interface SeoOptions {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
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

/** The prerenderer replaces the shell's JSON-LD; reuse that node so pages never duplicate it. */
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
  jsonLd,
}: SeoOptions) {
  useEffect(() => {
    const fullTitle = title.includes(SITE.name) ? title : `${title} · ${SITE.name}`;
    document.title = fullTitle;

    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', absolute(path));
    setMeta('property', 'og:site_name', SITE.name);
    setMeta('property', 'og:locale', SITE.locale);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);

    setLink('canonical', absolute(path));

    // The prerendered shell already carries a MedicalWebPage + BreadcrumbList graph.
    // Page-specific data (FAQ, article, …) is added as one extra node next to it,
    // and replaced on navigation instead of piling up.
    const existing = document.getElementById(JSONLD_ID) as HTMLScriptElement | null;
    if (jsonLd) {
      const script = existing ?? document.createElement('script');
      script.type = 'application/ld+json';
      script.id = JSONLD_ID;
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...jsonLd });
      if (!script.isConnected) document.head.appendChild(script);
    } else {
      existing?.remove();
    }
  }, [title, description, path, type, noindex, jsonLd]);
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absolute(item.path),
  })),
});

export const faqLd = (faqs: { question: string; answer: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

export const medicalLd = (name: string, description: string) => ({
  '@type': 'MedicalWebPage',
  name,
  description,
  inLanguage: 'nl-NL',
  audience: { '@type': 'Patient' },
  lastReviewed: new Date().toISOString().slice(0, 10),
});
