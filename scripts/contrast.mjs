// WCAG 2.1 contrast audit for the design tokens actually used as text colours.
const hex = (h) =>
  h
    .replace('#', '')
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const BG = {
  paper: '#fbfaf7',
  white: '#ffffff',
  wash: '#f3f1ea',
  ink950: '#0b1220',
  ink900: '#111827',
};

// Text colours used on the dark sections. Low-opacity white is blended over the
// surface first, because that is what the eye (and WCAG) actually measures.
const blend = (fg, bg, alpha) => {
  const [f, b] = [fg.replace('#', ''), bg.replace('#', '')].map((h) =>
    h.match(/../g).map((x) => parseInt(x, 16))
  );
  return (
    '#' +
    f
      .map((c, i) =>
        Math.round(alpha * c + (1 - alpha) * b[i])
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
};
const FG = {
  'ink-300': '#63777a',
  'ink-350': '#5c7679',
  'ink-400': '#516a6c',
  'ink-500': '#4f6a6d',
  'ink-600': '#3b5356',
  'ink-700': '#2b3f42',
  'ink-800': '#1d2c2f',
  'ink-900': '#101b1e',
  'jade-600': '#3b82f6',
  'jade-700': '#2563eb',
  'jade-800': '#1d4ed8',
  'cobalt-600': '#2149eb',
  'cobalt-700': '#1a37d8',
  'ember-600': '#e9420a',
  'ember-700': '#c12f0b',
  'sand-700': '#8c6e4b',
};

const ON_DARK = {
  'jade-300': '#8db6f5',
  'jade-200': '#c9dcff',
  'white/70': blend('#ffffff', BG.ink950, 0.7),
  'white/90': blend('#ffffff', BG.ink950, 0.9),
};

const DARK_ONLY = new Set(['jade-200', 'jade-300']);

const rows = [];
for (const [name, color] of Object.entries(FG)) {
  for (const bgName of ['paper', 'white', 'wash']) {
    rows.push({ name, bg: bgName, r: ratio(color, BG[bgName]) });
  }
}
const fmt = (n) => n.toFixed(2);

console.log('FG'.padEnd(12) + 'on paper  on white  on wash   verdict');
for (const name of Object.keys(FG)) {
  const onPaper = rows.find((r) => r.name === name && r.bg === 'paper').r;
  const onWhite = rows.find((r) => r.name === name && r.bg === 'white').r;
  const onWash = rows.find((r) => r.name === name && r.bg === 'wash').r;
  // Report against the paper background, the worst case used for body copy.
  let verdict = 'AA tekst';
  if (onPaper < 4.5) verdict = onPaper >= 3 ? 'alleen groot/UI' : 'ONVOLDOENDE';
  // A few steps exist *only* for dark sections (the accent text on ink-950).
  // Listing them here would suggest they are body colours on white, which they
  // are not; the dark block below measures them where they are used.
  if (DARK_ONLY.has(name)) verdict = 'alleen op donker';
  console.log(
    name.padEnd(12) +
      fmt(onPaper).padEnd(10) +
      fmt(onWhite).padEnd(10) +
      fmt(onWash).padEnd(10) +
      verdict
  );
}

console.log('\nDark surfaces (target ≥ 4.5:1)');
console.log('FG'.padEnd(12) + 'on ink-950  on ink-900  verdict');
for (const [name, color] of Object.entries(ON_DARK)) {
  const a = ratio(color, BG.ink950);
  const b = ratio(color, BG.ink900);
  console.log(
    name.padEnd(12) +
      fmt(a).padEnd(12) +
      fmt(b).padEnd(12) +
      (Math.min(a, b) >= 4.5 ? 'AA tekst' : 'TE LAAG')
  );
}
console.log('');
