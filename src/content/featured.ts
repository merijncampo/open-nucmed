/**
 * The five procedures the mobile menu offers as shortcuts.
 *
 * A literal list rather than `PROCEDURES.slice(0, 5)`: the header is part of the
 * entry chunk, and importing the procedures module there pulled every procedure
 * description into the first load (~15 kB gzip). `tests/content.test.ts` asserts
 * that each slug exists and that the list still matches the first five entries of
 * `procedures.ts`, so this cannot silently drift.
 */
export const FEATURED_PROCEDURES = [
  { slug: 'botscan', title: 'Botscan' },
  { slug: 'psma-pet-ct', title: 'PSMA PET/CT' },
  { slug: 'fdg-pet-ct', title: 'FDG PET/CT' },
  { slug: 'myocardperfusie', title: 'Myocardperfusie' },
  { slug: 'longembolie-vq', title: 'Ventilatie-perfusiescan' },
] as const;
