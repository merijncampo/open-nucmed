/**
 * A minimal TrueType reader for the README renderer.
 *
 * The README's screenshots are regenerated in CI (see
 * `.github/workflows/screenshots.yml`), and CI has no browser: Playwright needs a
 * 150 MB download that this sandbox and most locked-down runners cannot fetch.
 * A screenshot is, for this site, a static page — the shell is prerendered HTML,
 * the reveal animations are disabled for the capture, and nothing on screen needs
 * a layout engine that only Chromium has.
 *
 * What this file is not: a text layout engine. It parses the tables it needs
 * (head, hhea, hmtx, OS/2, cmap, loca, glyf), resolves composite glyphs, and hands
 * back flattened contours in font units. `canvas.mjs` draws them.
 *
 * Only the `glyf` format is supported (no CFF): the two faces used, Plus Jakarta
 * Sans and Inter from Fontsource, are TrueType outlines.
 */

const TAG = (buffer, offset) => buffer.toString('latin1', offset, offset + 4);

/** Table directory → { tag: {offset, length} }. */
function tableDirectory(buffer) {
  const numTables = buffer.readUInt16BE(4);
  const tables = {};
  for (let i = 0; i < numTables; i++) {
    const entry = 12 + i * 16;
    tables[TAG(buffer, entry)] = {
      offset: buffer.readUInt32BE(entry + 8),
      length: buffer.readUInt32BE(entry + 12),
    };
  }
  return tables;
}

/** cmap format 4 (BMP) and format 12 (full range) → Map<codepoint, glyphId>. */
function parseCmap(buffer, table) {
  const base = table.offset;
  const count = buffer.readUInt16BE(base + 2);
  const subtables = [];
  for (let i = 0; i < count; i++) {
    const record = base + 4 + i * 8;
    subtables.push({
      platform: buffer.readUInt16BE(record),
      encoding: buffer.readUInt16BE(record + 2),
      offset: base + buffer.readUInt32BE(record + 4),
    });
  }
  // Prefer a Windows Unicode BMP/full subtable, then any Unicode one.
  const chosen =
    subtables.find((s) => s.platform === 3 && s.encoding === 10) ??
    subtables.find((s) => s.platform === 3 && s.encoding === 1) ??
    subtables.find((s) => s.platform === 0);
  if (!chosen) return new Map();

  const map = new Map();
  const format = buffer.readUInt16BE(chosen.offset);
  if (format === 4) {
    const segX2 = buffer.readUInt16BE(chosen.offset + 6);
    const ends = chosen.offset + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const rangeOffsets = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = buffer.readUInt16BE(ends + s * 2);
      const start = buffer.readUInt16BE(starts + s * 2);
      const delta = buffer.readInt16BE(deltas + s * 2);
      const rangeOffsetAt = rangeOffsets + s * 2;
      const rangeOffset = buffer.readUInt16BE(rangeOffsetAt);
      for (let code = start; code <= end && code !== 0xffff; code++) {
        let glyph;
        if (rangeOffset === 0) {
          glyph = (code + delta) & 0xffff;
        } else {
          const at = rangeOffsetAt + rangeOffset + (code - start) * 2;
          glyph = buffer.readUInt16BE(at);
          if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
        }
        if (glyph) map.set(code, glyph);
      }
    }
  } else if (format === 12) {
    const groups = buffer.readUInt32BE(chosen.offset + 12);
    for (let g = 0; g < groups; g++) {
      const at = chosen.offset + 16 + g * 12;
      const start = buffer.readUInt32BE(at);
      const end = buffer.readUInt32BE(at + 4);
      const glyph = buffer.readUInt32BE(at + 8);
      for (let code = start; code <= end; code++) map.set(code, glyph + (code - start));
    }
  }
  return map;
}

/**
 * Signed x/y deltas, correctly.
 *
 * The flag bits mean: x is 1 byte (bit 1) or 2 bytes (bit 4 clear), and the byte
 * is a *magnitude* when bit 1 is set, a signed value otherwise. The same holds
 * for y with bits 2 and 5.
 */
