/**
 * Terms the search UI offers before anyone types.
 *
 * Separate from `search.ts` on purpose: `search.ts` imports every content file
 * (the whole index), and the ⌘K palette must stay out of that module until the
 * visitor actually opens it.
 */
export const SEARCH_SUGGESTIONS = [
  'botscan',
  'PSMA',
  'nuchter',
  'zwangerschap',
  '131I',
  'longembolie',
  'leefregels',
  'schildklier',
];
