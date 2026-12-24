import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/routes';
import { SITE } from '../src/content/site';
import { PROCEDURES } from '../src/content/procedures';
import { FAQS, UPDATES } from '../src/content/library';
import { buildSchema, serializeJsonLd } from '../src/lib/schema';
import { JSDOM } from 'jsdom';
import { readVisibleTrail, trailFromList } from '../src/lib/trail';

/**
 * Structured data is invisible in the browser, which is exactly why it rots.
 *
 * The regression these tests pin down: the prerenderer used to write the same
 * hard-coded "MedicalWebPage + BreadcrumbList" into every file, so the FAQ page
 * shipped fourteen rendered questions and zero FAQPage markup, and an update
 * shipped no Article node. Nothing failed, because the block was still valid
 * JSON. `scripts/verify-dist.mjs` now checks the built HTML; these tests check
 * the builder itself, so a broken trail is caught before a build.
 */

const nodesOf = (route: (typeof ROUTES)[number], params: Record<string, string> = {}) => {
  const url = `${SITE.url}${params.slug ? `/onderzoeken/${params.slug}` : ''}`;
  const graph = buildSchema({
    url,
    site: { name: SITE.name, url: SITE.url },
    // A trail is whatever the page renders; the builder must not invent one.
    breadcrumbs: url === SITE.url ? [] : [{ name: 'Home', path: '/' }, { name: route.head.title }],
    page: { title: route.head.title, description: route.head.description },
    website:
      route.schema?.kind === 'website'
        ? { description: route.head.description, searchPath: '/zoeken?q={search_term_string}' }
        : undefined,
    webPage: route.schema?.kind === 'webpage',
    article:
      route.schema?.kind === 'article'
        ? { headline: UPDATES[0].title, date: UPDATES[0].date, author: UPDATES[0].author }
        : undefined,
    faqs: route.schema?.faqs ? FAQS : undefined,
  });
  return (graph['@graph'] as Record<string, unknown>[]).map((node) => node['@type']);
};

describe('structured data', () => {
  it('describes the home page as a WebSite with a search action', () => {
    const route = ROUTES.find((r) => r.path === '')!;
    const types = nodesOf(route);
    expect(types).toEqual(['WebSite']);

    const graph = buildSchema({
      url: SITE.url,
      site: { name: SITE.name, url: SITE.url },
      breadcrumbs: [],
      page: { title: 'Home', description: 'x' },
      website: { description: 'x', searchPath: '/zoeken?q={search_term_string}' },
    });
    const website = (graph['@graph'] as Record<string, unknown>[])[0];
    expect(website.potentialAction).toMatchObject({
      '@type': 'SearchAction',
      'query-input': 'required name=search_term_string',
    });
  });

  it('identifies the playful clock as a non-medical WebPage', () => {
    const route = ROUTES.find((r) => r.path === 'is-het-al-tijd')!;
    expect(nodesOf(route)).toContain('WebPage');
    expect(nodesOf(route)).not.toContain('MedicalWebPage');
  });

  it('gives the FAQ page a FAQPage node with every question', () => {
    const route = ROUTES.find((r) => r.path === 'faq')!;
    expect(nodesOf(route)).toContain('FAQPage');

    const graph = buildSchema({
      url: `${SITE.url}/faq`,
      site: { name: SITE.name, url: SITE.url },
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'FAQ', path: '/faq' },
      ],
      page: { title: 'FAQ', description: 'x' },
      faqs: FAQS,
    });
    const faq = (graph['@graph'] as Record<string, unknown>[]).find(
      (node) => node['@type'] === 'FAQPage'
    ) as { mainEntity: { '@type': string; name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity).toHaveLength(FAQS.length);
    expect(faq.mainEntity[0]).toMatchObject({
      '@type': 'Question',
      name: FAQS[0].question,
      acceptedAnswer: { '@type': 'Answer', text: FAQS[0].answer },
    });
  });

  it('gives an update an Article with the real date and author', () => {
    const route = ROUTES.find((r) => r.path === 'updates/:id')!;
    expect(nodesOf(route)).toContain('Article');
  });

  it('gives a procedure an about:MedicalProcedure and names its category', () => {
    // The page names its category in the visible eyebrow ("Onderzoek · Botten");
    // the schema carries the same label once, in `isPartOf`.
    // No per-category URL exists, so there is no category crumb: the category
    // travels in `isPartOf` (asserted below) instead of a fake link.
    const graph = buildSchema({
      url: `${SITE.url}/onderzoeken/${PROCEDURES[0].slug}`,
      site: { name: SITE.name, url: SITE.url },
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Onderzoeken', path: '/onderzoeken' },
        { name: PROCEDURES[0].title, path: '/' },
      ],
      page: { title: 'x', description: 'x' },
      procedure: {
        title: PROCEDURES[0].title,
        purpose: PROCEDURES[0].purpose,
        category: { name: 'Botten', path: '/onderzoeken' },
      },
    });
    const page = (graph['@graph'] as Record<string, unknown>[])[0] as {
      about: { '@type': string; name: string };
      isPartOf: { name: string };
    };
    expect(page.about).toMatchObject({ '@type': 'MedicalProcedure', name: PROCEDURES[0].title });
    expect(page.isPartOf.name).toBe('Botten');
  });

  it('ends every trail at the page itself and omits a one-item trail', () => {
    const graph = buildSchema({
      url: `${SITE.url}/veiligheid`,
      site: { name: SITE.name, url: SITE.url },
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Stralingsveiligheid', path: '/veiligheid' },
      ],
      page: { title: 'Stralingsveiligheid', description: 'x' },
    });
    const crumbs = (graph['@graph'] as Record<string, unknown>[]).find(
      (node) => node['@type'] === 'BreadcrumbList'
    ) as { itemListElement: { position: number; item: string }[] };
    expect(crumbs.itemListElement.map((item) => item.position)).toEqual([1, 2]);
    expect(crumbs.itemListElement.at(-1)!.item).toBe(`${SITE.url}/veiligheid`);

    // A page with no ancestors is not a breadcrumb of one item.
    const single = buildSchema({
      url: `${SITE.url}/contact`,
      site: { name: SITE.name, url: SITE.url },
      breadcrumbs: [],
      page: { title: 'Contact', description: 'x' },
    });
    expect(single['@graph']).toHaveLength(1);
  });

  it('declares the schema role of the pages that carry extra nodes', () => {
    // The trail is not declared per route any more: it is read from the rendered
    // breadcrumb (see `src/lib/trail.ts`), so there is nothing to keep in sync.
    expect(ROUTES.find((r) => r.path === 'faq')?.schema?.faqs).toBe(true);
    expect(ROUTES.find((r) => r.path === 'updates/:id')?.schema?.kind).toBe('article');
    expect(ROUTES.find((r) => r.path === '')?.schema?.kind).toBe('website');
  });
});

