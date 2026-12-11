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
/** The name the frames draw; the README test asserts it equals `SITE.name`. */
export declare const SITE_NAME: string;
export declare const TITLE_SUFFIX: string;
