/**
 * Types for scripts/lib/wordmark.mjs.
 *
 * The mark is plain ESM so the generators can run under `node` with no build step,
 * and so the header can import the *same path data* the icons are rasterised from.
 * These declarations are what lets `Logo.tsx` (and the tests) type-check against it.
 */

export declare const INK: readonly [number, number, number];
export declare const AZURE: readonly [number, number, number];
export declare const PAPER: readonly [number, number, number];

export interface Geometry {
  radius: number;
  plus: { x: number; y: number; arm: number; stroke: number };
}

export declare const GEOMETRY: Geometry;

export type RectShape = {
  kind: 'rect';
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};
export type BandShape = {
  kind: 'band';
  top: readonly [number, number];
  bottom: readonly [number, number];
  y0: number;
  y1: number;
};
export declare const N_SHAPES: ReadonlyArray<RectShape | BandShape>;

/** Two horizontal/vertical bars: `[x0, y0, x1, y1]`. */
export declare const PLUS_BARS: ReadonlyArray<readonly [number, number, number, number]>;

export declare function inN(u: number, v: number): boolean;
export declare function inPlus(u: number, v: number, compact?: boolean): boolean;
export declare function inTile(u: number, v: number, radius?: number): boolean;

export interface Shape {
  test: (u: number, v: number) => boolean;
  color: readonly [number, number, number];
  alpha: number;
}

export interface ShapeOptions {
  compact?: boolean;
  ink?: readonly [number, number, number];
  accent?: readonly [number, number, number];
}

export declare function shapes(options?: ShapeOptions): Shape[];
export declare function preset(size: number): { compact: boolean };

/** The letterform as SVG path data on a 40-unit grid (one subpath per shape). */
export declare const N_PATH: string;
/** The `+`, same grid, one subpath per bar. */
export declare const PLUS_PATH: readonly string[];