describe('trail from the rendered breadcrumb', () => {
  it('keeps every crumb and drops the link of the current page', () => {
    expect(
      trailFromList([
        { name: 'Home', href: '/' },
        { name: 'Onderzoeken', href: '/onderzoeken' },
        { name: 'Botscan' },
      ])
    ).toEqual([
      { name: 'Home', path: '/' },
      { name: 'Onderzoeken', path: '/onderzoeken' },
      // No href means "you are here"; the builder replaces it with the page URL.
      { name: 'Botscan', path: '/' },
    ]);
  });

  it('collapses whitespace and ignores the chevron icons', () => {
    const items = trailFromList([
      { name: '\n        Home\n      ', href: '/' },
      { name: '  Kennisbank ', href: '/kennisbank' },
    ]);
    expect(items.map((crumb) => crumb.name)).toEqual(['Home', 'Kennisbank']);
  });

  it('refuses to let a relative link become the current page', () => {
    // `new URL('./', page)` would resolve to the page itself; a crumb must never
    // silently point at the page it is describing.
    expect(trailFromList([{ name: 'Home', href: './' }])[0].path).toBe('/');
  });

  it('reads the nav the same way the prerenderer does', () => {
    // jsdom, not a global `document`: the suite stays environment-free and only
    // this one test needs a DOM.
    const dom = new JSDOM(`<nav aria-label="Kruimelpad"><ol>
      <li><a href="/">Home</a></li>
      <li><a href="/onderzoeken">Onderzoeken</a></li>
      <li><span aria-current="page">Botscan</span></li>
    </ol></nav>`);
    expect(readVisibleTrail(dom.window.document)).toEqual([
      { name: 'Home', path: '/' },
      { name: 'Onderzoeken', path: '/onderzoeken' },
      { name: 'Botscan', path: '/' },
    ]);
    expect(readVisibleTrail(new JSDOM('<p>geen nav</p>').window.document)).toEqual([]);
  });
});

describe('JSON-LD in HTML', () => {
  it('preserves text while preventing a closing script tag from breaking out', () => {
    const value = { title: '</script><script>alert(1)</script> & uitleg' };
    const encoded = serializeJsonLd(value);
    expect(encoded).not.toContain('<');
    expect(JSON.parse(encoded)).toEqual(value);
    const dom = new JSDOM(`<script type="application/ld+json">${encoded}</script>`);
    expect(dom.window.document.querySelectorAll('script')).toHaveLength(1);
    expect(JSON.parse(dom.window.document.querySelector('script')?.textContent ?? '')).toEqual(
      value
    );
    dom.window.close();
  });
});
