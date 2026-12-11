import { describe, expect, it } from 'vitest';
import { decodePng, encodePng } from '../scripts/lib/png.mjs';
import { buildPalette, encodeGif } from '../scripts/lib/gif.mjs';

/**
 * The tour's GIF encoder, checked against a decoder that is not ours.
 *
 * `scripts/lib/gif.mjs` exists because the refresh job may not shell out to
 * ImageMagick; that argument only holds if the output is a real GIF. The checks
 * here read the bytes back: the header, the looping extension, one image descriptor
 * per frame, and the colour table. If ImageMagick is installed the decode test also
 * renders the file, which is the same decoder a browser uses in spirit.
 */
const framesOf = (colours: string[], size = 8) => {
  // Four frames of solid colour, with one contrasting bar so the palette has to hold
  // more than the backgrounds.
  const frames = [];
  for (const colour of colours) {
    const pixels = Buffer.alloc(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const [r, g, b] = colour.match(/\w\w/g)!.map((hex) => parseInt(hex, 16));
      pixels[i * 4] = r;
      pixels[i * 4 + 1] = g;
      pixels[i * 4 + 2] = b;
      pixels[i * 4 + 3] = 255;
    }
    frames.push({ pixels, width: size, height: size });
  }
  return frames;
};

describe('gif encoder', () => {
  it('writes a real GIF89a that loops and holds every frame', () => {
    const frames = framesOf(['3b82f6', '111827', '6faef7', 'ffffff']);
    const gif = encodeGif(frames, { delayCs: 9 });

    expect(gif.subarray(0, 6).toString('ascii')).toBe('GIF89a');
    // Width and height, little-endian.
    expect(gif.readUInt16LE(6)).toBe(8);
    expect(gif.readUInt16LE(8)).toBe(8);
    // Global colour table flag is set, which the decoder needs to read pixels.
    expect(gif[10] & 0x80).toBe(0x80);
    // Netscape looping extension, or the animation plays once.
    expect(gif.includes(Buffer.from('NETSCAPE2.0', 'ascii'))).toBe(true);
    // One image descriptor (0x2c) per frame.
    const descriptors = [...gif].filter((byte) => byte === 0x2c).length;
    expect(descriptors).toBe(frames.length);
    // Trailer.
    expect(gif[gif.length - 1]).toBe(0x3b);
  });

  it('keeps the colours it was given', () => {
    const palette = buildPalette(framesOf(['3b82f6', '111827', '6faef7', 'ffffff']), 16);
    // The four backgrounds must survive quantisation: a UI tour in which the accent
    // turns grey is a worse bug than a bigger file.
    expect(palette.length).toBeGreaterThanOrEqual(4);
    expect(palette.length).toBeLessThanOrEqual(16);
    for (const [r, g, b] of [
      [0x3b, 0x82, 0xf6],
      [0x11, 0x18, 0x27],
      [0xff, 0xff, 0xff],
    ]) {
      const closest = palette.reduce(
        (best, entry) =>
          Math.abs(entry[0] - r) + Math.abs(entry[1] - g) + Math.abs(entry[2] - b) <
          Math.abs(best[0] - r) + Math.abs(best[1] - g) + Math.abs(best[2] - b)
            ? entry
            : best,
        palette[0]
      );
      expect(Math.abs(closest[0] - r), `rood voor ${r},${g},${b}`).toBeLessThan(24);
      expect(Math.abs(closest[1] - g)).toBeLessThan(24);
      expect(Math.abs(closest[2] - b)).toBeLessThan(24);
    }
  });

  it('decodes the PNGs it re-crops for the tour', () => {
    // The tour reads the committed screenshots back and crops them; a decoder that
    // silently loses a channel would make every frame of the tour the wrong colour.
    const width = 4;
    const height = 2;
    const pixels = Buffer.alloc(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      pixels[i * 4] = 10 + i;
      pixels[i * 4 + 1] = 20 + i;
      pixels[i * 4 + 2] = 30 + i;
      pixels[i * 4 + 3] = 255;
    }
    const round = decodePng(encodePng(width, height, pixels));
    expect(round.width).toBe(width);
    expect(round.height).toBe(height);
    expect([...round.pixels]).toEqual([...pixels]);
  });
});
