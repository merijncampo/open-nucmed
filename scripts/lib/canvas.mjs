/**
 * A tiny software canvas: RGBA buffer, anti-aliased polygon fill, and text.
 *
 * Why not node-canvas or skia: both are native builds (Cairo, skia) that need
 * system libraries and a compile step, and the point of the README renderer is
 * that it runs anywhere `npm ci` works. The shapes this site draws are
 * rectangles, rounded rectangles, circles and text — all reducible to quads,
 * which is what `fillPolygon` takes.
 *
 * Anti-aliasing is 4×4 supersampled coverage per pixel, computed with a scanline
 * fill inside each pixel's box. It is not fast; it is deterministic, and it is
 * fast enough for nine images at 2560×1600 (about a second each).
 */
import { ringToPolygon } from './truetype.mjs';

/** Parse "#rrggbb", "#rrggbbaa" or "rgba(r,g,b,a)" into [r,g,b,a] 0–255. */
export function parseColor(value) {
  if (value == null) return [0, 0, 0, 0];
  if (value === 'transparent') return [0, 0, 0, 0];
  const hex = /^#([0-9a-f]{3,8})$/i.exec(value.trim());
  if (hex) {
    const raw = hex[1];
    const part = (start, length) => parseInt(raw.slice(start, start + length), 16);
    if (raw.length === 3) return [part(0, 1) * 17, part(1, 1) * 17, part(2, 1) * 17, 255];
    if (raw.length === 4)
      return [part(0, 1) * 17, part(1, 1) * 17, part(2, 1) * 17, part(3, 1) * 17];
    if (raw.length === 6) return [part(0, 2), part(2, 2), part(4, 2), 255];
    if (raw.length === 8) return [part(0, 2), part(2, 2), part(4, 2), part(6, 2)];
  }
  const fn = /^rgba?\(([^)]+)\)$/i.exec(value.trim());
  if (fn) {
    const parts = fn[1]
      .split(/[,/\s]+/)
      .filter(Boolean)
      .map(Number);
    return [
      parts[0] ?? 0,
      parts[1] ?? 0,
      parts[2] ?? 0,
      parts.length > 3 ? Math.round((parts[3] ?? 1) * 255) : 255,
    ];
  }
  throw new Error(`onbekende kleur: ${value}`);
}

