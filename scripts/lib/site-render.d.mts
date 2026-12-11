/** Types for scripts/lib/site-render.mjs (see tests/readme-images.test.ts). */
export interface RenderedImage {
  width: number;
  height: number;
  pixels: Buffer;
}

export declare function renderPage(page: string, data: Record<string, unknown>): RenderedImage;
export declare const PALETTE: Record<string, string>;
