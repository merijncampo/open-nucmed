/** Types for scripts/lib/png.mjs (see tests/gif.test.ts and scripts/render-tour.mjs). */
export declare function encodePng(w: number, h: number, rgba: Buffer): Buffer;

export declare function decodePng(buffer: Buffer): {
  width: number;
  height: number;
  pixels: Buffer;
};
