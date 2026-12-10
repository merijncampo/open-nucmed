/** Types for scripts/lib/decode.mjs (see tests/assets.test.ts). */
export interface DecodedImage {
  width: number;
  height: number;
  /** RGBA, row-major, `width * height * 4` bytes. */
  pixels: Buffer;
}

export declare function decodePng(path: string): DecodedImage;
export declare function mismatchShare(a: DecodedImage, b: DecodedImage): number;
export declare function maxDelta(a: DecodedImage, b: DecodedImage): number;
