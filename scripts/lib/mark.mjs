/**
 * The mark, defined once.
 *
 * The mark used to be an atom: two paper orbits and a nucleus on an ink tile. The
 * design replaces it with a drawn `N` and an azure `+` beside it — a letterform
 * plus the universal sign for "care and addition". Both halves are geometry, not
 * type, so the tab icon cannot depend on a webfont having loaded.
 *
 * Five renderers read this file: the header logo, `public/favicon.svg`, the raster
 * icon set, `docs/logo.png` for the README, and the social card. They used to each
 * carry their own numbers, which is how the favicon once looked like a different
 * object than the logo.
 *
 * The letter is a union of three opaque shapes (two stems, one parallel band).
 * A single outline polygon is the trap here: its two inner edges cross, so even-odd
 * filling paints the counters and hollows the strokes.
 */

export {
  INK,
  AZURE,
  PAPER,
  GEOMETRY,
  N_SHAPES,
  N_PATH,
  PLUS_BARS,
  PLUS_PATH,
  inN,
  inPlus,
  inTile,
  shapes,
  preset,
} from './wordmark.mjs';

/** Sizes at or below this use the fattened `+` so it covers a whole pixel. */
export const COMPACT_MAX = 32;
