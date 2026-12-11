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
import { inTile, shapes } from './lib/mark.mjs';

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

// ---- atom mark, rendered with the shared shape definition -------------
// The card used to carry its own copy of the orbits, drawn in flat jade: at this
// scale it read as a lime tangle rather than the paper orbits the logo uses. It
// now renders the same geometry as the icons (scripts/lib/mark.mjs) onto an ink
// disc, so the social card and the favicon show the same object.
const MARK = 232;
const MARK_SCALE = 4;
const TILE = [0x11, 0x18, 0x27];
const big = MARK * MARK_SCALE;
const markHi = Buffer.alloc(big * big * 4);
const markShapes = shapes({ compact: false, ink: [255, 255, 255] });
for (let y = 0; y < big; y++) {
  for (let x = 0; x < big; x++) {
    const u = (x + 0.5) / big;
    const v = (y + 0.5) / big;
    const i = (y * big + x) * 4;
    // A disc, not a rounded square: on a dark card a square tile reads as a
    // sticker. Off the disc the mark is transparent, so the glow shows through.
    if (!inTile(u, v, 0.5)) continue;
    let [r, g, b, a] = [TILE[0], TILE[1], TILE[2], 1];
    for (const shape of markShapes) {
      if (!shape.test(u, v)) continue;
      const sa = shape.alpha;
      r = shape.color[0] * sa + r * (1 - sa);
      g = shape.color[1] * sa + g * (1 - sa);
      b = shape.color[2] * sa + b * (1 - sa);
      a = sa + a * (1 - sa);
    }
    markHi[i] = Math.round(r);
    markHi[i + 1] = Math.round(g);
    markHi[i + 2] = Math.round(b);
    markHi[i + 3] = Math.round(a * 255);
  }
}

const mark = Buffer.alloc(MARK * MARK * 4);
const area = MARK_SCALE * MARK_SCALE;
for (let y = 0; y < MARK; y++) {
  for (let x = 0; x < MARK; x++) {
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 0;
    for (let sy = 0; sy < MARK_SCALE; sy++) {
      for (let sx = 0; sx < MARK_SCALE; sx++) {
        const i = ((y * MARK_SCALE + sy) * big + (x * MARK_SCALE + sx)) * 4;
        const alpha = markHi[i + 3] / 255;
        r += markHi[i] * alpha;
        g += markHi[i + 1] * alpha;
        b += markHi[i + 2] * alpha;
        a += alpha;
      }
    }
    const i = (y * MARK + x) * 4;
    if (a === 0) continue;
    mark[i] = Math.round(r / a);
    mark[i + 1] = Math.round(g / a);
    mark[i + 2] = Math.round(b / a);
    mark[i + 3] = Math.round((a / area) * 255);
  }
}

// Composite the mark in the top-right corner. It used to sit at 890,172 (300 px),
// where the disc ran straight through the third headline line ("… uitgelegd.")
// and the last letters disappeared behind it. Up and in, the corner is empty and
// the glow behind it does its job.
const offX = 1218 - MARK;
const offY = 72;
for (let y = 0; y < MARK; y++) {
  for (let x = 0; x < MARK; x++) {
    const i = (y * MARK + x) * 4;
    const alpha = mark[i + 3] / 255;
    if (alpha === 0) continue;
    blend(offX + x, offY + y, [mark[i], mark[i + 1], mark[i + 2]], alpha);
  }
}

writeFileSync('public/og-image.png', encodePng(W, H, px));
console.log('wrote public/og-image.png');
