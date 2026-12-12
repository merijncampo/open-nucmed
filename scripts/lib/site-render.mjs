/**
 * Draws the site in software.
 *
 * The README shows screenshots, and the README must not show a UI that no longer
 * exists. Regenerating them needs a browser — unless the page is drawn from the
 * same data the page renders from. That is what this module does: no Chromium, no
 * headless shell, no 150 MB download, so the refresh job runs on a stock
 * `ubuntu-latest` runner and on any machine where `npm ci` works.
 *
 * The rule that keeps it honest: **text and numbers come from the content layer**,
 * never from a literal in here. If `PROCEDURES` says 35, the screenshot says 35;
 * if the hero headline changes, the screenshot changes. What is *placed* by hand is
 * the layout, because a screenshot is a picture of a design, not a second
 * implementation of the app.
 *
 * Scope, deliberately: the surfaces whose layout is a handful of rectangles —
 * home, the procedure catalogue and one procedure, the case list, the quiz, the
 * isotope lab, the household-rule calendar. Pages whose layout is a real component
 * tree (the biodistribution map's scroll stage, the viewport grid) stay as they
 * are until a browser capture is possible; pretending to draw them would produce a
 * picture that lies about the page.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas } from './canvas.mjs';
import { parseFont } from './truetype.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FONT_DIR = join(here, '..', 'assets', 'fonts');

/**
 * Light values are the design's flat palette. The dark column is what the same
 * capture looks like with `data-theme="dark"`: the ink axis inverts around the
 * plate, the surfaces lift, and the accent lightens because #3b82f6 on a dark
 * ground is 3.7:1. Both columns come from `src/styles/global.css` — the picture
 * cannot show a theme the site does not have.
 */
const THEME = {
  light: {},
  dark: {
    ink950: '#f8fafc',
    ink900: '#eef2f6',
    ink800: '#e2e8f0',
    ink700: '#d6dee9',
    ink600: '#cbd5e2',
    ink500: '#becad9',
    ink400: '#b2bfd0',
    ink300: '#94a3b8',
    glowA: '#132033',
    glowB: '#111a29',
    ink200: '#3a475a',
    ink100: '#202a3a',
    ink50: '#161e2c',
    wash: '#121926',
    paper: '#0d131f',
    jade500: '#6faef7',
    jade600: '#60a5fa',
    jade700: '#8db6f5',
    jade300: '#8db6f5',
    jade100: '#1a283f',
    jade50: '#152033',
    jade900: '#adc8fa',
    plate: '#080d18',
    plateInk: '#f8fafc',
    mark: '#f8fafc',
  },
};

const PALETTE = {
  ink950: '#0b1220',
  ink900: '#111827',
  ink800: '#1f2937',
  ink700: '#334155',
  ink600: '#3b4a5c',
  ink500: '#64748b',
  ink400: '#94a3b8',
  ink300: '#cbd5e1',
  ink200: '#e2e8f0',
  ink100: '#eef2f7',
  ink50: '#f6f8fb',
  wash: '#f7f9fc',
  paper: '#ffffff',
  jade500: '#6faef7',
  jade600: '#3b82f6',
  jade700: '#2563eb',
  jade300: '#8db6f5',
  jade100: '#e3edff',
  jade50: '#f2f7ff',
  jade900: '#123a6b',
  sand50: '#fbf7f1',
  sand200: '#eadfd0',
  ember700: '#a4501f',
  cobalt700: '#1d4ed8',
  // The dark plate: the announcement bar, the footer, the scan frames. It does not
  // invert with the theme, which is why the dark palette leaves it alone.
  plate: '#0b1220',
  plateInk: '#f8fafc',
  /** The colour of the letter in the logo: ink on paper, paper on the plate. */
  mark: '#111827',
};

/** The palette of one theme: the light values, overridden by the dark column. */
const palette = (theme = 'light') => ({ ...PALETTE, ...(THEME[theme] ?? {}) });

const FONTS = {};
function fonts() {
  if (FONTS.display) return FONTS;
  const load = (file) => parseFont(readFileSync(join(FONT_DIR, `${file}.ttf`)));
  FONTS.display = load('PlusJakartaSans-ExtraBold');
  FONTS.displayBold = load('PlusJakartaSans-Bold');
  FONTS.body = load('Inter-Regular');
  FONTS.bodySemi = load('Inter-SemiBold');
  return FONTS;
}

/**
 * The name on the site, mirrored from `src/content/site.ts`.
 *
 * Duplicated on purpose: this file is plain `.mjs` run by Node without a build
 * step, and importing a `.ts` module from it would need a transpiler in CI. The
 * README image test asserts the two agree, so they cannot drift silently.
 */
export const SITE_NAME = 'Nucleaire Geneeskunde Info';

/**
 * What follows the `·` in a `<title>`: the full name.
 *
 * A title has a hard budget — `verify-dist.mjs` fails anything over 75 characters
 * and `tests/routes.test.ts` pins the same limit — so the pages that describe
 * themselves in a full sentence run over with a 26-character suffix. Those titles
 * were shortened at the source (a lesson lost its “— les”, a case its city) rather
 * than by abbreviating the brand: a suffix nobody recognises saves characters a
 * reader cannot use.
 */
export const TITLE_SUFFIX = SITE_NAME;

const PAD = 56; // 1280-wide frame with the site's 64 px wrap, minus a hair

/**
 * Greek letters spelled out.
 *
 * The bundled Inter/Jakarta subsets are Latin-only, so `γ`, `β⁺` and `α` render as
 * nothing — a live page falls back to a system font, a canvas does not. Spelling
 * the emission out is also clearer for the reader the isotope lab is written for.
 */
const EMISSION = {
  γ: 'gammastraling',
  'β⁻': 'bètastraling',
  'β⁺': 'positronemissie',
  'γ/β⁻': 'gamma en bètastraling',
  α: 'alfastraling',
};
const emitLabel = (emission) => EMISSION[emission] ?? emission;

/**
 * Guard against the Latin-subset trap: a missing glyph draws nothing at all, so a
 * typo or a stray arrow in the copy would silently vanish from the picture instead
 * of failing. Everything drawn is checked; an unsupported character throws with the
 * character and its code point, which `tests/readme-images.test.ts` turns into a
 * build failure.
 */
const SUPPORTED = new WeakMap();
function assertGlyphs(font, value) {
  let set = SUPPORTED.get(font);
  if (!set) {
    set = new Set();
    SUPPORTED.set(font, set);
  }
  for (const char of value) {
    if (char === ' ' || char === '\n' || char === '\t') continue;
    if (set.has(char)) continue;
    if (font.has(char)) {
      set.add(char);
      continue;
    }
    throw new Error(
      `font mist teken ${JSON.stringify(char)} (U+${char.codePointAt(0).toString(16).toUpperCase()}) in ${JSON.stringify(value)}`
    );
  }
}

const text = (canvas, value, x, y, options) => {
  const font = options.font ?? fonts().body;
  assertGlyphs(font, value);
  return canvas.fillText(value, x, y, { ...options, font });
};

const width = (canvas, value, options) => {
  const font = options.font ?? fonts().body;
  return canvas.measureText(value, { ...options, font });
};

