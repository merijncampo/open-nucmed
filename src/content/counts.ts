/**
 * Derived numbers and navigation teasers.
 *
 * Kept apart from `site.ts` on purpose: this module imports every content file,
 * while `site.ts` is needed by the header, the footer and the SEO helper. Mixing
 * the two put all 18 procedures and 24 departments into the entry chunk (~18 kB
 * gzip) for the sake of two integers — the header only needs the counts.
 */
import { PROCEDURES } from './procedures';
import { THERAPIES } from './therapies';
import { HOSPITALS } from './library';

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
