// Builds the animated tour in `docs/media/` from the same renders as the README.
//
//   node scripts/render-tour.mjs
//
// Why this replaced the Playwright recording: the old tour was a capture of an older
// design — it showed a header with "Mijn afspraak" and a tagline that no longer
// exists — and it could only be refreshed on a machine with Chromium. The tour now
// pans across the deterministic renders, so it is a view of what the site ships.
//
// Why there is no ImageMagick: the first version shelled out to `convert`. It worked
// here and failed in the refresh job on `main`, which is the worst place for a
// dependency to surface. Cropping is nearest-neighbour sampling on decoded pixels and
// the GIF comes from `scripts/lib/gif.mjs`; both are pure JavaScript.
//
// Scope: this is a pan, not a recording of interactions (a quiz being answered, the
// calendar being moved). `capture-tour.mjs` still does that with a browser.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng } from './lib/png.mjs';
import { encodeGif } from './lib/gif.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs/media');
const assets = join(root, 'docs/assets');

/** The pages in the order a reader meets them. */
const TOUR = [
  'home.png',
  'catalogue.png',
  'procedure.png',
  'cases.png',
  'quiz.png',
  'isotope-lab.png',
  'safety.png',
  'status.png',
];

const OUT_W = 720;
const OUT_H = 450;
// Four frames per page: enough that the pan reads as a pan, few enough that the
// file stays under a megabyte. GIF stores whole frames, so this is the number that
// decides the size.
const FRAMES_PER_PAGE = 4;

/** Resize by dropping pixels: the source is 2× the output, so this is a 2:1 box. */
function sample(image, source, outW, outH) {
  const scaleX = image.width / outW;
  const scaleY = image.height / outH;
  const out = new Uint8Array(outW * outH * 4);
  for (let y = 0; y < outH; y++) {
    // Box filter over the source region this output pixel covers, so the
    // downscale does not alias the 1 px borders the design is full of.
    const y0 = Math.floor(y * scaleY);
    const y1 = Math.max(y0 + 1, Math.floor((y + 1) * scaleY));
    for (let x = 0; x < outW; x++) {
      const x0 = Math.floor(x * scaleX);
      const x1 = Math.max(x0 + 1, Math.floor((x + 1) * scaleX));
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      for (let sy = y0; sy < y1; sy++) {
        for (let sx = x0; sx < x1; sx++) {
          const i = (sy * image.width + sx) * 4;
          r += source[i];
          g += source[i + 1];
          b += source[i + 2];
          count++;
        }
      }
      const to = (y * outW + x) * 4;
      out[to] = Math.round(r / count);
      out[to + 1] = Math.round(g / count);
      out[to + 2] = Math.round(b / count);
      out[to + 3] = 255;
    }
  }
  return out;
}

/** Crop a 16:9 window out of the page, offset vertically by `focusY` (0–1). */
function frame(image, focusY) {
  const source = image.pixels;
  const cropH = Math.min(image.height, Math.round(image.width * (OUT_H / OUT_W)));
  const freeY = Math.max(0, image.height - cropH);
  const top = Math.round(freeY * focusY);
  const cropped = {
    width: image.width,
    height: cropH,
    get pixels() {
      return source;
    },
  };
  // `sample` reads with the crop's own origin, so hand it a view: a vertical slice
  // of the decoded image, which is one Buffer copy and keeps the filter honest.
  const slice = Buffer.alloc(image.width * cropH * 4);
  source.copy(slice, 0, top * image.width * 4, (top + cropH) * image.width * 4);
  return { pixels: sample(cropped, slice, OUT_W, OUT_H), width: OUT_W, height: OUT_H };
}

mkdirSync(outDir, { recursive: true });
const frames = [];
for (const [pageIndex, file] of TOUR.entries()) {
  let image;
  try {
    image = decodePng(readFileSync(join(assets, file)));
  } catch (error) {
    console.error(`docs/assets/${file} ontbreekt of is onleesbaar: ${error.message}`);
    process.exit(1);
  }
  for (let i = 0; i < FRAMES_PER_PAGE; i++) {
    const t = i / (FRAMES_PER_PAGE - 1);
    // Ease in and out: the start and end of a pan are where the eye reads.
    const eased = t * t * (3 - 2 * t);
    // Alternate direction per page, so the tour does not look like one long scroll
    // that keeps returning to the top.
    const focus = pageIndex % 2 === 0 ? eased : 1 - eased;
    frames.push(frame(image, focus));
  }
}

const gif = encodeGif(frames, { delayCs: 9, maxColors: 256 });
const target = join(outDir, 'tour.gif');
const check = process.argv.includes('--check');
if (check) {
  // Byte-for-byte, because the encoder is deterministic: same content, same file.
  // GIF quantisation is not stable across ImageMagick versions, which is why the
  // check exists here (own encoder) and not for anything imagemagick-shaped.
  let existing = null;
  try {
    existing = readFileSync(target);
  } catch {
    existing = null;
  }
  if (!existing || !existing.equals(gif)) {
    console.error('docs/media/tour.gif is verouderd — draai `node scripts/render-tour.mjs`.');
    process.exit(1);
  }
  console.log(`docs/media/tour.gif is actueel (${Math.round(gif.length / 1024)} kB)`);
} else {
  writeFileSync(target, gif);
  console.log(
    `${frames.length} frames over ${TOUR.length} pagina's → ` +
      `docs/media/tour.gif (${Math.round(gif.length / 1024)} kB)`
  );
}
// An animated WebP would be smaller, but encoding one without libwebp means writing
// a VP8 encoder. The README links the GIF, and the encoder here is deterministic, so
// `--check` can compare bytes in CI.
