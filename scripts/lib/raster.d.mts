import type { Geometry } from './mark.mjs';

/** Options for renderMark; every field falls back to the preset for the size. */
export interface RenderOptions {
  /** Corner radius of the tile, as a fraction of its width (0 = full bleed). */
  radius?: number;
  /** Shrink the mark inside the tile without changing the tile. */
  inset?: number;
  /** Samples per axis: 12 for 16 px, 4–8 for the larger sizes. */
  scale?: number;
  geometry?: Geometry;
  orbitAlpha?: number;
}

/** Deterministic RGBA PNG of the mark at `size` × `size` pixels. */
export declare function renderMark(size: number, options?: RenderOptions): Buffer;
