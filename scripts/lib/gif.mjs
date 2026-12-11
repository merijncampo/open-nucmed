/**
 * A small GIF89a encoder: quantise to a shared palette, then LZW-compress.
 *
 * Why hand-rolled: the README tour is built in CI, and the first version shelled
 * out to ImageMagick. That worked locally and failed on the runner — an external
 * binary is a dependency with a version, a policy file and a PATH, and the refresh
 * job is exactly the place where "works on my machine" turns into a red workflow.
 * This file has no dependencies beyond `node:zlib`'s neighbours in this repo.
 *
 * Scope: what a screen capture needs. 256 colours max, one global palette, no
 * transparency, no interlacing. The palette comes from a median cut over the actual
 * pixels of every frame, so a UI with six greys and one accent keeps its six greys.
 */

/** Median cut over a 5-5-5 RGB histogram. Returns [[r,g,b], …] (≤ maxColors). */
export function buildPalette(frames, maxColors = 128) {
  // 32×32×32 bins keep the histogram small enough to sort and fine enough that a
  // UI's near-greys do not all collapse into one bucket.
  const bins = new Map();
  for (const { pixels } of frames) {
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      // Skip fully transparent pixels (the canvas is opaque, but be safe).
      if (pixels[i + 3] === 0) continue;
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      const bin = bins.get(key);
      if (bin) {
        bin.count++;
        bin.r += r;
        bin.g += g;
        bin.b += b;
      } else {
        bins.set(key, { count: 1, r, g, b });
      }
    }
  }

  let boxes = [
    [...bins.values()].map((bin) => ({
      count: bin.count,
      r: bin.r / bin.count,
      g: bin.g / bin.count,
      b: bin.b / bin.count,
    })),
  ];

  while (boxes.length < maxColors) {
    // Split the box with the widest channel range that holds more than one colour.
    let best = -1;
    let bestRange = 0;
    let bestChannel = 'r';
    boxes.forEach((box, index) => {
      if (box.length < 2) return;
      for (const channel of ['r', 'g', 'b']) {
        let min = Infinity;
        let max = -Infinity;
        for (const entry of box) {
          if (entry[channel] < min) min = entry[channel];
          if (entry[channel] > max) max = entry[channel];
        }
        // Weight by population: splitting a 3-colour box that covers half the
        // screen buys more than splitting a 40-colour box in one corner.
        const range = (max - min) * Math.log2(1 + box.reduce((sum, e) => sum + e.count, 0));
        if (range > bestRange) {
          bestRange = range;
          best = index;
          bestChannel = channel;
        }
      }
    });
    if (best === -1) break;
    const box = boxes[best].sort((a, b) => a[bestChannel] - b[bestChannel]);
    // Split at the population median, not the midpoint: the median keeps both
    // halves usefully large instead of producing one box of two pixels.
    const total = box.reduce((sum, entry) => sum + entry.count, 0);
    let running = 0;
    let cut = 1;
    for (let i = 0; i < box.length - 1; i++) {
      running += box[i].count;
      if (running >= total / 2) {
        cut = i + 1;
        break;
      }
    }
    const left = box.slice(0, cut);
    const right = box.slice(cut);
    if (!left.length || !right.length) {
      boxes.splice(best, 1);
      continue;
    }
    boxes.splice(best, 1, left, right);
  }

  return boxes.map((box) => {
    const total = box.reduce((sum, entry) => sum + entry.count, 0) || 1;
    return [
      Math.round(box.reduce((sum, entry) => sum + entry.r * entry.count, 0) / total),
      Math.round(box.reduce((sum, entry) => sum + entry.g * entry.count, 0) / total),
      Math.round(box.reduce((sum, entry) => sum + entry.b * entry.count, 0) / total),
    ];
  });
}

/**
 * LZW-compress one frame.
 *
 * GIF's LZW is little-endian bit packing with a variable code width that grows as
 * the dictionary fills, and a clear code whenever it reaches 4096 entries. The
 * dictionary is reset at the start of every frame — a shared dictionary across
 * frames is legal but makes the encoder stateful for a few kB.
 */
