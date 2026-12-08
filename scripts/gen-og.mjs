// Generates the 1200x630 Open Graph card.
//
// Entirely in JavaScript (no ImageMagick, no font packages): the background is a
// vertical gradient, the typography uses a dependency-free bitmap typeface in
// scripts/lib/glyphs.mjs, and the atom mark is rendered with the same
// supersampling approach as the favicon. That keeps the card reproducible on any
// machine — CI, macOS, Windows — instead of depending on DejaVu fonts being
// installed under /usr/share.
import { writeFileSync } from 'node:fs';
import { encodePng } from './lib/png.mjs';
import { drawText } from './lib/glyphs.mjs';

const W = 1200;
const H = 630;
const px = Buffer.alloc(W * H * 4);

// ---- background: ink with a jade glow behind the atom ----------------
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const glow = Math.max(0, 1 - Math.hypot((x - 1000) / 620, (y - 230) / 420));
    const t = glow ** 1.7;
    const i = (y * W + x) * 4;
    px[i] = Math.round(16 + t * 11); // 16 -> 27
    px[i + 1] = Math.round(27 + t * 120);
    px[i + 2] = Math.round(30 + t * 82);
    px[i + 3] = 255;
  }
}

const blend = (x, y, [r, g, b], alpha) => {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = Math.round(px[i] * (1 - alpha) + r * alpha);
  px[i + 1] = Math.round(px[i + 1] * (1 - alpha) + g * alpha);
  px[i + 2] = Math.round(px[i + 2] * (1 - alpha) + b * alpha);
};

// Hairlines, like the ruled grid used on the site.
for (let x = 0; x < W; x++) {
  blend(x, 210, [255, 255, 255], 0.045);
  blend(x, 420, [255, 255, 255], 0.045);
}

// ---- typography ------------------------------------------------------
const PAPER = [251, 250, 247];
const JADE = [64, 189, 148];
const MUTED = [255, 255, 255];

drawText(px, W, H, 'OpenNucMed', {
  x: 150,
  y: 96,
  size: 40,
  weight: 'bold',
  color: PAPER,
  alpha: 1,
});
drawText(px, W, H, 'NUCLEAIRE GENEESKUNDE', {
  x: 151,
  y: 148,
  size: 15,
  weight: 'bold',
  tracking: 4,
  color: MUTED,
  alpha: 0.5,
});
// Three short lines instead of two long ones: at this cap height a full
// sentence would run into the atom mark on the right.
drawText(px, W, H, 'Nucleaire', {
  x: 74,
  y: 234,
  size: 58,
  weight: 'regular',
  color: PAPER,
  alpha: 1,
});
drawText(px, W, H, 'geneeskunde,', {
  x: 74,
  y: 318,
  size: 58,
  weight: 'regular',
  color: PAPER,
  alpha: 1,
});
drawText(px, W, H, 'helder uitgelegd.', {
  x: 74,
  y: 402,
  size: 58,
  weight: 'bold',
  color: JADE,
  alpha: 1,
});
drawText(px, W, H, 'Patiëntinformatie · isotopenlab · synthetische casussen', {
  x: 78,
  y: 486,
  size: 18,
  weight: 'regular',
  color: MUTED,
  alpha: 0.6,
});

// Pill: "open source · MIT"
const pill = { x: 78, y: 522, w: 268, h: 52, r: 26 };
for (let y = pill.y; y < pill.y + pill.h; y++) {
  for (let x = pill.x; x < pill.x + pill.w; x++) {
    const dx = Math.max(pill.x + pill.r - x, 0, x - (pill.x + pill.w - pill.r));
    const dy = Math.max(pill.y + pill.r - y, 0, y - (pill.y + pill.h - pill.r));
    if (dx * dx + dy * dy <= pill.r * pill.r) blend(x, y, JADE, 1);
  }
}
drawText(px, W, H, 'open source · MIT', {
  x: 103,
  y: 538,
  size: 18,
  weight: 'bold',
  color: [255, 255, 255],
  alpha: 1,
});

// ---- atom mark, supersampled ----------------------------------------
const S = 280;
const SS = 3;
const mark = Buffer.alloc(S * S * 4);
const ring = (cx, cy, rx, ry, thick, deg) => {
  const a = (deg * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const u = dx * ca + dy * sa;
    const v = -dx * sa + dy * ca;
    return Math.abs(Math.hypot(u / rx, v / ry) - 1) < thick;
  };
};
const shapes = {
  ringA: ring(0.5, 0.5, 0.36, 0.14, 0.014, -32),
  ringB: ring(0.5, 0.5, 0.36, 0.14, 0.014, 28),
  nucleus: (x, y) => Math.hypot(x - 0.5, y - 0.5) <= 0.105,
  core: (x, y) => Math.hypot(x - 0.5, y - 0.5) <= 0.04,
  electron: (x, y) => Math.hypot(x - 0.8, y - 0.29) <= 0.06,
};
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
        let hit = null;
        if (shapes.ringA(u, v) || shapes.ringB(u, v)) hit = [0x40, 0xbd, 0x94, 1];
        if (shapes.nucleus(u, v)) hit = [0xfb, 0xfa, 0xf7, 1];
        if (shapes.core(u, v)) hit = [0x10, 0x1b, 0x1e, 1];
        if (shapes.electron(u, v)) hit = [0x40, 0xbd, 0x94, 1];
        if (hit) {
          r += hit[0];
          g += hit[1];
          b += hit[2];
          a += hit[3];
        }
      }
    }
    const i = (y * S + x) * 4;
    if (a === 0) continue;
    mark[i] = Math.round(r / a);
    mark[i + 1] = Math.round(g / a);
    mark[i + 2] = Math.round(b / a);
    mark[i + 3] = Math.round((a / (SS * SS)) * 255);
  }
}

// Composite the mark at 892,120 with alpha blending.
const offX = 890;
const offY = 172;
for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const alpha = mark[i + 3] / 255;
    if (alpha === 0) continue;
    blend(offX + x, offY + y, [mark[i], mark[i + 1], mark[i + 2]], alpha);
  }
}

writeFileSync('public/og-image.png', encodePng(W, H, px));
console.log('wrote public/og-image.png');
