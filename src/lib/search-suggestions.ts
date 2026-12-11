/**
 * Terms the search UI offers before anyone types.
 *
 * Separate from `search.ts` on purpose: `search.ts` imports every content file
 * (the whole index), and the ⌘K palette must stay out of that module until the
 * visitor actually opens it.
 */
/**
 * The five the design's search shows, in its order, with its capitalisation.
 *
 * They are labels, not queries: `PET-scan` contains a hyphen that a visitor would
 * not type, and every one of them is a lay term that lands on a real page (checked
 * against `searchAll`). The trailing five are the cases the design did not cover
 * but that the content does — the empty palette is the one screen where a wrong
 * suggestion costs a visitor their search.
 */
export const SEARCH_SUGGESTIONS = [
  'PET-scan',
  'PSMA',
  'Schildklier',
  'Lutetium',
  'Botscan',
  'nuchter',
  'zwangerschap',
  '131I',
] as const;