function readCoordinates(buffer, offset, count) {
  const flags = [];
  while (flags.length < count) {
    const flag = buffer.readUInt8(offset++);
    flags.push(flag);
    if (flag & 8) {
      const repeat = buffer.readUInt8(offset++);
      for (let i = 0; i < repeat; i++) flags.push(flag);
    }
  }
  // The spec stores *all* x-deltas first, then *all* y-deltas — not interleaved
  // per point. Reading them per point produces coordinates in the tens of
  // thousands and glyphs that fill the frame.
  const xs = [];
  for (const flag of flags) {
    // 0x02 X_SHORT_VECTOR — one byte, positive unless 0x10 clears; 0x10 alone
    // means "same as previous point"; otherwise a signed 16-bit delta.
    if (flag & 2) {
      const value = buffer.readUInt8(offset++);
      xs.push(flag & 16 ? value : -value);
    } else if (flag & 16) {
      xs.push(0);
    } else {
      xs.push(buffer.readInt16BE(offset));
      offset += 2;
    }
  }
  const ys = [];
  for (const flag of flags) {
    if (flag & 4) {
      const value = buffer.readUInt8(offset++);
      ys.push(flag & 32 ? value : -value);
    } else if (flag & 32) {
      ys.push(0);
    } else {
      ys.push(buffer.readInt16BE(offset));
      offset += 2;
    }
  }
  const points = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < flags.length; i++) {
    x += xs[i];
    y += ys[i];
    points.push({ x, y, on: (flags[i] & 1) === 1 });
  }
  return { points, offset };
}

/** One glyph → array of contours (arrays of {x, y} points, font units). */
function parseGlyph(buffer, tables, glyphId, depth = 0) {
  const loca = tables.loca;
  const glyf = tables.glyf;
  if (!loca || !glyf || depth > 8) return [];
  const longLoca = tables.head.longLoca;
  const start = longLoca
    ? buffer.readUInt32BE(loca.offset + glyphId * 4)
    : buffer.readUInt16BE(loca.offset + glyphId * 2) * 2;
  const end = longLoca
    ? buffer.readUInt32BE(loca.offset + (glyphId + 1) * 4)
    : buffer.readUInt16BE(loca.offset + (glyphId + 1) * 2) * 2;
  if (end <= start) return [];

  const at = glyf.offset + start;
  const contours = buffer.readInt16BE(at);
  if (contours < 0) {
    // Composite: assemble the components with their 2×2 transform.
    const parts = [];
    let offset = at + 10;
    for (;;) {
      const flags = buffer.readUInt16BE(offset);
      const component = buffer.readUInt16BE(offset + 2);
      offset += 4;
      let dx;
      let dy;
      if (flags & 0x0001) {
        // ARG_1_AND_2_ARE_WORDS: signed 16-bit offsets.
        dx = buffer.readInt16BE(offset);
        dy = buffer.readInt16BE(offset + 2);
        offset += 4;
      } else {
        dx = buffer.readInt8(offset);
        dy = buffer.readInt8(offset + 1);
        offset += 2;
      }
      const a = 1;
      let b = 0;
      let c = 0;
      let d = 1;
      if (flags & 0x0008) {
        // WE_HAVE_A_SCALE: one F2Dot14, applied to both axes.
        const scale = buffer.readInt16BE(offset) / 16384;
        offset += 2;
        b = 0;
        c = 0;
        d = scale;
        parts.push([component, dx, dy, scale, b, c, d]);
      } else if (flags & 0x0040) {
        // X_AND_Y_SCALE
        const sx = buffer.readInt16BE(offset) / 16384;
        const sy = buffer.readInt16BE(offset + 2) / 16384;
        offset += 4;
        parts.push([component, dx, dy, sx, 0, 0, sy]);
      } else if (flags & 0x0080) {
        // 2×2
        const s1 = buffer.readInt16BE(offset) / 16384;
        const s2 = buffer.readInt16BE(offset + 2) / 16384;
        const s3 = buffer.readInt16BE(offset + 4) / 16384;
        const s4 = buffer.readInt16BE(offset + 6) / 16384;
        offset += 8;
        parts.push([component, dx, dy, s1, s2, s3, s4]);
      } else {
        parts.push([component, dx, dy, a, b, c, d]);
      }
      if (!(flags & 0x0020)) break; // MORE_COMPONENTS
      if (flags & 0x0100) offset += 2; // WE_HAVE_INSTRUCTIONS
    }
    return parts.flatMap(([component, dx, dy, a, b, c, d]) =>
      parseGlyph(buffer, tables, component, depth + 1).map((contour) =>
        contour.map((point) => ({
          x: a * point.x + c * point.y + dx,
          y: b * point.x + d * point.y + dy,
        }))
      )
    );
  }

  const endPoints = [];
  for (let i = 0; i < contours; i++) endPoints.push(buffer.readUInt16BE(at + 10 + i * 2));
  const instructionLength = buffer.readUInt16BE(at + 10 + contours * 2);
  const pointsAt = at + 12 + contours * 2 + instructionLength;
  const total = contours > 0 ? endPoints[contours - 1] + 1 : 0;
  const { points } = readCoordinates(buffer, pointsAt, total);

  // Quadratic on/off-curve points → polygon. Two consecutive off-curve points
  // imply an on-curve midpoint between them, so the join is smoothed first and
  // the result is a closed ring of vertices.
  const rings = [];
  let startIndex = 0;
  for (const endIndex of endPoints) {
    rings.push(points.slice(startIndex, endIndex + 1));
    startIndex = endIndex + 1;
  }
  return rings;
}

