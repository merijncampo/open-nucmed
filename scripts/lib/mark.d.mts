/**
 * Types for scripts/lib/mark.mjs.
 *
 * The mark is a re-export of scripts/lib/wordmark.mjs: an `N` with an azure `+`
 * (the design's wordmark) instead of the atom this project shipped first. The
 * generators and the tests import from `mark.mjs`, so the public surface lives here
 * and the geometry lives one file over.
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

export type { Geometry, RectShape, BandShape, Shape, ShapeOptions } from './wordmark.mjs';

/** Sizes at or below this use the fattened `+` so it covers a whole pixel. */
export declare const COMPACT_MAX: number;
