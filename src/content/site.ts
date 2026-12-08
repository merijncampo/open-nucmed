import { PROCEDURES } from './procedures';
import { THERAPIES } from './therapies';
import { HOSPITALS } from './library';

export const SITE = {
  name: 'OpenNucMed',
  tagline: 'Nucleaire geneeskunde, helder uitgelegd.',
  description:
    'Open-source, vendor-neutraal kennisplatform over nucleaire geneeskunde: begrijpelijke patiëntinformatie, klinische naslag en interactieve oefenmodules voor studenten en arts-assistenten.',
  url: 'https://open-nucmed.org',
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

export const NAV_PRIMARY = [
  { to: '/onderzoeken', label: 'Onderzoeken' },
  { to: '/therapie', label: 'Therapie' },
  { to: '/voorbereiding', label: 'Voorbereiding' },
  { to: '/veiligheid', label: 'Stralingsveiligheid' },
  { to: '/kennisbank', label: 'Kennisbank' },
] as const;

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
      { to: '/status', label: 'Projectstatus & techniek' },
      { to: '/privacy', label: 'Privacy & disclaimer' },
    ],
  },
] as const;

/** Date a human last read the clinical content end to end (ISO). */
export const CONTENT_REVIEWED = '2026-12-06';

/** Headline numbers, derived so they cannot drift from the content. */
export const COUNTS = {
  procedures: PROCEDURES.length,
  therapies: THERAPIES.length,
  hospitals: HOSPITALS.length,
} as const;

export const TRUST_STATS = [
  { value: String(COUNTS.procedures), label: 'onderzoeken uitgelegd', detail: 'van botscan tot PSMA PET/CT' },
  { value: String(COUNTS.therapies), label: 'therapieën', detail: 'inclusief 177Lu-PSMA en PRRT' },
  { value: String(COUNTS.hospitals), label: 'afdelingen op de kaart', detail: 'academisch en perifeer' },
  { value: '100%', label: 'open source', detail: 'MIT-licentie, self-hostbaar' },
] as const;
