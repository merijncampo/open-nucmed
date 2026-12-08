import { writeFileSync } from 'node:fs';
import { encodePng } from './lib/png.mjs';

// ---- shape helpers (all in 0..1 unit space) ----
const roundedRect = (x, y, w, h, r) => (px, py) => {
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const dx = Math.max(x + r - px, 0, px - (x + w - r));
  const dy = Math.max(y + r - py, 0, py - (y + h - r));
  return dx * dx + dy * dy <= r * r;
};
const ringEllipse = (cx, cy, rx, ry, thick, angle) => (px, py) => {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const dx = px - cx;
  const dy = py - cy;
  const u = dx * ca + dy * sa;
  const v = -dx * sa + dy * ca;
  const d = Math.hypot(u / rx, v / ry);
  return Math.abs(d - 1) < thick;
};
const disc = (cx, cy, r) => (px, py) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r;

const INK = [0x10, 0x1b, 0x1e];
const PAPER = [0xfb, 0xfa, 0xf7];
const JADE = [0x40, 0xbd, 0x94];

function renderIcon(size) {
  const SS = 3; // supersampling factor
  const bg = roundedRect(0, 0, 1, 1, 0.21);
  const shell1 = ringEllipse(0.5, 0.5, 0.34, 0.135, 0.012, -32 * (Math.PI / 180));
  const shell2 = ringEllipse(0.5, 0.5, 0.34, 0.135, 0.012, 28 * (Math.PI / 180));
  const electron = disc(0.795, 0.29, 0.058);
  const nucleus = disc(0.5, 0.5, 0.105);
  const core = disc(0.5, 0.5, 0.038);

  const px = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let ar = 0,
        ag = 0,
        ab = 0,
        aa = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const u = (x + (sx + 0.5) / SS) / size;
          const v = (y + (sy + 0.5) / SS) / size;
          if (!bg(u, v)) continue;
          let col = INK;
          if (shell1(u, v) || shell2(u, v)) col = [0x8a, 0x9e, 0xa0];
          if (nucleus(u, v)) col = PAPER;
          if (core(u, v)) col = INK;
          if (electron(u, v)) col = JADE;
          ar += col[0];
          ag += col[1];
          ab += col[2];
          aa += 255;
        }
      }
      const n = SS * SS;
      const i = (y * size + x) * 4;
      if (aa === 0) {
        px[i] = px[i + 1] = px[i + 2] = px[i + 3] = 0;
        continue;
      }
      px[i] = Math.round(ar / (aa / 255));
      px[i + 1] = Math.round(ag / (aa / 255));
      px[i + 2] = Math.round(ab / (aa / 255));
      px[i + 3] = Math.round(aa / n);
    }
  }
  return encodePng(size, size, px);
}

for (const [file, size] of [
  ['public/apple-touch-icon.png', 180],
  ['public/favicon-32.png', 32],
  ['public/icon-192.png', 192],
  ['public/icon-512.png', 512],
]) {
  writeFileSync(file, renderIcon(size));
  console.log('wrote', file, size + 'x' + size);
}
