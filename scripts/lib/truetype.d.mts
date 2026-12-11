/** Types for scripts/lib/truetype.mjs (see tests/readme-images.test.ts). */
export interface GlyphPoint {
  x: number;
  y: number;
  on?: boolean;
}

export interface Font {
  unitsPerEm: number;
  ascent: number;
  descent: number;
  lineGap: number;
  has(char: string): boolean;
  advance(char: string): number;
  advanceAt: ((char: string) => number) | null;
  contours(char: string): GlyphPoint[][];
  kern(): number;
}

export declare function parseFont(buffer: Buffer): Font;
export declare function ringToPolygon(ring: GlyphPoint[]): Array<{ x: number; y: number }>;
