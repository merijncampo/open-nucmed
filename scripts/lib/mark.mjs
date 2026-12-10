/**
 * The atom mark, defined once.
 *
 * The mark used to exist four times: in `public/favicon.svg`, in the header
 * component, in `gen-logo.mjs` and — with different numbers — in `gen-icons.mjs`.
 * Three of them drew paper orbits at 50 % opacity; the icon set drew flat grey
 * ones, with a larger nucleus. That is why the favicon looked like a different
 * object than the logo in the README.
 *
 * This is the canonical geometry, taken from the favicon and the README logo on
 * a 40-unit grid (rx 12.5, ry 5.4, stroke 1, nucleus 3.4, core 1.3, electron
 * r 2.1), expressed in a 0..1 unit square so every renderer can scale it.
 *
 * Two details matter for sharpness:
 *  - orbits are true distance fields, not `||p / r| − 1| < t`. On an eccentric
 *    ellipse that test varies with the angle and a thin stroke breaks into
 *    speckles, which is exactly what a 32 px favicon showed;
 *  - the electron sits on the point the second orbit actually passes through, so
 *    it is centred on its path instead of floating next to it.
 */

export const INK = [0x10, 0x1b, 0x1e];
export const PAPER = [0xfb, 0xfa, 0xf7];
export const JADE = [0x40, 0xbd, 0x94];

/** Canonical mark, in unit space. Matches public/favicon.svg and the header. */
export const GEOMETRY = {
  radius: 0.225,
  nucleus: 0.085,
  core: 0.033,
  orbitRx: 0.315,
  orbitRy: 0.135,
  /** Half the stroke width: a 1 px line on the 40-unit grid. */
  stroke: 0.0125,
  angles: [-32, 28],
  electron: 0.0525,
};

/**
 * The same mark, redrawn for 16–32 px.
 *
 * At 16 px the canonical mark is mostly sub-pixel: the orbit is 1 px wide but
 * drawn at 50 % opacity, and the nucleus is 2.7 px across, so the five shapes
 * average into one grey blob. This variant keeps the design but scales it ~1.3×
 * and makes the orbits nearly opaque, so every shape covers a whole pixel.
 */
export const GEOMETRY_COMPACT = {
  ...GEOMETRY,
  nucleus: 0.125,
  core: 0.05,
  orbitRx: 0.36,
  orbitRy: 0.155,
  stroke: 0.032,
  electron: 0.075,
};

const rad = (deg) => (deg * Math.PI) / 180;

/** Point on orbit `angle` at parameter `t` (0..2π), in unit space. */
export const orbitPoint = (t, angle, geometry = GEOMETRY) => {
  const a = rad(angle);
  const x = geometry.orbitRx * Math.cos(t);
  const y = geometry.orbitRy * Math.sin(t);
  return [0.5 + x * Math.cos(a) - y * Math.sin(a), 0.5 + x * Math.sin(a) + y * Math.cos(a)];
};

/** Ellipse-relative distance / gradient: a real distance, so the ring is even. */
const ring = (rx, ry, halfWidth, deg) => {
  const a = rad(deg);
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  return (u, v) => {
    const dx = u - 0.5;
    const dy = v - 0.5;
    const x = dx * ca + dy * sa;
    const y = -dx * sa + dy * ca;
    const h = Math.hypot(x / rx, y / ry);
    if (h === 0) return false;
    const gradient = Math.hypot(x / (rx * rx * h), y / (ry * ry * h));
    return Math.abs(h - 1) / gradient < halfWidth;
  };
};

const disc = (cx, cy, r) => (u, v) => (u - cx) ** 2 + (v - cy) ** 2 <= r * r;

/**
 * The shapes, in paint order. `orbitAlpha` < 1 lets the orbits cross the nucleus
 * and each other the way a line drawing does, instead of one erasing the other.
 */
export const shapes = (options = {}) => {
  const g = options.geometry ?? GEOMETRY;
  const stroke = options.stroke ?? g.stroke;
  const orbitAlpha = options.orbitAlpha ?? 0.5;
  // The electron sits on the second orbit, a little past twelve o'clock.
  const [ex, ey] = orbitPoint(-Math.PI / 2 + 0.42, g.angles[1], g);
  return [
    { test: ring(g.orbitRx, g.orbitRy, stroke, g.angles[0]), color: PAPER, alpha: orbitAlpha },
    { test: ring(g.orbitRx, g.orbitRy, stroke, g.angles[1]), color: PAPER, alpha: orbitAlpha },
    { test: disc(0.5, 0.5, g.nucleus), color: PAPER, alpha: 1 },
    { test: disc(0.5, 0.5, g.core), color: INK, alpha: 1 },
    { test: disc(ex, ey, g.electron), color: JADE, alpha: 1 },
  ];
};

/** Rounded-square coverage for the tile. `radius` is the corner, in unit space. */
export const inTile = (u, v, radius = GEOMETRY.radius) => {
  const x = Math.min(u, 1 - u);
  const y = Math.min(v, 1 - v);
  if (x >= radius || y >= radius) return true;
  return Math.hypot(radius - x, radius - y) <= radius;
};

/**
 * Which variant a given pixel size needs. Kept here rather than in the renderer
 * so the icons, the README logo and the social card cannot drift apart.
 */
export const preset = (size) => {
  if (size <= 32) return { geometry: GEOMETRY_COMPACT, orbitAlpha: 0.95, scale: 12 };
  if (size <= 96) return { geometry: { ...GEOMETRY, stroke: 0.0125 }, orbitAlpha: 0.55, scale: 8 };
  if (size <= 320) return { geometry: GEOMETRY, orbitAlpha: 0.55, scale: 4 };
  return { geometry: { ...GEOMETRY, stroke: 0.0105 }, orbitAlpha: 0.55, scale: 4 };
};
