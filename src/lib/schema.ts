/**
 * One place that decides what structured data a route carries.
 *
 * Why this exists: the client sets its per-page JSON-LD from `useSeo` (it runs
 * inside `document.head`), but the prerenderer writes static HTML without a DOM,
 * so it could never collect a client-side node. Describing the schema per route
 * instead lets the build render exactly the graph the browser would — the FAQ
 * page now actually carries its fourteen questions, a procedure page carries its
 * procedure, an update carries its article.
 *
 * Every builder here is pure: plain data in, a plain object out. Both sides use
 * the same builders, so the static file and the app cannot drift apart.
 */
import type { FAQItem } from './types';

/** JSON-LD is embedded in an HTML script: prevent a literal closing tag from
 * ending that element while preserving the original value when JSON is parsed. */
export function serializeJsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export interface SchemaInput {
  /** Absolute canonical URL of this page. */
  url: string;
  /** Site name and root URL (no trailing slash). */
  site: { name: string; url: string };
  /** Trail from the home page to this page; the last one is this page. */
  breadcrumbs: TrailCrumb[];
  /** Home page: WebSite node with the sitelinks search box. */
  website?: { description: string; searchPath: string };
  /** Non-medical content: a generic WebPage, not a MedicalWebPage. */
  webPage?: boolean;
  /** Procedure detail page: the procedure as a MedicalProcedure. */
  procedure?: {
    title: string;
    purpose: string;
    category: { name: string; path: string };
  };
  /** Updates: an Article node. */
  article?: { headline: string; date: string; author: string };
  /** Project pages: an Organization node instead of a medical one. */
  organization?: { email: string; github: string; license: string };
  /** FAQ page: the questions as an FAQPage. */
  faqs?: FAQItem[];
  /** Generic pages: the title and description used for the MedicalWebPage. */
  page: { title: string; description: string };
}

type SchemaNode = Record<string, unknown>;

/**
 * One step of the trail: a name and, for every step but the page itself, an
 * absolute path. Deliberately no query strings — a crumb must point at a page
 * that really exists, not at a client-side filter state.
 */
export interface TrailCrumb {
  name: string;
  /** Path (`/onderzoeken`) or absolute URL. Defaults to `/`. */
  path?: string;
}

const absolute = (site: SchemaInput['site'], path: string) => {
  if (/^https?:/.test(path)) return path;
  return path === '/' || path === '' ? site.url : `${site.url}${path}`;
};

/**
 * BreadcrumbList. A one-item trail ("this page") is noise for search engines, so
 * a route without a parent gets no node at all rather than a list of one.
 */
function breadcrumbNode(input: SchemaInput): SchemaNode | null {
  if (input.breadcrumbs.length < 2) return null;
  const last = input.breadcrumbs.length - 1;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: input.breadcrumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      // The current page is `input.url`, never a guess from the trail.
      item: i === last ? input.url : absolute(input.site, crumb.path ?? '/'),
    })),
  };
}

/** The page's own node: specific where we have specifics, honest where we do not. */
function pageNode(input: SchemaInput): SchemaNode {
  if (input.website) {
    return {
      '@type': 'WebSite',
      name: input.site.name,
      url: input.site.url,
      description: input.website.description,
      inLanguage: 'nl-NL',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${input.site.url}${input.website.searchPath}`,
        'query-input': 'required name=search_term_string',
      },
    };
  }

  // A page about the project is not clinical content and must not claim to be:
  // marking /samenwerken as a MedicalWebPage would tell a crawler that funding
  // terms are medical advice.
  if (input.organization) {
    return {
      '@type': 'Organization',
      name: input.site.name,
      url: input.url,
      description: input.page.description,
      email: input.organization.email,
      sameAs: [input.organization.github],
      inLanguage: 'nl-NL',
      nonprofitStatus: 'https://schema.org/NonprofitType',
      knowsAbout: ['Nucleaire geneeskunde', 'Stralingsbescherming', 'Medische beeldvorming'],
      license: input.organization.license,
      funding: {
        '@type': 'Grant',
        funder: { '@type': 'Organization', name: 'Open-source bijdragers' },
      },
    };
  }

  if (input.article) {
    return {
      '@type': 'Article',
      headline: input.article.headline,
      description: input.page.description,
      datePublished: input.article.date,
      author: { '@type': 'Person', name: input.article.author },
      inLanguage: 'nl-NL',
      isAccessibleForFree: true,
    };
  }

  if (input.webPage) {
    return {
      '@type': 'WebPage',
      name: input.page.title,
      description: input.page.description,
      url: input.url,
      inLanguage: 'nl-NL',
      isAccessibleForFree: true,
    };
  }

  const medical: SchemaNode = {
    '@type': 'MedicalWebPage',
    name: input.page.title,
    description: input.page.description,
    url: input.url,
    inLanguage: 'nl-NL',
    isAccessibleForFree: true,
  };

  if (input.procedure) {
    medical.audience = { '@type': 'Patient' };
    medical.about = {
      '@type': 'MedicalProcedure',
      name: input.procedure.title,
      description: input.procedure.purpose,
      procedureType: 'https://schema.org/NoninvasiveProcedure',
    };
    medical.isPartOf = {
      '@type': 'CollectionPage',
      name: input.procedure.category.name,
      url: absolute(input.site, input.procedure.category.path),
    };
  }

  return medical;
}

/** The complete `@graph` for a route, in the order a human would read it. */
export function buildSchema(input: SchemaInput): SchemaNode {
  const graph: SchemaNode[] = [pageNode(input)];

  const trail = breadcrumbNode(input);
  if (trail) graph.push(trail);

  if (input.faqs && input.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: input.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