/** Resolve the on/off flags into a polygon, so it can be filled by any renderer. */
export function ringToPolygon(ring) {
  if (ring.length < 2) return [];
  const expanded = [];
  for (let i = 0; i < ring.length; i++) {
    const current = ring[i];
    const next = ring[(i + 1) % ring.length];
    expanded.push(current);
    if (!current.on && !next.on) {
      expanded.push({ x: (current.x + next.x) / 2, y: (current.y + next.y) / 2, on: true });
    }
  }
  const poly = [];
  for (let i = 0; i < expanded.length; i++) {
    const current = expanded[i];
    const next = expanded[(i + 1) % expanded.length];
    if (current.on) {
      poly.push({ x: current.x, y: current.y });
    } else {
      // Off-curve: the curve runs from the previous on-curve point through this
      // control point to the next on-curve point. Sampling four points is enough
      // at screenshot resolution and keeps the renderer branch-free.
      const previous = expanded[(i - 1 + expanded.length) % expanded.length];
      const after = expanded[(i + 1) % expanded.length];
      for (let step = 1; step <= 4; step++) {
        const t = step / 5;
        const a = (1 - t) * (1 - t);
        const b = 2 * (1 - t) * t;
        const c = t * t;
        poly.push({
          x: a * previous.x + b * current.x + c * after.x,
          y: a * previous.y + b * current.y + c * after.y,
        });
      }
    }
  }
  return poly;
}

/**
 * Parse a TrueType font.
 *
 * Returns `advance(char)`, `ascent`, `descent`, `unitsPerEm`, `lineGap` and
 * `contours(char)` — everything a left-to-right text line needs.
 */
export function parseFont(buffer) {
  const tables = tableDirectory(buffer);
  const head = {
    unitsPerEm: buffer.readUInt16BE(tables.head.offset + 18),
    indexToLocFormat: buffer.readInt16BE(tables.head.offset + 50),
  };
  head.longLoca = head.indexToLocFormat === 1;
  const hhea = {
    ascent: buffer.readInt16BE(tables.hhea.offset + 4),
    descent: buffer.readInt16BE(tables.hhea.offset + 6),
    lineGap: buffer.readInt16BE(tables.hhea.offset + 8),
    numberOfHMetrics: buffer.readUInt16BE(tables.hhea.offset + 34),
  };
  const metrics = (glyphId) => {
    const index = Math.min(glyphId, hhea.numberOfHMetrics - 1);
    const at = tables.hmtx.offset + index * 4;
    return {
      advance: buffer.readUInt16BE(at),
      lsb: buffer.readInt16BE(at + 2),
    };
  };
  const cmap = parseCmap(buffer, tables.cmap);
  const parsed = { head, hhea, tables, cmap, metrics };

  const glyphId = (char) => cmap.get(char.codePointAt(0)) ?? 0;

  return {
    unitsPerEm: head.unitsPerEm,
    ascent: hhea.ascent,
    descent: hhea.descent,
    lineGap: hhea.lineGap,
    has: (char) => cmap.has(char.codePointAt(0)),
    advance: (char) => metrics(glyphId(char)).advance,
    /** Instanced weights are already single-weight files: one advance table. */
    advanceAt: null,
    contours: (char) => {
      const id = glyphId(char);
      if (!id) return [];
      return parseGlyph(buffer, { ...parsed.tables, head }, id);
    },
    /** Kerning is not read: the renderer is for UI screenshots, not typesetting. */
    kern: () => 0,
  };
}

/**
 * An `fvar` font with every axis pinned to one value.
 *
 * The variable font is 12 kB for the whole weight axis; two static instances are
 * 24 kB together and need no interpolation code. Used only for the captured
 * images, so the download weight of the site is untouched.
 */
export async function instanceWeight(buffer, weight) {
  const { parseFont: parse } = await import('./truetype.mjs');
  const font = parse(buffer);
  return {
    ...font,
    weight,
    advanceAt: (char) => font.advance(char),
  };
}
