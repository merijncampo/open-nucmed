/**
 * Navigation labels plus the two headline numbers the shell needs.
 *
 * `site.ts` used to be one module that also derived `COUNTS` from every content
 * file. The header therefore imported all 35 procedures and 24 departments to
 * print two integers. The counts are literal now — `tests/content.test.ts` asserts
 * they still equal the length of the content arrays, so they cannot drift.
 */
export const NAV_PRIMARY = [
  { to: '/onderzoeken', label: 'Onderzoeken' },
  { to: '/therapie', label: 'Behandelingen' },
  { to: '/voorbereiding', label: 'Voorbereiding' },
  { to: '/veiligheid', label: 'Veiligheid' },
  { to: '/academie', label: 'Academie' },
  { to: '/kennisbank', label: 'Kennisbank' },
] as const;

/** Counts the shell (header, footer, home) shows without loading the content. */
export const HEADLINE_COUNTS = {
  procedures: 35,
  therapies: 8,
  hospitals: 24,
} as const;