/** Greedy word wrap; no hyphenation, which the real page rarely needs at 1280. */
function wrap(canvas, value, maxWidth, options) {
  const words = value.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (width(canvas, next, options) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const paragraph = (canvas, value, x, y, options) => {
  const lines = wrap(canvas, value, options.maxWidth, options);
  const step = options.lineHeight ?? options.size * 1.6;
  lines.forEach((line, index) => text(canvas, line, x, y + index * step, options));
  return y + lines.length * step;
};

/** Like `paragraph`, but gives up after `maxLines` with an ellipsis. */
const wrapped = (canvas, value, x, y, options) => {
  const lines = wrap(canvas, value, options.maxWidth, options);
  const limit = options.maxLines ?? lines.length;
  const shown = lines.slice(0, limit);
  if (lines.length > limit) shown[limit - 1] = `${shown[limit - 1].replace(/[,;:]$/, '')}…`;
  const step = options.lineHeight ?? options.size * 1.6;
  shown.forEach((line, index) => text(canvas, line, x, y + index * step, options));
  return y + shown.length * step;
};

/**
 * A synthetic scintigram wash: the dark acquisition plate with a hot spot, as the
 * cards on the site show. Deliberately abstract — it suggests an acquisition without
 * pretending to be one, and every case image on the site is generated the same way.
 */
function scanPlate(canvas, x, y, w, h, { seed = 0, radius = 26 } = {}) {
  const P = PALETTE;
  canvas.fillRoundRect(x, y, w, h, 20, P.ink950);
  canvas.fillRect(x, y + h - 20, w, 20, P.ink950);
  const cx = x + w * (0.42 + 0.1 * Math.sin(seed * 1.7));
  const cy = y + h * (0.5 + 0.12 * Math.cos(seed * 2.3));
  canvas.fillCircle(cx, cy, radius, 'rgba(111,174,247,0.18)');
  canvas.fillCircle(cx + radius * 0.35, cy + radius * 0.5, radius * 0.55, 'rgba(111,174,247,0.26)');
  canvas.fillCircle(cx - radius * 0.8, cy - radius * 0.4, radius * 0.35, 'rgba(111,174,247,0.14)');
}

/**
 * The little "open" arrow at the bottom of a card. Geometry, not a glyph: the Latin
 * subset has no `→`, and a missing glyph draws nothing at all.
 */
function arrow(canvas, x, y, color) {
  canvas.fillRect(x, y, 12, 1.6, color);
  canvas.fillPolygon(
    [
      { x: x + 8, y: y - 3.5 },
      { x: x + 12, y: y + 0.8 },
      { x: x + 8, y: y + 5 },
    ],
    color
  );
}

/** Filled star-free "N+": the mark from scripts/lib/mark.mjs, as two rectangles. */
function drawMark(canvas, x, y, size, P = PALETTE, { tone = 'ink' } = {}) {
  // The design's logo is the letter and the plus, not a tile: a black `N` on the
  // page, a white one on the dark plate. `size` is the cap height of the letter
  // (the 40-unit grid is drawn at that scale, so the letter fills the box).
  const unit = size / 40;
  const ink = tone === 'plate' ? P.plateInk : P.mark;
  // N: two stems and a diagonal, drawn as the union the real logo uses.
  canvas.fillRect(x + 8 * unit, y + 6.4 * unit, 4.8 * unit, 27.2 * unit, ink);
  canvas.fillRect(x + 27.2 * unit, y + 6.4 * unit, 4.8 * unit, 27.2 * unit, ink);
  canvas.fillPolygon(
    [
      { x: x + 12.8 * unit, y: y + 6.4 * unit },
      { x: x + 17.6 * unit, y: y + 6.4 * unit },
      { x: x + 27.2 * unit, y: y + 33.6 * unit },
      { x: x + 22.4 * unit, y: y + 33.6 * unit },
    ],
    ink
  );
  // The plus, in azure, up beside the letter's shoulder: two rectangles, the same
  // arms the SVG wordmark draws (PLUS_BARS in scripts/lib/wordmark.mjs). It sat
  // inside the old tile; without the tile it has to be visible on paper, and at
  // 34 px it was reading as a smudge on the N.
  canvas.fillRect(x + 31.6 * unit, y + 7 * unit, 8.6 * unit, 3 * unit, P.jade500);
  canvas.fillRect(x + 34.4 * unit, y + 4.2 * unit, 3 * unit, 8.6 * unit, P.jade500);
}

function pill(
  canvas,
  label,
  x,
  y,
  { tone = 'ghost', height = 36, padding = 18, P = PALETTE } = {}
) {
  const font = fonts().displayBold;
  const size = 13;
  const w = width(canvas, label, { font, size }) + padding * 2;
  if (tone === 'primary') {
    canvas.fillRoundRect(x, y, w, height, height / 2, P.jade600);
  } else if (tone === 'ghost') {
    canvas.fillRoundRect(x, y, w, height, height / 2, P.paper);
    canvas.fillRoundRect(x + 1.5, y + 1.5, w - 3, height - 3, (height - 3) / 2, P.paper);
    // border: two rings, drawn as the difference of the outer and inner shape
    strokeRing(canvas, x, y, w, height, height / 2, P.ink200, 1.5);
  } else if (tone === 'dark') {
    canvas.fillRoundRect(x, y, w, height, height / 2, P.ink900);
  }
  text(canvas, label, x + padding, y + height / 2 + size * 0.36, {
    font,
    size,
    color: tone === 'primary' || tone === 'dark' ? P.paper : P.ink700,
  });
  return w;
}

/** The shield glyph as a unit polygon; `drawMark`'s neighbours draw it at any size. */
const SHIELD_POINTS = [
  { x: 0, y: -1 },
  { x: 1, y: -0.62 },
  { x: 1, y: 0.12 },
  { x: 0, y: 1 },
  { x: -1, y: 0.12 },
  { x: -1, y: -0.62 },
];

/** An outlined convex polygon: the shape, then the same shape shrunk inward. */
function outline(canvas, points, color, stroke, background) {
  const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  const shrink = (p, by) => ({
    x: cx + (p.x - cx) * (1 - by),
    y: cy + (p.y - cy) * (1 - by),
  });
  const inset = stroke / Math.max(...points.map((p) => Math.hypot(p.x - cx, p.y - cy)));
  canvas.fillPolygon(points, color);
  canvas.fillPolygon(
    points.map((p) => shrink(p, inset)),
    background
  );
}

/**
 * A row of pills that fill a fixed column, split by flex weight.
 *
 * The page does this with CSS flexbox; the frame has no layout engine, so the
 * split is arithmetic. It exists as a function because both rows and every page
 * that shows the hero need the same rule — hand-computed x offsets were how the
 * three-pill row and the 2×2 in the design drifted apart.
 */
function drawPillRow(canvas, actions, x, y, totalWidth, gap, P = PALETTE) {
  const weight = actions.reduce((sum, action) => sum + action.flex, 0);
  let cursor = x;
  actions.forEach((action, index) => {
    const width =
      index === actions.length - 1
        ? x + totalWidth - cursor
        : ((totalWidth - gap * (actions.length - 1)) * action.flex) / weight;
    // The design's `hero-button`: 72 px tall at this frame width (the picture is
    // a desktop view), 17 px extra-bold, a white plate, a 1 px #e2e8f0 hairline
    // and the 3 px shadow that makes it sit on the page. This used to be a 46 px
    // capsule with 13 px type — the image was drawn to an older spec than the
    // page, which is exactly the drift `--check` cannot see.
    canvas.fillRoundRect(cursor, y, width, 72, 36, P.paper);
    canvas.strokeRoundRect(cursor, y, width, 72, 36, P.ink200, 1.5);
    text(canvas, action.label, cursor + width / 2 - widthOf(canvas, action.label) / 2, y + 43, {
      font: fonts().displayBold,
      size: 17,
      color: P.ink900,
    });
    cursor += width + gap;
  });
}

/** Centred text needs the width before it can be placed (17 px, as `btn-hero`). */
function widthOf(canvas, value) {
  return width(canvas, value, { font: fonts().displayBold, size: 17 });
}

/**
 * A 1.5 px border around a rounded rectangle: draw the outer shape, then punch
 * the inner shape back to the surface colour. Only valid on a flat background,
 * which every use here is.
 */
function strokeRing(canvas, x, y, w, h, radius, color, lineWidth, surface = PALETTE.paper) {
  canvas.strokeRoundRect(x, y, w, h, radius, color, lineWidth);
}

function chip(canvas, label, x, y, { tone = 'plain', P = PALETTE } = {}) {
  const font = fonts().displayBold;
  const size = 10;
  const labelUp = label.toUpperCase();
  const w = width(canvas, labelUp, { font, size }) + 20;
  const background = tone === 'jade' ? P.jade50 : P.paper;
  const colour = tone === 'jade' ? P.jade900 : P.ink500;
  canvas.fillRoundRect(x, y, w, 24, 12, background);
  strokeRing(canvas, x, y, w, 24, 12, tone === 'jade' ? P.jade100 : P.ink200, 1, background);
  text(canvas, labelUp, x + 10, y + 16, { font, size, color: colour, letterSpacing: 1.1 });
  return w;
}

/** Header + the one-pixel rule, identical on every page capture. */
function chrome(
  canvas,
  {
    active = null,
    announcement = 'Open source · Nederlandse en Europese bronnen · geen trackers',
    P = PALETTE,
  } = {}
) {
  const f = fonts();
  canvas.fillRect(0, 0, canvas.width, canvas.height, P.paper);
  // Announcement bar. The label comes from the caller (it is the site's own
  // banner text); the fallback is deliberately generic so it cannot go stale.
  canvas.fillRect(0, 0, canvas.width, 34, P.plate);
  text(canvas, announcement, PAD, 22, { font: f.bodySemi, size: 11, color: '#cbd5e1' });
  drawMark(canvas, PAD, 52, 30, P);
  // The name is long ("Nucleaire Geneeskunde Info"), so the nav starts where the
  // wordmark ends rather than at a fixed x — the previous literal put the first
  // link on top of it. Both sizes are measured, not guessed.
  const nameWidth = width(canvas, SITE_NAME, { font: f.display, size: 18 });
  text(canvas, SITE_NAME, PAD + 40, 71, { font: f.display, size: 18, color: P.ink900 });
  text(canvas, 'NUCLEAIRE GENEESKUNDE', PAD + 40, 87, {
    font: f.displayBold,
    size: 8,
    color: P.ink400,
    letterSpacing: 1.3,
  });

  const items = ['Onderzoeken', 'Therapie', 'Voorbereiding', 'Stralingsveiligheid', 'Kennisbank'];
  let x = PAD + 40 + nameWidth + 30;
  for (const item of items) {
    const w = width(canvas, item, { font: f.displayBold, size: 13 });
    text(canvas, item, x, 75, {
      font: f.displayBold,
      size: 13,
      color: item === active ? P.ink900 : P.ink500,
    });
    if (item === active) canvas.fillRoundRect(x, 82, w, 2, 1, P.jade500);
    x += w + 20;
  }

  const searchX = canvas.width - PAD - 254;
  canvas.fillRoundRect(searchX, 56, 120, 34, 17, P.paper);
  strokeRing(canvas, searchX, 56, 120, 34, 17, P.ink200, 1.5);
  text(canvas, 'Zoeken', searchX + 14, 77, { font: f.body, size: 12, color: P.ink500 });
  canvas.fillRoundRect(canvas.width - PAD - 110, 56, 110, 34, 17, P.plate);
  text(canvas, 'Academie', canvas.width - PAD - 94, 77, {
    font: f.displayBold,
    size: 12,
    color: P.plateInk,
  });
  canvas.fillRect(0, 105, canvas.width, 1, P.ink100);
}

/** The dark closing plate, cropped to what fits in the frame. */
function footer(canvas, top, P = PALETTE) {
  const f = fonts();
  canvas.fillRect(0, top, canvas.width, canvas.height - top, P.ink950);
  drawMark(canvas, PAD, top + 42, 30, P, { tone: 'plate' });
  text(canvas, SITE_NAME, PAD + 40, top + 62, {
    font: f.display,
    size: 18,
    color: P.paper,
  });
  paragraph(
    canvas,
    'Een open, vendor-neutraal kennisplatform over nucleaire geneeskunde — voor patiënten, studenten en klinische professionals.',
    PAD,
    top + 106,
    { size: 12, color: '#94a3b8', maxWidth: 340, lineHeight: 20 }
  );
  const groups = [
    [
      'Voor patiënten',
      ['Onderzoeken van A–Z', 'Voorbereiding', 'Behandelingen', 'Stralingsveiligheid'],
    ],
    ['Voor studenten', ['Leeromgeving', 'Casusbibliotheek', 'Isotopenlab', 'Kennisquiz']],
    [
      'Over het platform',
      ['Over dit platform', 'Redactionele updates', 'Contact & feedback', 'Privacy'],
    ],
  ];
  let x = 470;
  for (const [title, links] of groups) {
    text(canvas, title.toUpperCase(), x, top + 52, {
      font: f.displayBold,
      size: 9,
      color: '#64748b',
      letterSpacing: 1.4,
    });
    links.forEach((link, index) => {
      text(canvas, link, x, top + 80 + index * 24, { font: f.body, size: 12, color: '#cbd5e1' });
    });
    x += 250;
  }
}

/* ------------------------------------------------------------------ pages */

/**
 * @param page  the page key from `screenshots.mjs`
 * @param data  content slices the caller already imported (see scripts/render-readme.mjs)
 */
/**
 * Every capture is drawn at 2 device pixels per CSS pixel.
 *
 * The README shows these at roughly 880 px wide, so a 1280 px file is downscaled
 * anyway; drawing at 2560 means the downscale starts from sharp edges instead of
 * from already-blurred ones. This is the same reason the old Playwright script
 * used `deviceScaleFactor: 2`.
 */
const SCALE = 2;

/** Wraps a canvas so the layout can keep talking in CSS pixels. */
function scaled(canvas) {
  const s = SCALE;
  return {
    width: canvas.width / s,
    height: canvas.height / s,
    pixels: canvas.pixels,
    fillRect: (x, y, w, h, color) => canvas.fillRect(x * s, y * s, w * s, h * s, color),
    fillRoundRect: (x, y, w, h, r, color) =>
      canvas.fillRoundRect(x * s, y * s, w * s, h * s, r * s, color),
    strokeRoundRect: (x, y, w, h, r, color, lineWidth) =>
      canvas.strokeRoundRect(x * s, y * s, w * s, h * s, r * s, color, (lineWidth ?? 1) * s),
    fillCircle: (cx, cy, r, color) => canvas.fillCircle(cx * s, cy * s, r * s, color),
    fillPolygon: (points, color) =>
      canvas.fillPolygon(
        points.map((point) => ({ x: point.x * s, y: point.y * s })),
        color
      ),
    fillRings: (rings, color) =>
      canvas.fillRings(
        rings.map((ring) => ring.map((point) => ({ x: point.x * s, y: point.y * s }))),
        color
      ),
    // The return value is the cursor, in device pixels — CSS pixels to the caller,
    // or the next element is placed twice as far along as it should be.
    fillText: (text, x, y, options) =>
      canvas.fillText(text, x * s, y * s, {
        ...options,
        size: options.size * s,
        letterSpacing: (options.letterSpacing ?? 0) * s,
      }) / s,
    // The font size has to be scaled here too: measuring at 10 CSS px on a 2×
    // canvas returns half the width the text will actually occupy, which is how
    // the facet pills came out narrower than their labels.
    measureText: (text, options) =>
      canvas.measureText(text, {
        ...options,
        size: options.size * s,
        letterSpacing: (options.letterSpacing ?? 0) * s,
      }) / s,
  };
}

export function renderPage(page, data, options = {}) {
  const theme = options.theme === 'dark' ? 'dark' : 'light';
  const f = fonts();
  const W = 1280;
  // The home page frame shows the hero and, at its foot, the numbers strip that
  // closes the real page, so it is a little taller than the inner pages' 800 px.
  // `home` grew 80 px when the four hero pills went from 46 px to the design's
  // 72: at 860 the trust line under the search field collided with the strip.
  const H = page === 'mobile-home' ? 900 : page === 'home' ? 940 : 800;
  const bitmap = createCanvas(W * SCALE, H * SCALE, palette(theme).paper);
  const canvas = scaled(bitmap);
  const draw = PAGES[page];
  if (!draw) throw new Error(`geen renderer voor ${page}`);
  const P = palette(theme);
  // Page ground first (a wash, a phone frame), then the chrome on top of it:
  // drawing a hero wash after the header would paint over the logo.
  draw.background?.(canvas, data, f, P);
  chrome(canvas, {
    active: draw.active ?? null,
    announcement: data.announcement,
    P,
  });
  draw.render(canvas, data, f, P);
  return { width: bitmap.width, height: bitmap.height, pixels: bitmap.pixels };
}

const PAGES = {
  home: {
    background(canvas, data, f, P) {
      // The hero's two ambient circles. On a dark ground a near-white wash would
      // be a lamp, so the dark column of the palette supplies a blue that sits
      // just above the paper.
      canvas.fillCircle(180, 300, 300, P.glowA ?? '#f4f8ff');
      canvas.fillCircle(1180, 150, 220, P.glowB ?? '#fafcff');
    },
    render(canvas, data, f, P) {
      text(canvas, 'NIEUW', PAD, 164, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, data.heroLink, PAD + 66, 164, {
        font: f.bodySemi,
        size: 12,
        color: P.ink600,
      });

      text(canvas, 'Nucleaire', PAD, 250, {
        font: f.display,
        size: 84,
        color: P.ink900,
        letterSpacing: -3.6,
      });
      text(canvas, 'Geneeskunde', PAD, 326, {
        font: f.display,
        size: 84,
        color: P.ink900,
        letterSpacing: -3.6,
      });
      const lastW = text(canvas, 'Informatie', PAD, 402, {
        font: f.display,
        size: 84,
        color: P.ink900,
        letterSpacing: -3.6,
      });
      canvas.fillCircle(lastW + 20, 382, 8, P.jade500);

      const ledeEnd = paragraph(
        canvas,
        'Het platform voor nucleaire diagnostiek en theranostics. Heldere voorlichting voor patiënten, verdiepende educatie voor studenten en professionals — open source, zonder account.',
        PAD,
        452,
        { font: f.body, size: 19, color: P.ink600, maxWidth: 760, lineHeight: 27 }
      );

      // Two rows of asymmetric pills, as the page draws them: wide/narrow, then
      // narrow/wide. All four are the white pill with a hairline; the hierarchy is
      // the width, exactly as in the design — a filled primary here would be a
      // second accent next to the azure dot in the headline.
      const rowY = ledeEnd + 20;
      const row2Y = rowY + 72 + 16;
      const column = 520;
      const gap = 16;
      drawPillRow(
        canvas,
        [
          { label: 'Bekijk onderzoeken', flex: 1.6 },
          { label: 'Zoek locatie', flex: 1 },
        ],
        PAD,
        rowY,
        column,
        gap,
        P
      );
      drawPillRow(
        canvas,
        [
          { label: 'Theranostics', flex: 1 },
          { label: 'Voor studenten', flex: 1.6 },
        ],
        PAD,
        row2Y,
        column,
        gap,
        P
      );

      // The search field the real hero has under the buttons, now a full-round
      // field with the azure submit disc on the right, as on the page.
      const searchY = row2Y + 72 + 22;
      const searchW = 500;
      const searchH = 52;
      canvas.fillRoundRect(PAD, searchY, searchW, searchH, searchH / 2, P.paper);
      strokeRing(canvas, PAD, searchY, searchW, searchH, searchH / 2, P.ink200, 1.5);
      // Magnifier: two rings and a diagonal handle, at the size the icon has on the
      // page. (An empty ring read as a missing glyph.)
      strokeRing(canvas, PAD + 22, searchY + 17, 14, 14, 7, P.ink400, 1.6, P.paper);
      canvas.fillPolygon(
        [
          { x: PAD + 34, y: searchY + 28 },
          { x: PAD + 41, y: searchY + 24 },
          { x: PAD + 43, y: searchY + 27 },
          { x: PAD + 36, y: searchY + 31 },
        ],
        P.ink400
      );
      text(canvas, 'Waar zoekt u naar? Bijv. botscan of nuchter', PAD + 52, searchY + 31, {
        font: f.body,
        size: 14,
        color: P.ink400,
      });
      const disc = 40;
      canvas.fillCircle(PAD + searchW - 6 - disc / 2, searchY + searchH / 2, disc / 2, P.jade600);
      arrow(canvas, PAD + searchW - 6 - disc / 2 - 6, searchY + searchH / 2 + 0.5, P.paper);

      // Trust line: the three claims the hero makes under the search box, all of
      // them checkable in this repository. It sits *above* the hairline of the
      // numbers strip below; at 82 px under the field it collided with it, and the
      // row read as the labels of the four figures instead of as three claims.
      const trustY = searchY + 66;
      let tx = PAD;
      for (const claim of ['Medisch gecontroleerd', 'Geen patiëntgegevens', 'MIT-licentie']) {
        canvas.fillCircle(tx + 3, trustY - 4, 3, P.jade600);
        tx = text(canvas, claim, tx + 12, trustY, {
          font: f.body,
          size: 10.5,
          color: P.ink500,
        });
        tx += 22;
      }

      // Right-hand plate: the brand promise, with the live counts.
      const bx = 860;
      canvas.fillRoundRect(bx, 210, 364, 330, 26, P.wash);
      strokeRing(canvas, bx, 210, 364, 330, 26, P.ink100, 1.5, P.wash);
      text(canvas, 'WAAR DIT PLATFORM VOOR STAAT', bx + 28, 250, {
        font: f.displayBold,
        size: 9,
        color: P.jade700,
        letterSpacing: 1.4,
      });
      const statementEnd = paragraph(canvas, 'Complexe wetenschap, in gewone taal.', bx + 28, 288, {
        font: f.display,
        size: 27,
        color: P.ink950,
        maxWidth: 300,
        lineHeight: 30,
      });
      paragraph(
        canvas,
        'Eén alinea die u geruststelt vóór uw afspraak, één pagina met het protocol, en één verdieping met de fysica erachter.',
        bx + 28,
        statementEnd + 12,
        { font: f.body, size: 12, color: P.ink600, maxWidth: 300, lineHeight: 19 }
      );
      const stats = [
        [String(data.counts.procedures), 'onderzoeken'],
        [String(data.counts.therapies), 'therapieën'],
        [String(data.counts.hospitals), 'afdelingen'],
      ];
      stats.forEach(([value, label], index) => {
        const sx = bx + 28 + index * 106;
        text(canvas, value, sx, 486, {
          font: f.display,
          size: 26,
          color: P.ink950,
          letterSpacing: -1,
        });
        text(canvas, label, sx, 504, { font: f.body, size: 10, color: P.ink500 });
      });

      // The numbers strip: a hairline and four figures. On the real page it closes
      // the home page, just before the call to action; the illustration ends its
      // frame with it, so the top and the foot of the page are both visible.
      // The claim chips that used to sit here repeated the counts in the
      // right-hand plate and the claims under the search box.
      // Anchored to the frame's bottom, not to a literal: the hero above it can
      // grow (it just did) without the bar landing on the search field.
      const barY = 846;
      canvas.fillRect(0, barY, canvas.width, 1, P.ink100);
      (data.trust ?? []).forEach(([value, label, detail], index) => {
        const sx = PAD + index * 308;
        text(canvas, value, sx, barY + 40, {
          font: f.display,
          size: 24,
          color: P.ink950,
          letterSpacing: -0.9,
        });
        text(canvas, label, sx, barY + 60, { font: f.bodySemi, size: 10.5, color: P.ink700 });
        text(canvas, detail, sx, barY + 76, { font: f.body, size: 9.5, color: P.ink400 });
      });
    },
  },

  procedures: {
    active: 'Onderzoeken',
    render(canvas, data, f, P) {
      text(canvas, 'PATIËNTINFORMATIE', PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      const titleW = text(canvas, 'Onderzoeken', PAD, 232, {
        font: f.display,
        size: 54,
        color: P.ink950,
        letterSpacing: -2.4,
      });
      text(canvas, 'van A–Z', PAD + titleW + 14, 232, {
        font: f.display,
        size: 54,
        color: P.ink300,
        letterSpacing: -2.4,
      });
      paragraph(
        canvas,
        'Elk onderzoek uitgelegd in gewone taal: waarom het gebeurt, welke tracer gebruikt wordt, hoe lang het duurt en wat u zelf kunt voorbereiden.',
        PAD,
        268,
        { font: f.body, size: 14, color: P.ink600, maxWidth: 720, lineHeight: 22 }
      );
      let mx = PAD;
      mx += chip(canvas, `${data.counts.procedures} onderzoeken`, mx, 306, { tone: 'jade', P }) + 8;
      mx += chip(canvas, `${data.systems} orgaanstelsels`, mx, 306, { P }) + 8;
      chip(canvas, 'indicatieve doses', mx, 306, { P });

      // Search + sort
      canvas.fillRoundRect(PAD, 372, 360, 40, 12, P.paper);
      strokeRing(canvas, PAD, 372, 360, 40, 12, P.ink200, 1.5);
      text(canvas, 'Zoek op naam, tracer of indicatie…', PAD + 16, 397, {
        font: f.body,
        size: 12,
        color: P.ink400,
      });
      text(canvas, 'Sorteer', canvas.width - PAD - 250, 397, {
        font: f.body,
        size: 11,
        color: P.ink400,
      });
      canvas.fillRoundRect(canvas.width - PAD - 200, 376, 200, 32, 16, P.paper);
      strokeRing(canvas, canvas.width - PAD - 200, 376, 200, 32, 16, P.ink200, 1.5);
      text(canvas, 'Alfabetisch', canvas.width - PAD - 184, 397, {
        font: f.body,
        size: 12,
        color: P.ink700,
      });

      // Two filter axes: aanleiding, then orgaan.
      text(canvas, 'AANLEIDING', PAD, 452, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      const categories = data.facets.categories;
      let cx = PAD + 120;
      // A row that would run past the wrap collapses into "+n", like the page's
      // own scrollable tab strip does on a narrow screen.
      for (const [index, facet, all] of categories.map((facet, index, all) => [
        index,
        facet,
        all,
      ])) {
        const label = facet.label;
        const active = index === 0;
        const w = width(canvas, label, { font: f.displayBold, size: 10 }) + 22;
        if (cx + w > canvas.width - PAD - 60) {
          const rest = all.length - index;
          text(canvas, `+${rest}`, cx + 6, 451, { font: f.displayBold, size: 10, color: P.ink400 });
          break;
        }
        canvas.fillRoundRect(cx, 433, w, 28, 14, active ? P.ink900 : P.paper);
        if (!active) strokeRing(canvas, cx, 433, w, 28, 14, P.ink200, 1.2);
        text(canvas, label, cx + 11, 451, {
          font: f.displayBold,
          size: 10,
          color: active ? P.paper : P.ink500,
        });
        cx += w + 6;
      }
      text(canvas, 'ORGAAN', PAD, 500, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      const systems = data.facets.systems;
      let sx = PAD + 120;
      for (const [index, facet, all] of systems.map((facet, index, all) => [index, facet, all])) {
        const label = facet.label;
        const active = index === 0;
        const w = width(canvas, label, { font: f.displayBold, size: 10 }) + 22;
        if (sx + w > canvas.width - PAD - 60) {
          const rest = all.length - index;
          text(canvas, `+${rest}`, sx + 6, 499, { font: f.displayBold, size: 10, color: P.ink400 });
          break;
        }
        canvas.fillRoundRect(sx, 481, w, 28, 14, active ? P.ink900 : P.paper);
        if (!active) strokeRing(canvas, sx, 481, w, 28, 14, P.ink200, 1.2);
        text(canvas, label, sx + 11, 499, {
          font: f.displayBold,
          size: 10,
          color: active ? P.paper : P.ink500,
        });
        sx += w + 6;
      }
      text(canvas, `${data.counts.procedures} RESULTATEN · ALLE STELSELS`, PAD, 546, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });

      // Three cards from the real catalogue, with the real system label. Each card
      // is a plate plus a body; the plate is the acquisition, the body is the copy.
      const cards = data.featured;
      const cardW = (canvas.width - PAD * 2 - 32) / 3;
      cards.forEach((procedure, index) => {
        const x = PAD + index * (cardW + 16);
        const y = 566;
        canvas.fillRoundRect(x, y, cardW, 214, 20, P.paper);
        strokeRing(canvas, x, y, cardW, 214, 20, P.ink100, 1.5);
        canvas.fillRoundRect(x, y, cardW, 78, 20, P.ink950);
        canvas.fillRect(x, y + 58, cardW, 20, P.ink950);
        scanPlate(canvas, x, y, cardW, 78, { seed: index, radius: 24 });
        text(canvas, procedure.modality.toUpperCase(), x + 16, y + 66, {
          font: f.displayBold,
          size: 9,
          color: 'rgba(255,255,255,0.85)',
          letterSpacing: 1.2,
        });
        const dose = `${String(procedure.dose).replace('.', ',')} mSv`;
        text(
          canvas,
          dose,
          x + cardW - 16 - width(canvas, dose, { font: f.body, size: 10 }),
          y + 66,
          {
            font: f.body,
            size: 10,
            color: 'rgba(255,255,255,0.75)',
          }
        );
        text(canvas, procedure.system.toUpperCase(), x + 16, y + 100, {
          font: f.displayBold,
          size: 8.5,
          color: P.ink400,
          letterSpacing: 1.2,
        });
        text(canvas, procedure.title, x + 16, y + 122, {
          font: f.display,
          size: 17,
          color: P.ink950,
          letterSpacing: -0.4,
        });
        paragraph(canvas, procedure.subtitle, x + 16, y + 140, {
          font: f.body,
          size: 10.5,
          color: P.ink400,
          maxWidth: cardW - 32,
          lineHeight: 15,
        });
        canvas.fillRect(x + 16, y + 166, cardW - 32, 1, P.ink100);
        text(canvas, procedure.duration, x + 16, y + 186, {
          font: f.body,
          size: 10.5,
          color: P.ink500,
        });
        arrow(canvas, x + cardW - 30, y + 182, P.ink300);
      });
    },
  },

  procedure: {
    active: 'Onderzoeken',
    render(canvas, data, f, P) {
      const procedure = data.procedure;
      text(canvas, `ONDERZOEK · ${procedure.category.toUpperCase()}`, PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, procedure.title, PAD, 224, {
        font: f.display,
        size: 44,
        color: P.ink950,
        letterSpacing: -1.8,
      });
      paragraph(canvas, procedure.purpose, PAD, 258, {
        font: f.body,
        size: 14,
        color: P.ink600,
        maxWidth: 760,
        lineHeight: 22,
      });
      let mx = PAD;
      mx += chip(canvas, procedure.modality, mx, 306, { tone: 'jade', P }) + 8;
      // Module short name only: the full tracer line ("18F-PSMA-1007 / 68Ga-PSMA-11")
      // is 47 characters and ran under the next chip. The fact strip below states
      // the tracer in full, which is where a reader looks for it anyway.
      const tracerChip = procedure.tracer.split(' / ')[0];
      mx += chip(canvas, tracerChip, mx, 306, { P }) + 8;
      chip(canvas, procedure.duration, mx, 306, { P });

      // Fact strip: four cells, one number each.
      const facts = [
        ['TRACER', procedure.tracer.split(' ')[0]],
        ['ACTIVITEIT', procedure.activity],
        ['WACHTTIJD', procedure.uptake],
        ['DOSIS', `${String(procedure.dose).replace('.', ',')} mSv`],
      ];
      const cellW = 760 / facts.length;
      canvas.fillRoundRect(PAD, 366, 760, 92, 18, P.ink100);
      canvas.fillRoundRect(PAD + 1, 367, 758, 90, 17, P.wash);
      facts.forEach(([label, value], index) => {
        const x = PAD + 18 + index * cellW;
        canvas.fillRect(x - 10, 378, 1, 68, P.ink100);
        text(canvas, label, x, 392, {
          font: f.displayBold,
          size: 8.5,
          color: P.ink400,
          letterSpacing: 1.2,
        });
        // Activity ("150–300 MBq (18F) / 100–200 MBq (68Ga)") does not fit one
        // 190 px cell. Wrap instead of overlapping the next cell.
        wrapped(canvas, value, x, 424, {
          font: f.bodySemi,
          size: 13,
          color: P.ink900,
          maxWidth: cellW - 26,
          lineHeight: 17,
          maxLines: 2,
        });
      });

      text(canvas, 'Wanneer wordt dit onderzoek gedaan?', PAD, 512, {
        font: f.display,
        size: 20,
        color: P.ink950,
        letterSpacing: -0.4,
      });
      procedure.indications.slice(0, 4).forEach((indication, index) => {
        const x = PAD + (index % 2) * 384;
        const y = 532 + Math.floor(index / 2) * 46;
        canvas.fillRoundRect(x, y, 368, 38, 12, P.paper);
        strokeRing(canvas, x, y, 368, 38, 12, P.ink100, 1.5);
        canvas.fillCircle(x + 20, y + 19, 5, P.jade600);
        text(
          canvas,
          indication.length > 56 ? `${indication.slice(0, 54)}…` : indication,
          x + 34,
          y + 23,
          {
            font: f.body,
            size: 10.5,
            color: P.ink600,
          }
        );
      });

      // The one-pager: the page is printable, and that is a feature the design
      // does not have. Shown here as the quiet strip the real page has.
      canvas.fillRoundRect(PAD, 700, 760, 56, 16, P.sand50);
      text(canvas, 'AFDRUKKEN ALS ÉÉN PAGINA', PAD + 20, 722, {
        font: f.displayBold,
        size: 8.5,
        color: P.ember700,
        letterSpacing: 1.2,
      });
      text(
        canvas,
        'Bij de intake, aan de wand of in de map — zonder de rest van de site.',
        PAD + 20,
        742,
        {
          font: f.body,
          size: 11,
          color: P.ink600,
        }
      );

      // Right rail: the visit, in the site's own words. Laid out top-down from the
      // measured height of the note, so the card grows with its content instead of
      // reserving a fixed box and leaving a hole in the middle of it.
      const rx = 880;
      const steps = [
        'Aankomst en intake',
        'Toediening van de tracer',
        'Wachten tot het beeld bruikbaar is',
        'Het onderzoek zelf',
        'Afronden en naar huis',
      ];
      const label = 400;
      const title = 434;
      const noteY = 458;
      const noteEnd = paragraph(canvas, data.visitNote, rx + 24, noteY, {
        font: f.body,
        size: 11,
        color: P.ink500,
        maxWidth: 292,
        lineHeight: 17,
      });
      const stepsTop = Math.max(noteEnd + 28, 512);
      const cardH = stepsTop - 366 + steps.length * 26 + 18;
      // Painted after measuring (the rail sits on paper, so this is a clean fill).
      canvas.fillRoundRect(rx, 366, 344, cardH, 22, P.paper);
      strokeRing(canvas, rx, 366, 344, cardH, 22, P.ink100, 1.5);
      text(canvas, 'HOE UW DAG VERLOOPT', rx + 24, label, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      text(canvas, data.visitLabel, rx + 24, title, {
        font: f.display,
        size: 26,
        color: P.ink950,
        letterSpacing: -0.8,
      });
      paragraph(canvas, data.visitNote, rx + 24, noteY, {
        font: f.body,
        size: 11,
        color: P.ink500,
        maxWidth: 292,
        lineHeight: 17,
      });
      steps.forEach((step, index) => {
        const y = stepsTop + index * 26;
        canvas.fillCircle(rx + 28, y - 4, 3, P.jade500);
        if (index < steps.length - 1) canvas.fillRect(rx + 27.5, y, 1, 26, P.ink200);
        text(canvas, step, rx + 42, y, { font: f.body, size: 10.5, color: P.ink600 });
      });
    },
  },

  cases: {
    active: 'Academie',
    render(canvas, data, f, P) {
      text(canvas, 'ACADEMIE · CASUSBIBLIOTHEEK', PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, 'Casussen', PAD, 226, {
        font: f.display,
        size: 48,
        color: P.ink950,
        letterSpacing: -2,
      });
      paragraph(
        canvas,
        'Synthetische casussen met echte beeldlogica: eerst zelf kijken, dan de differentiaal, dan de uitslag. Geen patiëntgegevens.',
        PAD,
        262,
        { font: f.body, size: 14, color: P.ink600, maxWidth: 720, lineHeight: 22 }
      );
      let mx = PAD;
      // Counts per modality, computed from the cases themselves — a static
      // "PET/CT · SPECT/CT · Planair" strip says nothing a reader can use.
      mx += chip(canvas, `${data.cases.length} casussen`, mx, 312, { tone: 'jade', P }) + 8;
      for (const [modality, count] of data.caseFacets) {
        mx += chip(canvas, `${modality} ${count}`, mx, 312, { P }) + 8;
      }

      // The card is what the case library actually shows: a synthetic acquisition on
      // top, then the reader's commitment (difficulty), the question and the tracer.
      // Without the plate these were nine lines of text in a box.
      const cardW = (canvas.width - PAD * 2 - 32) / 3;
      const cardH = 206;
      data.cases.slice(0, 6).forEach((studyCase, index) => {
        const x = PAD + (index % 3) * (cardW + 16);
        const y = 360 + Math.floor(index / 3) * (cardH + 10);
        canvas.fillRoundRect(x, y, cardW, cardH, 20, P.paper);
        strokeRing(canvas, x, y, cardW, cardH, 20, P.ink100, 1.5);

        // Plate: the synthetic acquisition, with the modality and tracer as chrome.
        canvas.fillRoundRect(x, y, cardW, 62, 20, P.ink950);
        canvas.fillRect(x, y + 44, cardW, 18, P.ink950);
        scanPlate(canvas, x, y, cardW, 62, { seed: index + 3, radius: 20 });
        text(canvas, studyCase.modality.toUpperCase(), x + 16, y + 26, {
          font: f.displayBold,
          size: 8.5,
          color: 'rgba(255,255,255,0.85)',
          letterSpacing: 1.2,
        });
        const tracerShort = studyCase.tracer.split(' ')[0];
        text(
          canvas,
          tracerShort,
          x + cardW - 16 - width(canvas, tracerShort, { font: f.body, size: 9 }),
          y + 26,
          { font: f.body, size: 9, color: 'rgba(255,255,255,0.7)' }
        );

        // Body, laid out from what it measured: a two-line title must not push the
        // indication into the footer.
        const titleLines = wrap(canvas, studyCase.title, cardW - 32, {
          font: f.display,
          size: 15,
        }).slice(0, 2);
        titleLines.forEach((line, lineIndex) => {
          text(canvas, line, x + 16, y + 92 + lineIndex * 20, {
            font: f.display,
            size: 15,
            color: P.ink950,
            letterSpacing: -0.3,
          });
        });
        // 22 px under the last title baseline: the descenders of a two-line title
        // and the meta line were touching at 10.
        let bodyY = y + 92 + (titleLines.length - 1) * 20 + 22;
        text(canvas, `${studyCase.age} jaar · ${studyCase.sex}`, x + 16, bodyY, {
          font: f.body,
          size: 10,
          color: P.ink400,
        });
        bodyY += 18;
        const indicationEnd = wrapped(canvas, studyCase.indication, x + 16, bodyY, {
          font: f.body,
          size: 10.5,
          color: P.ink500,
          maxWidth: cardW - 32,
          lineHeight: 15,
          maxLines: 2,
        });
        const dividerY = Math.max(indicationEnd + 4, y + cardH - 48);
        canvas.fillRect(x + 16, dividerY, cardW - 32, 1, P.ink100);
        text(canvas, studyCase.difficulty, x + 16, dividerY + 20, {
          font: f.body,
          size: 10.5,
          color: P.ink500,
        });
        arrow(canvas, x + cardW - 30, dividerY + 16, P.ink300);
      });
    },
  },

  quiz: {
    active: 'Academie',
    render(canvas, data, f, P) {
      text(canvas, 'ACADEMIE · KENNISQUIZ', PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, 'Kennisquiz', PAD, 226, {
        font: f.display,
        size: 48,
        color: P.ink950,
        letterSpacing: -2,
      });
      paragraph(
        canvas,
        `${data.quizCount} vragen over fysica, interpretatie, veiligheid en therapie. Directe uitleg bij elk antwoord — zo leert u van een fout.`,
        PAD,
        262,
        { font: f.body, size: 14, color: P.ink600, maxWidth: 640, lineHeight: 22 }
      );

      const question = data.question;
      canvas.fillRoundRect(PAD, 330, 760, 400, 24, P.paper);
      strokeRing(canvas, PAD, 330, 760, 400, 24, P.ink100, 1.5);
      text(
        canvas,
        `VRAAG ${question.number ?? 1} VAN ${data.quizCount} · ${question.topic.toUpperCase()}`,
        PAD + 32,
        372,
        {
          font: f.displayBold,
          size: 9,
          color: P.ink400,
          letterSpacing: 1.4,
        }
      );
      canvas.fillRoundRect(PAD + 32, 388, 300, 4, 2, P.ink100);
      canvas.fillRoundRect(PAD + 32, 388, 96, 4, 2, P.jade500);
      paragraph(canvas, question.question, PAD + 32, 434, {
        font: f.display,
        size: 24,
        color: P.ink950,
        maxWidth: 690,
        lineHeight: 32,
      });
      question.options.forEach((option, index) => {
        const y = 500 + index * 54;
        const chosen = index === question.answer;
        canvas.fillRoundRect(PAD + 32, y, 696, 44, 14, chosen ? P.jade50 : P.paper);
        strokeRing(
          canvas,
          PAD + 32,
          y,
          696,
          44,
          14,
          chosen ? P.jade300 : P.ink200,
          1.5,
          chosen ? P.jade50 : P.paper
        );
        text(canvas, String.fromCharCode(65 + index), PAD + 56, y + 27, {
          font: f.displayBold,
          size: 12,
          color: chosen ? P.jade700 : P.ink400,
        });
        text(canvas, option, PAD + 82, y + 27, { font: f.body, size: 13, color: P.ink700 });
      });

      canvas.fillRoundRect(880, 330, 344, 190, 22, P.jade50);
      text(canvas, 'UITLEG BIJ HET ANTWOORD', 904, 366, {
        font: f.displayBold,
        size: 9,
        color: P.jade900,
        letterSpacing: 1.4,
      });
      paragraph(canvas, question.explanation, 904, 394, {
        font: f.body,
        size: 11.5,
        color: P.jade900,
        maxWidth: 296,
        lineHeight: 18,
      });
    },
  },

  'isotope-lab': {
    active: 'Academie',
    render(canvas, data, f, P) {
      text(canvas, 'ACADEMIE · ISOTOPENLAB', PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, 'Isotopenlab', PAD, 226, {
        font: f.display,
        size: 48,
        color: P.ink950,
        letterSpacing: -2,
      });
      paragraph(
        canvas,
        'Kies een nuclide en zie wat er met de activiteit gebeurt: halvering, restactiviteit en de stralingssoort. Rekenen met dezelfde halfwaardetijden als de naslag.',
        PAD,
        262,
        { font: f.body, size: 14, color: P.ink600, maxWidth: 660, lineHeight: 22 }
      );

      // Chart
      const cx = PAD;
      const cy = 350;
      const cw = 720;
      const ch = 300;
      canvas.fillRoundRect(cx, cy, cw, ch, 20, P.paper);
      strokeRing(canvas, cx, cy, cw, ch, 20, P.ink100, 1.5);
      // grid + axis labels
      for (let i = 0; i <= 4; i++) {
        const y = cy + 40 + (i * (ch - 80)) / 4;
        canvas.fillRect(cx + 40, y, cw - 80, 1, P.ink100);
        text(canvas, `${100 - i * 25}%`, cx + 12, y + 4, {
          font: f.body,
          size: 9,
          color: P.ink400,
        });
      }
      const isotope = data.isotope;
      const points = [];
      for (let i = 0; i <= 120; i++) {
        const t = (i / 120) * isotope.hours;
        const fraction = Math.pow(0.5, t / isotope.halfLifeHours);
        points.push({
          x: cx + 40 + (i / 120) * (cw - 80),
          y: cy + 40 + (1 - fraction) * (ch - 80),
        });
      }
      for (let i = 0; i < points.length - 1; i++) {
        canvas.fillPolygon(
          [
            points[i],
            { x: points[i + 1].x + 1, y: points[i + 1].y },
            { x: points[i + 1].x + 1, y: points[i + 1].y + 2.4 },
            { x: points[i].x, y: points[i].y + 2.4 },
          ],
          P.jade600
        );
      }
      text(canvas, `0 uur`, cx + 40, cy + ch - 20, { font: f.body, size: 9, color: P.ink400 });
      text(canvas, `${isotope.hours} uur`, cx + cw - 80, cy + ch - 20, {
        font: f.body,
        size: 9,
        color: P.ink400,
      });

      // Result panel, sized from its own rows: the last row is drawn at 570 and
      // its value at 590, so the card ends at 614 with the same 24 px padding it
      // starts with. (The old fixed 300 px left a fifth of it empty.)
      canvas.fillRoundRect(880, 350, 344, 266, 22, P.ink950);
      text(canvas, isotope.name.toUpperCase(), 908, 388, {
        font: f.displayBold,
        size: 10,
        color: P.jade300,
        letterSpacing: 1.4,
      });
      text(canvas, isotope.symbol, 908, 442, {
        font: f.display,
        size: 44,
        color: P.paper,
        letterSpacing: -1,
      });
      const rows = [
        ['Halfwaardetijd', isotope.halfLifeLabel],
        ['Restactiviteit na 24 uur', isotope.after24],
        ['Stralingssoort', `${emitLabel(isotope.emission)}, ${isotope.energy}`],
      ];
      rows.forEach(([label, value], index) => {
        const y = 486 + index * 42;
        canvas.fillRect(908, y - 14, 288, 1, 'rgba(255,255,255,0.12)');
        text(canvas, label, 908, y, { font: f.body, size: 10.5, color: 'rgba(255,255,255,0.55)' });
        text(canvas, value, 908, y + 20, { font: f.bodySemi, size: 13, color: P.paper });
      });
    },
  },

  safety: {
    active: 'Stralingsveiligheid',
    render(canvas, data, f, P) {
      text(canvas, 'PATIËNTINFORMATIE · STRALINGSVEILIGHEID', PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, 'Leefregels na de behandeling', PAD, 224, {
        font: f.display,
        size: 42,
        color: P.ink950,
        letterSpacing: -1.6,
      });
      paragraph(
        canvas,
        'Kies uw behandeling en de datum van toediening. De kalender laat zien tot welke dag de extra maatregelen gelden — en wat er strenger wordt met kinderen of een zwangere huisgenoot.',
        PAD,
        260,
        { font: f.body, size: 14, color: P.ink600, maxWidth: 760, lineHeight: 22 }
      );

      canvas.fillRoundRect(PAD, 330, 400, 400, 24, P.paper);
      strokeRing(canvas, PAD, 330, 400, 400, 24, P.ink100, 1.5);
      text(canvas, 'BEHANDELING', PAD + 28, 372, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      text(canvas, data.safety.therapy, PAD + 28, 404, {
        font: f.display,
        size: 19,
        color: P.ink950,
      });
      text(canvas, 'DATUM TOEDIENING', PAD + 28, 452, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      canvas.fillRoundRect(PAD + 28, 468, 344, 42, 12, P.wash);
      strokeRing(canvas, PAD + 28, 468, 344, 42, 12, P.ink200, 1.5, P.wash);
      text(canvas, data.safety.date, PAD + 44, 495, { font: f.body, size: 13, color: P.ink900 });
      text(canvas, 'HUISGENOTEN', PAD + 28, 546, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      ['Volwassenen', 'Kinderen', 'Zwanger'].forEach((label, index) => {
        const active = index === 1;
        const x = PAD + 28 + index * 116;
        canvas.fillRoundRect(x, 562, 108, 34, 17, active ? P.ink900 : P.paper);
        if (!active) strokeRing(canvas, x, 562, 108, 34, 17, P.ink200, 1.2);
        text(canvas, label, x + 16, 584, {
          font: f.displayBold,
          size: 11,
          color: active ? P.paper : P.ink500,
        });
      });
      // The advice box is as tall as its own text. The summary fits one line at
      // 12 px, but "Tot 20 december: extra afstand tot kinderen en zwangeren."
      // measured wider than the 344 px box and ran out over the card edge — wrapping
      // it is what a card that grows with its content looks like.
      const boxX = PAD + 28;
      const boxW = 344;
      const summaryLines = wrap(canvas, data.safety.summary, boxW - 32, {
        font: f.bodySemi,
        size: 12,
      });
      const noteLines = wrap(canvas, data.safety.note, boxW - 32, { font: f.body, size: 10.5 });
      const boxH = 28 + summaryLines.length * 17 + 6 + noteLines.length * 15;
      canvas.fillRoundRect(boxX, 626, boxW, boxH, 14, P.jade50);
      summaryLines.forEach((line, index) =>
        text(canvas, line, boxX + 16, 654 + index * 17, {
          font: f.bodySemi,
          size: 12,
          color: P.jade900,
        })
      );
      noteLines.forEach((line, index) =>
        text(canvas, line, boxX + 16, 654 + summaryLines.length * 17 + 6 + index * 15, {
          font: f.body,
          size: 10.5,
          color: P.jade900,
        })
      );

      // Calendar
      canvas.fillRoundRect(500, 330, 724, 400, 24, P.paper);
      strokeRing(canvas, 500, 330, 724, 400, 24, P.ink100, 1.5);
      text(canvas, data.safety.month, 528, 372, { font: f.display, size: 17, color: P.ink950 });
      const days = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
      days.forEach((day, index) => {
        text(canvas, day, 528 + index * 94, 404, { font: f.body, size: 10, color: P.ink400 });
      });
      for (let i = 0; i < 28; i++) {
        const x = 528 + (i % 7) * 94;
        const y = 414 + Math.floor(i / 7) * 70;
        const state = data.safety.days[i] ?? 'none';
        if (state !== 'none') {
          canvas.fillRoundRect(x, y, 84, 58, 12, state === 'today' ? P.ink900 : P.jade50);
          if (state === 'today') {
            text(canvas, 'toediening', x + 10, y + 44, {
              font: f.body,
              size: 8.5,
              color: P.jade300,
            });
          } else {
            text(canvas, state === 'strict' ? 'extra rust' : 'afstand', x + 10, y + 44, {
              font: f.body,
              size: 8.5,
              color: P.jade900,
            });
          }
        }
        text(canvas, String(i + 1), x + 10, y + 22, {
          font: f.body,
          size: 12,
          color: state === 'none' ? P.ink400 : state === 'today' ? P.paper : P.jade900,
        });
      }
    },
  },

  status: {
    render(canvas, data, f, P) {
      text(canvas, 'PROJECT · STATUS', PAD, 170, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, 'Onder de motorkap', PAD, 226, {
        font: f.display,
        size: 44,
        color: P.ink950,
        letterSpacing: -1.8,
      });
      paragraph(
        canvas,
        'Wat er in deze build zit, welke controle elke commit doorstaat, en waar de grenzen liggen. Gegenereerd uit dezelfde content als de site.',
        PAD,
        262,
        { font: f.body, size: 14, color: P.ink600, maxWidth: 660, lineHeight: 22 }
      );

      const stats = [
        [String(data.counts.procedures), 'onderzoeken'],
        [String(data.counts.therapies), 'therapieën'],
        [String(data.counts.hospitals), 'afdelingen'],
        [String(data.counts.pages), 'pagina’s'],
      ];
      stats.forEach(([value, label], index) => {
        const x = PAD + index * 190;
        canvas.fillRoundRect(x, 330, 174, 108, 18, P.wash);
        text(canvas, value, x + 20, 388, {
          font: f.display,
          size: 34,
          color: P.ink950,
          letterSpacing: -1.2,
        });
        text(canvas, label, x + 20, 412, { font: f.body, size: 11, color: P.ink500 });
      });

      // The gates a reader can verify from the repository itself. Deliberately no
      // test count: a screenshot that quotes one is wrong within a week,
      // and this file exists because that kept happening.
      const gates = [
        ['Voorgerenderd', `${data.gates.pages} pagina’s, ${data.gates.routes} sitemap-URL’s`],
        ['Toegankelijkheid', 'WCAG 2.2 AA, gecontroleerd per pagina'],
        ['Externe requests', '0 — geen CDN, analytics of cookies'],
        ['Licentie', 'MIT (code), CC BY 4.0 (inhoud)'],
      ];
      gates.forEach(([label, value], index) => {
        const y = 480 + index * 62;
        canvas.fillRect(PAD, y - 22, 760, 1, P.ink100);
        text(canvas, label, PAD, y, { font: f.bodySemi, size: 13, color: P.ink900 });
        text(canvas, value, PAD + 230, y, { font: f.body, size: 13, color: P.ink600 });
        canvas.fillCircle(PAD + 750, y - 4, 6, P.jade500);
      });

      canvas.fillRoundRect(880, 330, 344, 300, 22, P.ink950);
      text(canvas, 'OPEN SOURCE', 908, 368, {
        font: f.displayBold,
        size: 9,
        color: P.jade300,
        letterSpacing: 1.4,
      });
      text(canvas, 'MIT', 908, 412, { font: f.display, size: 38, color: P.paper });
      paragraph(
        canvas,
        'De code is MIT, de inhoud CC BY 4.0. Self-hostbaar met één container; geen backend, geen cookies, geen trackers.',
        908,
        448,
        { font: f.body, size: 11.5, color: 'rgba(255,255,255,0.7)', maxWidth: 288, lineHeight: 18 }
      );
    },
  },

  'mobile-home': {
    render(canvas, data, f, P) {
      // Draw the phone: a 390-wide frame centred on a light ground.
      const W = 390;
      const ox = (canvas.width - W) / 2;
      canvas.fillRect(0, 0, canvas.width, canvas.height, '#eef2f7');
      canvas.fillRoundRect(ox, 40, W, 840, 44, P.paper);
      strokeRing(canvas, ox, 40, W, 840, 44, P.ink200, 2, P.paper);
      canvas.fillRoundRect(ox, 40, W, 34, 44, P.ink950);

      // The phone header is the mark and four icons, exactly as the design's own
      // screenshot shows it: shield, moon, search, menu. No name: at 390 px a
      // wordmark sits on top of the icons, and the picture has to show what the
      // page does, not a wider layout squeezed in.
      drawMark(canvas, ox + 24, 102, 28, P);
      const iconY = 112;
      const iconAt = (index) => ox + W - 40 - (3 - index) * 38;
      // Icons are strokes on paper: filled shapes at this size read as blobs. So
      // each one is an outline, drawn with the same 1.6 px stroke as the real
      // lucide icons at 20 px.
      const stroke = 1.6;
      // shield: an outlined pentagon, not a rounded box — the two read very
      // differently at 18 px, and the box looked like a checkbox.
      outline(
        canvas,
        SHIELD_POINTS.map(({ x, y }) => ({ x: iconAt(0) + x * 8, y: iconY + y * 9 })),
        P.ink500,
        stroke,
        P.paper
      );
      // moon: a crescent, built as the difference of two circles rather than a disc
      // with a disc cut out of it.
      //
      // Filled, a moon reads as a blob next to three stroked icons. Cut naively (fill
      // ink, fill paper on top) the second circle either leaves a lob outside the
      // first — that happened, and it looked like a quarter-eaten cookie — or gets
      // painted back over by a stroke. So the ring is sampled exactly: the points of
      // the outer circle that lie outside the inner one, then the points of the inner
      // circle that lie inside the outer one, walked backwards. That is the crescent,
      // with no seam to hide.
      {
        const cx = iconAt(1);
        const R = 9;
        const inner = { x: cx + 5, y: iconY - 4.5, r: 7.5 };
        const points = [];
        const steps = 72;
        for (let i = 0; i <= steps; i++) {
          const a = (Math.PI * 2 * i) / steps;
          const p = { x: cx + Math.cos(a) * R, y: iconY + Math.sin(a) * R };
          if (Math.hypot(p.x - inner.x, p.y - inner.y) > inner.r) points.push(p);
        }
        for (let i = steps; i >= 0; i--) {
          const a = (Math.PI * 2 * i) / steps;
          const p = {
            x: inner.x + Math.cos(a) * inner.r,
            y: inner.y + Math.sin(a) * inner.r,
          };
          if (Math.hypot(p.x - cx, p.y - iconY) < R) points.push(p);
        }
        canvas.fillPolygon(points, P.ink500);
      }
      // search: an outlined ring and a short handle
      strokeRing(canvas, iconAt(2) - 8, iconY - 9, 12, 12, 6, P.ink500, stroke, P.paper);
      canvas.fillRect(iconAt(2) + 3, iconY + 2, 5, stroke, P.ink500);
      // menu: three rules
      [0, 1, 2].forEach((line) => {
        canvas.fillRect(iconAt(3) - 8, iconY - 6 + line * 6, 16, 2, P.ink800);
      });

      text(canvas, 'NIEUW', ox + 24, 200, {
        font: f.displayBold,
        size: 9,
        color: P.jade700,
        letterSpacing: 1.4,
      });
      text(canvas, 'Nucleaire', ox + 24, 262, {
        font: f.display,
        size: 46,
        color: P.ink900,
        letterSpacing: -2,
      });
      text(canvas, 'Geneeskunde', ox + 24, 306, {
        font: f.display,
        size: 46,
        color: P.ink900,
        letterSpacing: -2,
      });
      text(canvas, 'Informatie', ox + 24, 350, {
        font: f.display,
        size: 46,
        color: P.ink900,
        letterSpacing: -2,
      });
      canvas.fillCircle(
        ox +
          24 +
          width(canvas, 'Informatie', { font: f.display, size: 46, letterSpacing: -2 }) +
          12,
        334,
        5,
        P.jade500
      );

      paragraph(
        canvas,
        'Heldere voorlichting voor patiënten, verdiepende educatie voor studenten en professionals.',
        ox + 24,
        392,
        { font: f.body, size: 14, color: P.ink600, maxWidth: W - 48, lineHeight: 22 }
      );

      // 2×2, wide/narrow then narrow/wide — the design's phone layout. All four
      // are the white pill: the width carries the hierarchy on a phone too.
      const inner = W - 48;
      drawPillRow(
        canvas,
        [
          { label: 'Bekijk onderzoeken', flex: 1.6 },
          { label: 'Zoek locatie', flex: 1 },
        ],
        ox + 24,
        470,
        inner,
        12,
        P
      );
      drawPillRow(
        canvas,
        [
          { label: 'Theranostics', flex: 1 },
          { label: 'Voor studenten', flex: 1.6 },
        ],
        ox + 24,
        // The first phone row is 72 px tall like the desktop one, so this row
        // starts 72 + 12 below it. At a hard-coded 528 the two rows overlapped.
        470 + 72 + 12,
        inner,
        12,
        P
      );

      canvas.fillRoundRect(ox + 24, 640, W - 48, 150, 20, P.wash);
      text(canvas, 'WAAR DIT PLATFORM VOOR STAAT', ox + 44, 676, {
        font: f.displayBold,
        size: 8.5,
        color: P.jade700,
        letterSpacing: 1.2,
      });
      paragraph(canvas, 'Complexe wetenschap, in gewone taal.', ox + 44, 708, {
        font: f.display,
        size: 20,
        color: P.ink950,
        maxWidth: W - 88,
        lineHeight: 24,
      });
      paragraph(
        canvas,
        `${data.counts.procedures} onderzoeken · ${data.counts.therapies} therapieën · ${data.counts.hospitals} afdelingen`,
        ox + 44,
        768,
        {
          font: f.body,
          size: 10.5,
          color: P.ink500,
          maxWidth: W - 88,
          lineHeight: 16,
        }
      );
    },
  },
};

export { PALETTE, footer };
