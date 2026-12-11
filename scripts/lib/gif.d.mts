/** Types for scripts/lib/gif.mjs (see tests/gif.test.ts). */
export declare function buildPalette(
  frames: Array<{ pixels: Uint8Array | Buffer }>,
  maxColors?: number
): Array<[number, number, number]>;

export declare function encodeGif(
  frames: Array<{ pixels: Uint8Array | Buffer; width: number; height: number }>,
  options?: { delayCs?: number; maxColors?: number }
): Buffer;
