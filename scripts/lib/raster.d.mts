/** Options for renderMark; every field falls back to the preset for the size. */
export interface RenderOptions {
  /** Corner radius of the tile, as a fraction of its width (0 = full bleed). */
  radius?: number;
  /** Shrink the mark inside the tile without changing the tile. */
  inset?: number;
  /** Samples per axis: 8 below 96 px, 4 above. */
  scale?: number;
  /** Ink of the letter; defaults to paper, because the tile ground is ink. */
  ink?: readonly [number, number, number];
  /** The plus, which is the accent. Defaults to the design's azure. */
  accent?: readonly [number, number, number];
}

/** Deterministic RGBA PNG of the mark at `size` × `size` pixels. */
export declare function renderMark(size: number, options?: RenderOptions): Buffer;
