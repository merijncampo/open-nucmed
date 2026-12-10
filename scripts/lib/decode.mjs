// Reading back the PNGs this repository writes, without a dependency.
//
// The asset test compares a committed icon with a fresh render. Comparing the
// *bytes* looked strict but was wrong in both directions: `deflateSync` output
// depends on the zlib build, and floating-point rounding of the cell averages
// differs between x86-64 and ARM. The arm64 image build failed on exactly that,
// while a genuinely stale icon could still slip through whenever the deflate
// stream happened to match. Comparing pixels is the question that was meant.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

/** Minimal reader for the RGBA PNGs this repo writes. */
export const decodePng = (path) => {
  const buf = readFileSync(path);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  let offset = 8;
  const idat = [];
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === 'IDAT') idat.push(data);
    offset += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    raw.copy(out, y * width * 4, y * (width * 4 + 1) + 1, y * (width * 4 + 1) + 1 + width * 4);
  }
  return { width, height, pixels: out };
};

/** Share of pixels that differ at all between two decoded images. */
export const mismatchShare = (a, b) => {
  if (a.width !== b.width || a.height !== b.height) return 1;
  let different = 0;
  for (let i = 0; i < a.pixels.length; i += 4) {
    if (
      a.pixels[i] !== b.pixels[i] ||
      a.pixels[i + 1] !== b.pixels[i + 1] ||
      a.pixels[i + 2] !== b.pixels[i + 2] ||
      a.pixels[i + 3] !== b.pixels[i + 3]
    ) {
      different++;
    }
  }
  return different / (a.width * a.height);
};

/**
 * Largest per-channel difference between two decoded images.
 *
 * A tolerance is not laziness: an edge pixel is the average of 64 samples and the
 * last bit of that average can land differently on another CPU architecture. A
 * stale icon differs by tens to hundreds, because it was drawn with different
 * geometry.
 */
export const maxDelta = (a, b) => {
  let worst = 0;
  for (let i = 0; i < a.pixels.length; i++) {
    const d = Math.abs(a.pixels[i] - b.pixels[i]);
    if (d > worst) worst = d;
  }
  return worst;
};

if (process.argv[2]) {
  const a = decodePng(process.argv[2]);
  console.log(a.width, a.height, a.pixels.subarray(0, 8));
}