function lzw(indices, minCodeSize) {
  const CLEAR = 1 << minCodeSize;
  const EOI = CLEAR + 1;
  const out = [];
  let bitBuffer = 0;
  let bitCount = 0;
  const flush = () => {
    while (bitCount >= 8) {
      out.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };
  const write = (code, width) => {
    bitBuffer |= code << bitCount;
    bitCount += width;
    flush();
  };

  let dictionary = new Map();
  let next = EOI + 1;
  let width = minCodeSize + 1;

  const reset = () => {
    dictionary = new Map();
    next = EOI + 1;
    width = minCodeSize + 1;
  };

  write(CLEAR, width);
  reset();

  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const symbol = indices[i];
    const key = prefix * 4096 + symbol;
    const found = dictionary.get(key);
    if (found !== undefined) {
      prefix = found;
      continue;
    }
    write(prefix, width);
    if (next < 4096) {
      dictionary.set(key, next++);
      // The width grows when the next code would not fit.
      if (next > 1 << width && width < 12) width++;
    } else {
      write(CLEAR, width);
      reset();
    }
    prefix = symbol;
  }
  write(prefix, width);
  write(EOI, width);
  if (bitCount > 0) out.push(bitBuffer & 0xff);
  return Buffer.from(out);
}

/** Pack an array of palette indices into GIF sub-blocks (max 255 bytes each). */
function subBlocks(data) {
  const blocks = [];
  for (let offset = 0; offset < data.length; offset += 255) {
    const chunk = data.subarray(offset, offset + 255);
    blocks.push(Buffer.from([chunk.length]), chunk);
  }
  blocks.push(Buffer.from([0]));
  return Buffer.concat(blocks);
}

function header(width, height, palette) {
  // Colour table size must be a power of two, at least 2.
  let bits = 1;
  while (1 << bits < palette.length) bits++;
  const size = 1 << bits;
  const table = Buffer.alloc(size * 3);
  palette.forEach(([r, g, b], index) => {
    table[index * 3] = r;
    table[index * 3 + 1] = g;
    table[index * 3 + 2] = b;
  });

  const screen = Buffer.alloc(7);
  screen.writeUInt16LE(width, 0);
  screen.writeUInt16LE(height, 2);
  // Global colour table present, colour resolution 8, sorted off, size exponent.
  screen[4] = 0x80 | 0x70 | (bits - 1);
  screen[5] = 0; // background colour index
  screen[6] = 0; // pixel aspect ratio 1:1

  return Buffer.concat([Buffer.from('GIF89a', 'ascii'), screen, table]);
}

/** Nearest palette entry, with a small cache: UI frames repeat the same colours. */
function makeMapper(palette) {
  const cache = new Map();
  return (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const dr = r - palette[i][0];
      const dg = g - palette[i][1];
      const db = b - palette[i][2];
      // Weighted RGB distance: the eye is much more sensitive to green, and an
      // unweighted nearest colour makes skin tones and warm greys drift.
      const distance = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    cache.set(key, best);
    return best;
  };
}

/**
 * Encode RGBA frames into an animated, looping GIF.
 *
 * @param {{pixels: Uint8Array|Buffer, width: number, height: number}[]} frames
 * @param {{delayCs?: number, maxColors?: number}} options delay in 1/100 s
 */
export function encodeGif(frames, { delayCs = 8, maxColors = 128 } = {}) {
  if (!frames.length) throw new Error('encodeGif: geen frames');
  const { width, height } = frames[0];
  const palette = buildPalette(frames, maxColors);
  const map = makeMapper(palette);
  const minCodeSize = Math.max(2, Math.ceil(Math.log2(palette.length)));

  // Netscape looping extension: loop forever. Without it, browsers play once.
  const loop = Buffer.from([
    0x21,
    0xff,
    0x0b,
    ...Buffer.from('NETSCAPE2.0', 'ascii'),
    0x03,
    0x01,
    0x00,
    0x00,
    0x00,
  ]);

  const parts = [header(width, height, palette), loop];
  for (const frame of frames) {
    // Graphic control extension: delay, no transparency, disposal "leave in place"
    // (1) because every frame is a full frame.
    const delay = Buffer.alloc(8);
    delay[0] = 0x21;
    delay[1] = 0xf9;
    delay[2] = 0x04;
    delay[3] = 0x04;
    delay.writeUInt16LE(delayCs, 4);
    delay[6] = 0;
    delay[7] = 0;
    parts.push(delay);

    const descriptor = Buffer.alloc(10);
    descriptor[0] = 0x2c;
    descriptor.writeUInt16LE(0, 1);
    descriptor.writeUInt16LE(0, 3);
    descriptor.writeUInt16LE(width, 5);
    descriptor.writeUInt16LE(height, 7);
    descriptor[9] = 0; // no local colour table, not interlaced
    parts.push(descriptor);

    const indices = new Uint8Array(width * height);
    for (let i = 0, p = 0; i < indices.length; i++, p += 4) {
      indices[i] = map(frame.pixels[p], frame.pixels[p + 1], frame.pixels[p + 2]);
    }
    parts.push(Buffer.from([minCodeSize]), subBlocks(lzw(indices, minCodeSize)));
  }
  parts.push(Buffer.from([0x3b])); // trailer
  return Buffer.concat(parts);
}