export function createCanvas(width, height, background = '#ffffff') {
  const pixels = Buffer.alloc(width * height * 4);
  const [r, g, b, a] = parseColor(background);
  for (let i = 0; i < width * height; i++) {
    pixels[i * 4] = r;
    pixels[i * 4 + 1] = g;
    pixels[i * 4 + 2] = b;
    pixels[i * 4 + 3] = a;
  }

  const blend = (x, y, [cr, cg, cb, ca], coverage) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const alpha = (ca / 255) * coverage;
    if (alpha <= 0) return;
    const i = (y * width + x) * 4;
    pixels[i] = Math.round(pixels[i] * (1 - alpha) + cr * alpha);
    pixels[i + 1] = Math.round(pixels[i + 1] * (1 - alpha) + cg * alpha);
    pixels[i + 2] = Math.round(pixels[i + 2] * (1 - alpha) + cb * alpha);
    pixels[i + 3] = Math.min(255, pixels[i + 3] + Math.round(alpha * 255));
  };

  /**
   * Fill a closed polygon with the non-zero rule and 4×4 supersampling.
   *
   * Edges are scanned with horizontal sample rays, which keeps the code short at
   * the cost of speed; the shapes are small relative to the frame.
   */
  const fillPolygon = (points, color) => fillRings([points], color);

  /**
   * Fill several closed rings as one shape with the non-zero winding rule.
   *
   * Glyphs are made of an outer ring and inner rings that are *holes* ('o', 'e',
   * 'R'), and the holes are wound the other way round. Non-zero is what TrueType
   * expects: even-odd would also punch a hole wherever a contour merely *touches*
   * itself — which is exactly what happens in heavy weights, where the stem of an
   * 'N' or the bowl of a 'u' joins the next stroke with a zero-width seam. That
   * showed up as a thin white sliver in the first renders.
   */
  const fillRings = (rings, color) => {
    if (rings.every((ring) => ring.length < 3)) return;
    const rgba = parseColor(color);
    let minY = Infinity;
    let maxY = -Infinity;
    let minX = Infinity;
    let maxX = -Infinity;
    for (const ring of rings) {
      for (const { x, y } of ring) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(height - 1, Math.ceil(maxY));
    const x0 = Math.max(0, Math.floor(minX));
    const x1 = Math.min(width - 1, Math.ceil(maxX));
    if (x1 < x0 || y1 < y0) return;
    const SAMPLES = 4;
    const coverage = new Float32Array(x1 - x0 + 1);
    const spans = [];
    for (let py = y0; py <= y1; py++) {
      coverage.fill(0);
      let touched = false;
      for (let sy = 0; sy < SAMPLES; sy++) {
        const scanY = py + (sy + 0.5) / SAMPLES;
        // Intersections of this ray with every edge, with the direction of the
        // edge (downhill = +1, uphill = -1) so the winding can be accumulated.
        spans.length = 0;
        for (const ring of rings) {
          for (let i = 0; i < ring.length; i++) {
            const p = ring[i];
            const q = ring[(i + 1) % ring.length];
            if (p.y === q.y) continue;
            const lower = Math.min(p.y, q.y);
            const upper = Math.max(p.y, q.y);
            if (scanY < lower || scanY >= upper) continue;
            spans.push({
              x: p.x + ((scanY - p.y) / (q.y - p.y)) * (q.x - p.x),
              dir: q.y > p.y ? 1 : -1,
            });
          }
        }
        if (spans.length < 2) continue;
        spans.sort((a, b) => a.x - b.x);
        // Walk left to right and fill while the winding number is non-zero.
        let winding = 0;
        let from = null;
        for (const span of spans) {
          const wasInside = winding !== 0;
          winding += span.dir;
          const isInside = winding !== 0;
          if (!wasInside && isInside) from = span.x;
          if (wasInside && !isInside && from !== null) {
            const to = span.x;
            for (let px = Math.floor(from); px <= Math.ceil(to); px++) {
              if (px < x0 || px > x1 || to <= from) continue;
              const left = Math.max(from, px);
              const right = Math.min(to, px + 1);
              if (right <= left) continue;
              // One sample row of full horizontal coverage adds 1/SAMPLES: the
              // vertical fraction this ray represents.
              coverage[px - x0] += (right - left) / SAMPLES;
              touched = true;
            }
            from = null;
          }
        }
      }
      if (!touched) continue;
      for (let px = x0; px <= x1; px++) {
        const value = coverage[px - x0];
        if (value > 0.0001) blend(px, py, rgba, Math.min(1, value));
      }
    }
  };

  const fillRect = (x, y, w, h, color) =>
    fillPolygon(
      [
        { x, y },
        { x: x + w, y },
        { x: x + w, y: y + h },
        { x, y: y + h },
      ],
      color
    );

  const roundRectPath = (x, y, w, h, radius) => {
    const r = Math.min(radius, w / 2, h / 2);
    const points = [];
    const arc = (cx, cy, from, to) => {
      const steps = Math.max(6, Math.ceil(((to - from) / (Math.PI / 2)) * 8));
      for (let i = 0; i <= steps; i++) {
        const angle = from + ((to - from) * i) / steps;
        points.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
      }
    };
    arc(x + w - r, y + r, -Math.PI / 2, 0);
    arc(x + w - r, y + h - r, 0, Math.PI / 2);
    arc(x + r, y + h - r, Math.PI / 2, Math.PI);
    arc(x + r, y + r, Math.PI, Math.PI * 1.5);
    return points;
  };

  const fillRoundRect = (x, y, w, h, radius, color) =>
    fillPolygon(roundRectPath(x, y, w, h, radius), color);

  /** A stroked rounded rectangle, drawn as the area between two rings. */
  const strokeRoundRect = (x, y, w, h, radius, color, lineWidth = 1) => {
    const outer = roundRectPath(x, y, w, h, radius);
    const inner = roundRectPath(
      x + lineWidth,
      y + lineWidth,
      w - lineWidth * 2,
      h - lineWidth * 2,
      Math.max(0, radius - lineWidth)
    ).reverse();
    // Non-zero winding is emulated by filling both rings; for these convex
    // shapes the overlap is exactly the border.
    fillPolygon(outer, color);
    fillPolygon(inner, background);
    return { outer, inner };
  };

  const fillCircle = (cx, cy, r, color) => {
    const points = [];
    const steps = Math.max(12, Math.ceil(r * 2));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      points.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
    }
    fillPolygon(points, color);
  };

  /**
   * Draw one line of text.
   *
   * `font` is an object from `parseFont`. Text is laid out left to right with
   * the font's own advances; no shaping, no kerning, no wrapping. Everything the
   * site renders in these captures is Dutch and Latin, which is exactly the case
   * this handles.
   */
  const fillText = (text, x, y, { font, size, color, weight = 400, letterSpacing = 0 }) => {
    const scale = size / font.unitsPerEm;
    const glyphs = font.contours;
    const advance = font.advanceAt ? font.advanceAt(weight) : null;
    let cursor = x;
    const baseline = y; // y is the baseline, like SVG's dominant-baseline
    for (const char of text) {
      const rings = glyphs(char, weight);
      if (rings.length) {
        // All rings of one glyph are filled together, so counters stay open.
        // Glyph space: y grows up; canvas space: y grows down.
        fillRings(
          rings.map((ring) =>
            ringToPolygon(ring).map((point) => ({
              x: cursor + point.x * scale,
              y: baseline - point.y * scale,
            }))
          ),
          color
        );
      }
      const adv = advance ? advance(char) : font.advance(char);
      cursor += adv * scale + letterSpacing;
    }
    return cursor;
  };

  const measureText = (text, { font, size, weight = 400, letterSpacing = 0 }) => {
    const scale = size / font.unitsPerEm;
    const advance = font.advanceAt ? font.advanceAt(weight) : null;
    let total = 0;
    for (const char of text)
      total += (advance ? advance(char) : font.advance(char)) * scale + letterSpacing;
    return total;
  };

  return {
    width,
    height,
    pixels,
    fillRect,
    fillRoundRect,
    strokeRoundRect,
    fillCircle,
    fillPolygon,
    fillRings,
    fillText,
    measureText,
  };
}
