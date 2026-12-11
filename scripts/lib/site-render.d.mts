/** Types for scripts/lib/site-render.mjs (see tests/readme-images.test.ts). */
export interface RenderedImage {
  width: number;
  height: number;
  pixels: Buffer;
}

export interface RenderOptions {
  /** `dark` draws the same page with the dark theme's palette. */
  theme?: 'light' | 'dark';
}

export declare function renderPage(
  page: string,
  data: Record<string, unknown>,
  options?: RenderOptions
): RenderedImage;
export declare const PALETTE: Record<string, string>;
