// Generates docs/logo.png — the atom mark on an ink tile, for the GitHub README.
//
// Same rules as gen-og.mjs: pure JavaScript (no ImageMagick, no fonts), the mark
// is supersampled 3x3 so the ellipses stay smooth at 256 px, and the file is
// byte-identical on every machine, so the maintenance workflow can regenerate it
// without producing a diff.
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodePng } from './lib/png.mjs';

const S = 256;
const SS = 4;
const INK = [0x10, 0x1b, 0x1e];
const PAPER = [0xfb, 0xfa, 0xf7];
const JADE = [0x40, 0xbd, 0x94];
const RADIUS = 0.22; // relative to the tile, matches the favicon's rounded square

// `|hypot(x/rx, y/ry) - 1| < t` is not a distance: on a strongly eccentric
// ellipse it varies with the angle and the stroke breaks into speckles. Dividing
// by the gradient magnitude gives a real distance, so the ring is equally thick
// everywhere (the same trick gen-og.mjs needs for its orbits).
const ring = (rx, ry, halfWidth, deg) => {
  const a = (deg * Math.PI) / 180;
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

const shapes = [
  { test: ring(0.315, 0.135, 0.011, -32), color: PAPER, alpha: 0.55 },
  { test: ring(0.315, 0.135, 0.011, 28), color: PAPER, alpha: 0.55 },
  { test: (u, v) => Math.hypot(u - 0.5, v - 0.5) <= 0.085, color: PAPER, alpha: 1 },
  { test: (u, v) => Math.hypot(u - 0.5, v - 0.5) <= 0.032, color: INK, alpha: 1 },
  { test: (u, v) => Math.hypot(u - 0.765, v - 0.31) <= 0.052, color: JADE, alpha: 1 },
];

/** Rounded-square coverage for the tile itself. */
const inTile = (u, v) => {
  const x = Math.min(u, 1 - u);
  const y = Math.min(v, 1 - v);
  if (x >= RADIUS || y >= RADIUS) return true;
  return Math.hypot(RADIUS - x, RADIUS - y) <= RADIUS;
};

const px = Buffer.alloc(S * S * 4);
for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 0;
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const u = (x + (sx + 0.5) / SS) / S;
        const v = (y + (sy + 0.5) / SS) / S;
        if (!inTile(u, v)) continue;
        let hit = [INK[0], INK[1], INK[2], 1];
        for (const shape of shapes) {
          if (shape.test(u, v)) hit = [shape.color[0], shape.color[1], shape.color[2], shape.alpha];
        }
        r += hit[0];
        g += hit[1];
        b += hit[2];
        a += hit[3];
      }
    }
    const i = (y * S + x) * 4;
    if (a === 0) continue;
    px[i] = Math.round(r / a);
    px[i + 1] = Math.round(g / a);
    px[i + 2] = Math.round(b / a);
    px[i + 3] = Math.round((a / (SS * SS)) * 255);
  }
}

mkdirSync('docs', { recursive: true });
writeFileSync('docs/logo.png', encodePng(S, S, px));
console.log('wrote docs/logo.png (256x256)');
