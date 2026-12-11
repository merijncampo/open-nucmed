import { resolveSiteUrl } from '../lib/site-url';

export const SITE = {
  /**
   * The name on the site: the design's "Nucleaire Geneeskunde Info".
   *
   * OpenNucMed is the name of *this* build — the repository, the licence, the npm
   * package, the domain and the GitHub project. The design gives the product a
   * plainer, descriptive name, and that is what a visitor reads in the header,
   * the footer, the page titles and the structured data. One constant, because
   * the title suffix, the `og:site_name`, the JSON-LD and the copyright line all
   * read it; before this there was a literal in each and they could drift.
   */
  name: 'Nucleaire Geneeskunde Info',
  /**
   * The name in a browser tab and a bookmark, where 30 characters is the budget.
   *
   * Not an abbreviation of convenience: it is the same object, said the way a tab
   * says things. `og:site_name`, the JSON-LD, the footer and the header all use
   * `name`; only `<title>` uses this one, and `tests/routes.test.ts` holds every
   * title it produces under the 75-character limit the build enforces.
   */
  shortName: 'NG Info',
  /** The second line under the wordmark; the design's own subtitle. */
  subtitle: 'Nucleaire geneeskunde',
  tagline: 'Nucleaire geneeskunde, helder uitgelegd.',
  description:
    'Open-source, vendor-neutraal kennisplatform over nucleaire geneeskunde: begrijpelijke patiëntinformatie, klinische naslag en interactieve oefenmodules voor studenten en arts-assistenten.',
  // Build-time origin. Override with SITE_URL=… for a self-hosted copy; the
  // default is the public site, so an unconfigured build is unchanged.
  url: resolveSiteUrl(import.meta.env.VITE_SITE_URL as string | undefined),
  locale: 'nl_NL',
  language: 'nl',
  // The editorial byline: reads `SITE.name`, so a rename does not leave a
  // second name inside the structured data.
  editors: 'Medische redactie',
  version: '2.0.0',
  disclaimer:
    'Alle inhoud is bedoeld voor educatie en algemene voorlichting. Het vervangt nooit het protocol of advies van uw eigen nucleair geneeskundige afdeling.',
  contact: {
    email: 'redactie@open-nucmed.org',
    github: 'https://github.com/merijncampo/open-nucmed',
  },
} as const;

export const FOOTER_GROUPS = [
  {
    title: 'Voor patiënten',
    links: [
      { to: '/onderzoeken', label: 'Onderzoeken van A–Z' },
      { to: '/voorbereiding', label: 'Voorbereiding' },
      { to: '/therapie', label: 'Behandelingen' },
      { to: '/veiligheid', label: 'Stralingsveiligheid' },
      { to: '/faq', label: 'Veelgestelde vragen' },
      { to: '/locaties', label: 'Afdelingen in Nederland' },
    ],
  },
  {
    title: 'Voor studenten',
    links: [
      { to: '/academie', label: 'Leeromgeving' },
      { to: '/academie/casussen', label: 'Casusbibliotheek' },
      { to: '/academie/isotopen', label: 'Isotopenlab' },
      { to: '/academie/quiz', label: 'Kennisquiz' },
      { to: '/kennisbank/isotopen', label: 'Isotopenreferentie' },
    ],
  },
  {
    title: 'Over het platform',
    links: [
      { to: '/over', label: 'Over dit platform' },
      { to: '/over#redactie', label: 'Medische redactie' },
      { to: '/updates', label: 'Redactionele updates' },
      { to: '/contact', label: 'Contact & feedback' },
      { to: '/samenwerken', label: 'Samenwerken & steunen' },
      { to: '/status', label: 'Projectstatus & techniek' },
      { to: '/privacy', label: 'Privacy & disclaimer' },
    ],
  },
] as const;

/**
 * Date a human last read the clinical content end to end (ISO).
 *
 * This is a review date, not a build date: it must only move when someone has
 * actually compared the doses, waiting times and safety rules against the
 * sources. Setting it automatically would make the site claim a review that did
 * not happen — which is why `.github/workflows/maintenance.yml` reports when it
 * gets old instead of bumping it.
 */
export const CONTENT_REVIEWED = '2026-12-06';
