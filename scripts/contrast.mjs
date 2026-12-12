// WCAG 2.1 contrast audit for the design tokens, in both themes.
//
// The tokens are not literals any more: `src/styles/global.css` defines the ink
// axis and the surfaces as custom properties, and the dark theme redefines them.
// So this script reads that file instead of a copy — a palette change is measured
// the moment it is written, and the numbers in `docs/ontwerp.md` cannot drift from
// the CSS the way a hand-maintained table does.
//
//   node scripts/contrast.mjs              # both themes, pass/fail
//   node scripts/contrast.mjs --report     # same table, never fails
//
// What is measured: every token that is used as *text*, against every surface it
// is used on. Body copy and small labels need 4.5:1; the accent dot and the
// hairline rules are decorative and are listed separately at 3:1 (UI components).
import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/global.css', 'utf8');

/** The custom properties of one `:root { … }` block, as `[r, g, b]` triples. */
function variables(selector) {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`geen ${selector}-blok in global.css`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('\n  }', open);
  const body = css.slice(open, close);
  const out = {};
  for (const match of body.matchAll(/--([\w-]+):\s*([\d]+)\s+([\d]+)\s+([\d]+);/g)) {
    out[match[1]] = [Number(match[2]), Number(match[3]), Number(match[4])];
  }
  return out;
}

const LIGHT = variables(':root {');
const DARK = { ...LIGHT, ...variables(":root[data-theme='dark'] {") };

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** White at an opacity, composited over a surface — what the eye actually sees. */
const blend = (fg, bg, alpha) => fg.map((c, i) => Math.round(alpha * c + (1 - alpha) * bg[i]));

const WHITE = [255, 255, 255];

/** Text tokens. `4.5` is AA for body copy; nothing here is allowed below it. */
const TEXT = [
  'ink-300',
  'ink-350',
  'ink-400',
  'ink-500',
  'ink-600',
  'ink-700',
  'ink-800',
  'ink-900',
  'ink-950',
  'accent-600',
  'accent-700',
  'accent-800',
];

/** Surfaces each theme paints text on. */
const SURFACES = ['paper', 'surface', 'wash', 'mist'];

const fmt = (n) => n.toFixed(2);
const reportOnly = process.argv.includes('--report');
const failures = [];

function audit(theme, vars) {
  console.log(`\n${theme === 'light' ? 'Licht' : 'Donker'} — tekst op ${SURFACES.join(', ')}`);
  console.log('teken'.padEnd(12) + SURFACES.map((s) => s.padEnd(9)).join('') + 'verdict');
  for (const token of TEXT) {
    const value = vars[token];
    if (!value) continue;
    const ratios = SURFACES.map((surface) => ratio(value, vars[surface]));
    const worst = Math.min(...ratios);
    const verdict = worst >= 4.5 ? 'AA' : worst >= 3 ? 'alleen groot/UI' : 'TE LAAG';
    if (worst < 4.5) failures.push(`${theme}: ${token} haalt ${fmt(worst)}:1`);
    console.log(token.padEnd(12) + ratios.map((r) => fmt(r).padEnd(9)).join('') + verdict);
  }

  // On the dark plate. The plate does not invert with the theme, so it is
  // measured once, in light mode, against its own text colour.
  if (theme === 'light') {
    console.log('\nOp de donkere plaat (plate ' + '#0b1220' + ')');
    console.log('teken'.padEnd(16) + 'op plate   verdict');
    const plate = vars.plate;
    const onPlate = {
      'plate-text': vars['plate-ink'],
      'white/70': blend(WHITE, plate, 0.7),
      'white/60': blend(WHITE, plate, 0.6),
      'white/55': blend(WHITE, plate, 0.55),
      // The footer and the phone menu use 60 % and 55 % for body-sized links and
      // labels; 40–45 % only for decorative chevrons and one illustration caption.
      // Anything that carries words sits at or above the 55 % rung.
      'white/40': blend(WHITE, plate, 0.4),
      'white/50': blend(WHITE, plate, 0.5),
      'jade-300': vars['accent-300'],
    };
    for (const [name, value] of Object.entries(onPlate)) {
      const r = ratio(value, plate);
      // 12 px labels need 4.5; `white/50` is only used for illustration labels.
      const verdict = r >= 4.5 ? 'AA' : r >= 3 ? 'alleen groot/UI' : 'TE LAAG';
      if (r < 3) failures.push(`plaat: ${name} haalt ${fmt(r)}:1`);
      console.log(name.padEnd(16) + fmt(r).padEnd(11) + verdict);
    }
  }
}

console.log('Kleurcontrast uit src/styles/global.css');
audit('light', LIGHT);
audit('dark', DARK);

console.log('');
if (failures.length) {
  console.log(`✗ ${failures.length} tekort(en):`);
  failures.forEach((f) => console.log('   ' + f));
  if (!reportOnly) process.exitCode = 1;
} else {
  console.log('✓ elk teksttoken haalt AA in beide thema’s');
}
