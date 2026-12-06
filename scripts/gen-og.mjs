// Generates the 1200x630 Open Graph card: text base composed with ImageMagick,
// atom mark rendered here and composited on top.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { encodePng } from './lib/png.mjs';

const SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const SANS_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf';
const SERIF_B = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';

// 1) Background + typography
execFileSync('convert', [
  '-size', '1200x630', "xc:#101b1e",
  '(', '-size', '950x560', "radial-gradient:rgba(27,161,124,0.5)-rgba(27,161,124,0)", ')',
  '-geometry', '+170-200', '-compose', 'over', '-composite',
  '-stroke', 'rgba(255,255,255,0.045)', '-strokewidth', '1', '-fill', 'none',
  '-draw', 'line 0,210 1200,210', '-draw', 'line 0,420 1200,420', '-stroke', 'none',
  '-font', SANS_B, '-pointsize', '38', '-fill', '#fbfaf7', '-annotate', '+150+126', 'OpenNucMed',
  '-font', SANS, '-pointsize', '16', '-fill', 'rgba(255,255,255,0.45)', '-annotate', '+151+156', 'NUCLEAIRE GENEESKUNDE',
  '-font', SERIF, '-pointsize', '72', '-fill', '#fbfaf7', '-annotate', '+74+298', 'Nucleaire geneeskunde,',
  '-font', SERIF_B, '-pointsize', '72', '-fill', '#40bd94', '-annotate', '+74+386', 'helder uitgelegd.',
  '-font', SANS, '-pointsize', '24', '-fill', 'rgba(255,255,255,0.55)', '-annotate', '+78+450', 'Patiëntinformatie · isotopenlab · synthetische casussen',
  '-fill', '#1ba17c', '-draw', 'roundrectangle 78,498 336,550 26,26',
  '-font', SANS_B, '-pointsize', '18', '-fill', '#ffffff', '-annotate', '+103+531', 'open source · MIT',
  '/tmp/og-base.png',
]);

// 2) Atom mark (unit space, supersampled)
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
const disc = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

const S = 320;
const SS = 3;
const shapes = {
  ringA: ring(0.5, 0.5, 0.44, 0.165, 0.013, -32),
  ringB: ring(0.5, 0.5, 0.44, 0.165, 0.013, 28),
  electron: disc(0.86, 0.22, 0.072),
  nucleus: disc(0.5, 0.5, 0.13),
  core: disc(0.5, 0.5, 0.048),
};
const px = Buffer.alloc(S * S * 4);
for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const u = (x + (sx + 0.5) / SS) / S;
        const v = (y + (sy + 0.5) / SS) / S;
        let hit = null;
        if (shapes.ringA(u, v) || shapes.ringB(u, v)) hit = [0x40, 0xbd, 0x94, 0.85];
        if (shapes.nucleus(u, v)) hit = [0xfb, 0xfa, 0xf7, 1];
        if (shapes.core(u, v)) hit = [0x10, 0x1b, 0x1e, 1];
        if (shapes.electron(u, v)) hit = [0x40, 0xbd, 0x94, 1];
        if (hit) { r += hit[0]; g += hit[1]; b += hit[2]; a += hit[3] * 255; }
      }
    }
    const i = (y * S + x) * 4;
    const n = SS * SS;
    if (a === 0) { px[i + 3] = 0; continue; }
    const cover = a / 255;
    px[i] = Math.round(r / cover);
    px[i + 1] = Math.round(g / cover);
    px[i + 2] = Math.round(b / cover);
    px[i + 3] = Math.round(a / n);
  }
}
writeFileSync('/tmp/og-atom.png', encodePng(S, S, px));

execFileSync('convert', [
  '/tmp/og-base.png', '/tmp/og-atom.png',
  '-geometry', '+892+16', '-compose', 'over', '-composite',
  '-strip', '-colors', '128', '-depth', '8', 'public/og-image.png',
]);

for (const f of ['/tmp/og-base.png', '/tmp/og-atom.png']) execFileSync('rm', ['-f', f]);
console.log('wrote public/og-image.png');
