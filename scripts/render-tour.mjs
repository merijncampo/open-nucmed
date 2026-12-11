// Builds the animated tour in `docs/media/` from the same renders as the README.
//
//   node scripts/render-tour.mjs
//
// Why this replaced the Playwright recording: the old tour was a capture of an older
// design — it showed a header with "Mijn afspraak" and a tagline that no longer
// exists — and it could only be refreshed on a machine with Chromium. The tour now
// pans across the deterministic renders, so it is a view of what the site actually
// ships. It is not a recording of interactions (the quiz being answered, the
// calendar being moved); if that is what you need, `capture-tour.mjs` still does it
// with a browser.
//
// ImageMagick is required (crop + scale + encode), exactly as before.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs/media');
const assets = join(root, 'docs/assets');

/**
 * The pages in the order a reader meets them, with the caption the frame earns.
 * `focus` is where in the page the pan starts, as a fraction of the free space.
 */
const TOUR = [
  { file: 'home.png', label: 'home' },
  { file: 'catalogue.png', label: 'catalogus' },
  { file: 'procedure.png', label: 'onderzoekspagina' },
  { file: 'cases.png', label: 'casusbibliotheek' },
  { file: 'quiz.png', label: 'kennisquiz' },
  { file: 'isotope-lab.png', label: 'isotopenlab' },
  { file: 'safety.png', label: 'leefregels' },
  { file: 'status.png', label: 'projectstatus' },
];

const OUT_W = 720;
const OUT_H = 450;
const FRAMES_PER_PAGE = 6;

const has = (command) => {
  try {
    execFileSync('command', ['-v', command], { shell: true, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};
if (!has('convert')) {
  console.error('ImageMagick (convert) ontbreekt; de tour wordt niet opnieuw opgebouwd.');
  process.exit(1);
}

const frames = mkdtempSync(join(tmpdir(), 'onm-tour-'));
mkdirSync(outDir, { recursive: true });

let index = 0;
for (const page of TOUR) {
  const source = join(assets, page.file);
  if (!existsSync(source)) {
    console.error(`Ontbreekt: docs/assets/${page.file} — draai eerst scripts/render-readme.mjs.`);
    process.exit(1);
  }
  // Read the real pixel size, so a taller frame (the home page) is not cropped away.
  const [w, h] = execFileSync('identify', ['-format', '%w %h', source])
    .toString()
    .trim()
    .split(' ')
    .map(Number);
  // A 16:10 window, matching the captures themselves; scaled to 16:9 output.
  const cropH = Math.min(h, Math.round(w * (OUT_H / OUT_W)));
  const cropW = Math.min(w, Math.round(cropH * (OUT_W / OUT_H)));
  const freeY = Math.max(0, h - cropH);
  const freeX = Math.max(0, w - cropW);
  for (let frame = 0; frame < FRAMES_PER_PAGE; frame++) {
    const t = frame / (FRAMES_PER_PAGE - 1);
    // Ease in and out of every page: the start and end of a pan are where the eye
    // reads, the middle is where it moves.
    const eased = t * t * (3 - 2 * t);
    const y = Math.round(freeY * eased);
    const x = Math.round(freeX * 0.5);
    const out = join(frames, `f${String(index++).padStart(4, '0')}.png`);
    execFileSync('convert', [
      source,
      // `+repage` matters: a crop keeps its offset as the page geometry, and a PNG
      // that still claims `+0+57` makes the assembled GIF add 57 px of canvas at
      // the bottom of every frame instead of panning inside one.
      '-crop',
      `${cropW}x${cropH}+${x}+${y}`,
      '+repage',
      '-resize',
      `${OUT_W}x${OUT_H}!`,
      out,
    ]);
  }
}

const gif = join(outDir, 'tour.gif');
const webp = join(outDir, 'tour.webp');
// 8 = 80 ms per frame at ImageMagick's 100ths-of-a-second delay. 60 ms reads as a
// scroll rather than a slideshow without making the file larger.
execFileSync('convert', [
  '-delay',
  '8',
  '-loop',
  '0',
  ...Array.from({ length: index }, (_, i) => join(frames, `f${String(i).padStart(4, '0')}.png`)),
  // `-layers Optimize` shrinks the payload by writing per-frame deltas; `-coalesce`
  // before encoding guarantees every frame is a full 720×450 canvas first.
  '-coalesce',
  '-layers',
  'Optimize',
  '-colors',
  '128',
  '-dither',
  'None',
  gif,
]);
execFileSync('convert', [gif, '-quality', '78', '-define', 'webp:method=6', webp]);
rmSync(frames, { recursive: true, force: true });
console.log(`${index} frames over ${TOUR.length} pagina's → docs/media/tour.webp en tour.gif`);
