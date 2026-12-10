import { resolveSiteUrl } from '../lib/site-url';

export const SITE = {
  name: 'OpenNucMed',
  tagline: 'Nucleaire geneeskunde, helder uitgelegd.',
  description:
    'Open-source, vendor-neutraal kennisplatform over nucleaire geneeskunde: begrijpelijke patiëntinformatie, klinische naslag en interactieve oefenmodules voor studenten en arts-assistenten.',
  // Build-time origin. Override with SITE_URL=… for a self-hosted copy; the
  // default is the public site, so an unconfigured build is unchanged.
  url: resolveSiteUrl(import.meta.env.VITE_SITE_URL as string | undefined),
  locale: 'nl_NL',
  language: 'nl',
  editors: 'Medische redactie OpenNucMed',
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
      { to: '/over', label: 'Over OpenNucMed' },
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
