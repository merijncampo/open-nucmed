/**
 * The wordmark, defined once.
 *
 * The design uses an `N` with a raised azure `+` beside it — a letter plus the
 * universal sign for "care and addition", instead of the atom-orbit mark this
 * project shipped first. The `+` is drawn beside the letter, not inside it, so the
 * mark reads as one object at 30 px and as two at 400 px.
 *
 * The letterform is *geometry*, not type. An `N` set in the display face at 900
 * weight has a diagonal whose thickness changes with the font version, and a
 * favicon cannot wait for a webfont. So the letter is an 8-point polygon on a
 * 40-unit grid, and three renderers read it from here — the header logo, the
 * raster icon set (`gen-icons.mjs`), and the social card (`gen-og.mjs`). They used
 * to each carry their own numbers, which is why the favicon once looked like a
 * different object than the README logo.
 *
 * Geometry, unit space (× 40 for the icon grid):
 *   cap height   0.16 → 0.84
 *   left stem    0.20 → 0.32
 *   right stem   0.68 → 0.80
 *   diagonal     from (0.32,0.16) to (0.68,0.84), so its edges are parallel to the
 *                stems and merge into them without a seam
 *   plus          top-right, beyond the letter's right edge, centred on y ≈ 0.25
 */

/** Ink of the letterform. */
export const INK = [0x11, 0x18, 0x27];
/** The accent: the design's #6FAEF7. */
export const AZURE = [0x6f, 0xae, 0xf7];
/** Ground of a light tile. */
export const PAPER = [0xff, 0xff, 0xff];

export const GEOMETRY = {
  radius: 0.225,
  plus: { x: 0.855, y: 0.215, arm: 0.1, stroke: 0.052 },
};

/**
 * The `N` as the union of three opaque shapes: two stems and one diagonal band.
 *
 * Drawing it as a single polygon is the trap: the outline has two parallel
 * diagonals, and in a point list they cross in the middle (a bowtie), so even-odd
 * filling paints the counters and leaves the letter's own strokes empty. A union
 * has no such failure mode, and because the three shapes are the same colour the
 * overlaps are invisible.
 *
 * The band is a parallelogram: top edge from x 0.32→0.44 at y 0.16, bottom edge
 * from x 0.56→0.68 at y 0.84. It therefore meets the left stem at the top and the
 * right stem at the bottom without a seam.
 */
export const N_SHAPES = [
  { kind: 'rect', x0: 0.2, y0: 0.16, x1: 0.32, y1: 0.84 },
  { kind: 'rect', x0: 0.68, y0: 0.16, x1: 0.8, y1: 0.84 },
  { kind: 'band', top: [0.32, 0.44], bottom: [0.56, 0.68], y0: 0.16, y1: 0.84 },
];

/** Point in the diagonal band: interpolate the two edges with height. */
const inBand = (u, v, band) => {
  if (v < band.y0 || v > band.y1) return false;
  const t = (v - band.y0) / (band.y1 - band.y0);
  const x0 = band.top[0] + (band.bottom[0] - band.top[0]) * t;
  const x1 = band.top[1] + (band.bottom[1] - band.top[1]) * t;
  return u >= x0 && u <= x1;
};

export const inN = (u, v) =>
  N_SHAPES.some((shape) =>
    shape.kind === 'rect'
      ? u >= shape.x0 && u <= shape.x1 && v >= shape.y0 && v <= shape.y1
      : inBand(u, v, shape)
  );

/**
 * The `+`, as two axis-aligned bars.
 *
 * It is nudged to the top-right corner of the letter's bounding box, and it is
 * the one element rendered in the accent. 0.1 arm and 0.052 stroke put it in the
 * same optical weight class as a stem (0.12) without competing with it.
 */
export const PLUS_BARS = [
  [0.855 - 0.1, 0.215 - 0.026, 0.855 + 0.1, 0.215 + 0.026],
  [0.855 - 0.026, 0.215 - 0.1, 0.855 + 0.026, 0.215 + 0.1],
];

export const inPlus = (u, v, compact = false) =>
  PLUS_BARS.some(([x0, y0, x1, y1]) => {
    // At 16 px the plus is ~1.5 px wide; widen it so it covers a whole pixel.
    const pad = compact ? 0.012 : 0;
    return u >= x0 - pad && u <= x1 + pad && v >= y0 - pad && v <= y1 + pad;
  });

/** Rounded-square coverage for the icon tile. */
export const inTile = (u, v, radius = GEOMETRY.radius) => {
  const x = Math.min(u, 1 - u);
  const y = Math.min(v, 1 - v);
  if (x >= radius || y >= radius) return true;
  return Math.hypot(radius - x, radius - y) <= radius;
};

/** The shapes in paint order, for the rasterisers. */
export const shapes = (options = {}) => {
  const compact = options.compact ?? false;
  return [
    { test: (u, v) => inN(u, v), color: options.ink ?? INK, alpha: 1 },
    { test: (u, v) => inPlus(u, v, compact), color: options.accent ?? AZURE, alpha: 1 },
  ];
};

export const preset = (size) => ({ compact: size <= 32 });

/** The letterform as SVG path data, on the 40-unit grid, one subpath per shape. */
export const N_PATH = N_SHAPES.map((shape) => {
  if (shape.kind === 'rect') {
    return `M${(shape.x0 * 40).toFixed(2)} ${(shape.y0 * 40).toFixed(2)}h${(
      (shape.x1 - shape.x0) *
      40
    ).toFixed(2)}v${((shape.y1 - shape.y0) * 40).toFixed(2)}h-${(
      (shape.x1 - shape.x0) *
      40
    ).toFixed(2)}z`;
  }
  return `M${(shape.top[0] * 40).toFixed(2)} ${(shape.y0 * 40).toFixed(2)}L${(
    shape.top[1] * 40
  ).toFixed(2)} ${(shape.y0 * 40).toFixed(2)}L${(shape.bottom[1] * 40).toFixed(2)} ${(
    shape.y1 * 40
  ).toFixed(2)}L${(shape.bottom[0] * 40).toFixed(2)} ${(shape.y1 * 40).toFixed(2)}z`;
}).join('');

/** The `+` as two paths, same grid. */
export const PLUS_PATH = PLUS_BARS.map(
  ([x0, y0, x1, y1]) =>
    `M${(x0 * 40).toFixed(2)} ${(y0 * 40).toFixed(2)}h${((x1 - x0) * 40).toFixed(2)}v${((y1 - y0) * 40).toFixed(2)}h-${((x1 - x0) * 40).toFixed(2)}z`
);
