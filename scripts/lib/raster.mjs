/**
 * Anti-aliased rendering of the mark, without a graphics library.
 *
 * The old icons were rendered straight onto their target canvas with 3×3
 * supersampling, which is why a 32 px favicon looked chewed: coverage was
 * averaged per pixel, but a 1 px stroke at half opacity cannot be recovered from
 * three sub-samples. This renders at 4–8× the requested size and then box-filters
 * down, so every output pixel is the exact average of the samples behind it —
 * a real downsample, which is what correct anti-aliasing means for a binary shape
 * test. Colour is weighted by alpha while averaging, otherwise transparent
 * corners drag dark fringes into the rounded edges.
 */
import { encodePng } from './png.mjs';
import { INK, PAPER, inTile, preset, shapes } from './mark.mjs';

/**
 * RGBA buffer for one tile, as a PNG.
 *
 * `inset` shrinks the mark inside the tile without changing the tile. A maskable
 * PWA icon is cropped to whatever shape the launcher uses (often a circle), so
 * its content must fit in the middle 80 %; drawing the mark at full bleed meant
 * the orbits were clipped on Android.
 */
/** Sample density: 8× for small icons, 4× above 96 px is plenty for a flat mark. */
const SCALE = (size) => (size <= 96 ? 8 : 4);

export function renderMark(size, options = {}) {
  const base = preset(size);
  const scale = options.scale ?? SCALE(size);
  const radius = options.radius ?? 0.225;
  const inset = options.inset ?? 1;
  // Paper letter on an ink tile. (Drawing the letter in ink on an ink ground is
  // exactly the bug this line exists to prevent — it rendered a blank square.)
  const mark = shapes({
    compact: base.compact,
    ink: options.ink ?? PAPER,
    accent: options.accent,
  });

  const big = size * scale;
  const hi = Buffer.alloc(big * big * 4);
  for (let y = 0; y < big; y++) {
    for (let x = 0; x < big; x++) {
      const u = (x + 0.5) / big;
      const v = (y + 0.5) / big;
      const i = (y * big + x) * 4;
      if (!inTile(u, v, radius)) continue;
      const mu = 0.5 + (u - 0.5) / inset;
      const mv = 0.5 + (v - 0.5) / inset;
      // The tile ground is ink, and the letter is drawn in paper on top of it: a
      // dark tile with a light letter reads at 16 px where a light tile with a
      // dark letter turns into a smudge.
      let [r, g, b, a] = [INK[0], INK[1], INK[2], 1];
      for (const shape of mark) {
        if (!shape.test(mu, mv)) continue;
        // Source-over in straight alpha: enough for these five flat layers.
        const sa = shape.alpha;
        r = shape.color[0] * sa + r * (1 - sa);
        g = shape.color[1] * sa + g * (1 - sa);
        b = shape.color[2] * sa + b * (1 - sa);
        a = sa + a * (1 - sa);
      }
      hi[i] = Math.round(r);
      hi[i + 1] = Math.round(g);
      hi[i + 2] = Math.round(b);
      hi[i + 3] = Math.round(a * 255);
    }
  }

  const out = Buffer.alloc(size * size * 4);
  const area = scale * scale;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const i = ((y * scale + sy) * big + (x * scale + sx)) * 4;
          const alpha = hi[i + 3] / 255;
          r += hi[i] * alpha;
          g += hi[i + 1] * alpha;
          b += hi[i + 2] * alpha;
          a += alpha;
        }
      }
      const i = (y * size + x) * 4;
      if (a === 0) continue;
      out[i] = Math.round(r / a);
      out[i + 1] = Math.round(g / a);
      out[i + 2] = Math.round(b / a);
      out[i + 3] = Math.round((a / area) * 255);
    }
  }
  return encodePng(size, size, out);
}
