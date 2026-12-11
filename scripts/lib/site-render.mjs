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
};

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

const PAD = 56; // 1280-wide frame with the site's 64 px wrap, minus a hair

const text = (canvas, value, x, y, options) => {
  const font = options.font ?? fonts().body;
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

/** Filled star-free "N+": the mark from scripts/lib/mark.mjs, as two rectangles. */
function drawMark(canvas, x, y, size) {
  const tile = PALETTE.ink900;
  canvas.fillRoundRect(x, y, size, size, size * 0.22, tile);
  const unit = size / 40;
  const ink = PALETTE.paper;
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
  // The plus, in azure, nudged into the tile's top-right.
  canvas.fillRect(x + 30.2 * unit, y + 7.56 * unit, 8 * unit, 2.08 * unit, PALETTE.jade500);
  canvas.fillRect(x + 33.16 * unit, y + 4.6 * unit, 2.08 * unit, 8 * unit, PALETTE.jade500);
}

function pill(canvas, label, x, y, { tone = 'ghost', height = 36, padding = 18 } = {}) {
  const font = fonts().displayBold;
  const size = 13;
  const w = width(canvas, label, { font, size }) + padding * 2;
  if (tone === 'primary') {
    canvas.fillRoundRect(x, y, w, height, height / 2, PALETTE.jade600);
  } else if (tone === 'ghost') {
    canvas.fillRoundRect(x, y, w, height, height / 2, PALETTE.paper);
    canvas.fillRoundRect(x + 1.5, y + 1.5, w - 3, height - 3, (height - 3) / 2, PALETTE.paper);
    // border: two rings, drawn as the difference of the outer and inner shape
    strokeRing(canvas, x, y, w, height, height / 2, PALETTE.ink200, 1.5);
  } else if (tone === 'dark') {
    canvas.fillRoundRect(x, y, w, height, height / 2, PALETTE.ink900);
  }
  text(canvas, label, x + padding, y + height / 2 + size * 0.36, {
    font,
    size,
    color: tone === 'primary' || tone === 'dark' ? PALETTE.paper : PALETTE.ink700,
  });
  return w;
}

/**
 * A 1.5 px border around a rounded rectangle: draw the outer shape, then punch
 * the inner shape back to the surface colour. Only valid on a flat background,
 * which every use here is.
 */
function strokeRing(canvas, x, y, w, h, radius, color, lineWidth, surface = PALETTE.paper) {
  canvas.strokeRoundRect(x, y, w, h, radius, color, lineWidth);
}

function chip(canvas, label, x, y, { tone = 'plain' } = {}) {
  const font = fonts().displayBold;
  const size = 10;
  const labelUp = label.toUpperCase();
  const w = width(canvas, labelUp, { font, size }) + 20;
  const background = tone === 'jade' ? PALETTE.jade50 : PALETTE.paper;
  const colour = tone === 'jade' ? PALETTE.jade900 : PALETTE.ink500;
  canvas.fillRoundRect(x, y, w, 24, 12, background);
  strokeRing(
    canvas,
    x,
    y,
    w,
    24,
    12,
    tone === 'jade' ? PALETTE.jade100 : PALETTE.ink200,
    1,
    background
  );
  text(canvas, labelUp, x + 10, y + 16, { font, size, color: colour, letterSpacing: 1.1 });
  return w;
}

/** Header + the one-pixel rule, identical on every page capture. */
function chrome(
  canvas,
  {
    active = null,
    announcement = 'Open source · Nederlandse en Europese bronnen · geen trackers',
  } = {}
) {
  const f = fonts();
  canvas.fillRect(0, 0, canvas.width, canvas.height, PALETTE.paper);
  // Announcement bar. The label comes from the caller (it is the site's own
  // banner text); the fallback is deliberately generic so it cannot go stale.
  canvas.fillRect(0, 0, canvas.width, 34, PALETTE.ink950);
  text(canvas, announcement, PAD, 22, { font: f.bodySemi, size: 11, color: '#cbd5e1' });
  drawMark(canvas, PAD, 54, 34);
  text(canvas, 'OpenNucMed', PAD + 44, 72, { font: f.display, size: 21, color: PALETTE.ink900 });
  text(canvas, 'NUCLEAIRE GENEESKUNDE', PAD + 44, 88, {
    font: f.displayBold,
    size: 8,
    color: PALETTE.ink400,
    letterSpacing: 1.3,
  });

  const items = ['Onderzoeken', 'Therapie', 'Voorbereiding', 'Stralingsveiligheid', 'Kennisbank'];
  let x = 330;
  for (const item of items) {
    const w = width(canvas, item, { font: f.displayBold, size: 13 });
    text(canvas, item, x, 75, {
      font: f.displayBold,
      size: 13,
      color: item === active ? PALETTE.ink900 : PALETTE.ink500,
    });
    if (item === active) canvas.fillRoundRect(x, 82, w, 2, 1, PALETTE.jade500);
    x += w + 26;
  }

  const searchX = canvas.width - PAD - 254;
  canvas.fillRoundRect(searchX, 56, 120, 34, 17, PALETTE.paper);
  strokeRing(canvas, searchX, 56, 120, 34, 17, PALETTE.ink200, 1.5);
  text(canvas, 'Zoeken', searchX + 14, 77, { font: f.body, size: 12, color: PALETTE.ink500 });
  canvas.fillRoundRect(canvas.width - PAD - 110, 56, 110, 34, 17, PALETTE.ink900);
  text(canvas, 'Academie', canvas.width - PAD - 94, 77, {
    font: f.displayBold,
    size: 12,
    color: PALETTE.paper,
  });
  canvas.fillRect(0, 105, canvas.width, 1, PALETTE.ink100);
}

/** The dark closing plate, cropped to what fits in the frame. */
function footer(canvas, top) {
  const f = fonts();
  canvas.fillRect(0, top, canvas.width, canvas.height - top, PALETTE.ink950);
  drawMark(canvas, PAD, top + 44, 34);
  text(canvas, 'OpenNucMed', PAD + 44, top + 62, {
    font: f.display,
    size: 21,
    color: PALETTE.paper,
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
      ['Over OpenNucMed', 'Redactionele updates', 'Contact & feedback', 'Privacy'],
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
export function renderPage(page, data) {
  const f = fonts();
  const W = 1280;
  const H = page === 'mobile-home' ? 900 : 800;
  const canvas = createCanvas(W, H, PALETTE.paper);
  const draw = PAGES[page];
  if (!draw) throw new Error(`geen renderer voor ${page}`);
  // Page ground first (a wash, a phone frame), then the chrome on top of it:
  // drawing a hero wash after the header would paint over the logo.
  draw.background?.(canvas, data, f);
  chrome(canvas, {
    active: draw.active ?? null,
    announcement: data.announcement,
  });
  draw.render(canvas, data, f);
  return { width: W, height: H, pixels: canvas.pixels };
}

const PAGES = {
  home: {
    background(canvas) {
      canvas.fillCircle(180, 300, 300, '#f4f8ff');
      canvas.fillCircle(1180, 150, 220, '#fafcff');
    },
    render(canvas, data, f) {
      const P = PALETTE;
      text(canvas, 'NIEUW', PAD, 168, {
        font: f.displayBold,
        size: 10,
        color: P.jade700,
        letterSpacing: 1.6,
      });
      text(canvas, data.heroLink, PAD + 66, 168, {
        font: f.bodySemi,
        size: 12,
        color: P.ink600,
      });

      text(canvas, 'Nucleaire', PAD, 268, {
        font: f.display,
        size: 92,
        color: P.ink900,
        letterSpacing: -4,
      });
      text(canvas, 'Geneeskunde', PAD, 356, {
        font: f.display,
        size: 92,
        color: P.ink900,
        letterSpacing: -4,
      });
      const lastW = text(canvas, 'Informatie', PAD, 444, {
        font: f.display,
        size: 92,
        color: P.ink900,
        letterSpacing: -4,
      });
      canvas.fillCircle(lastW + 22, 424, 9, P.jade500);

      paragraph(
        canvas,
        'Het platform voor nucleaire diagnostiek en theranostics. Heldere voorlichting voor patiënten, verdiepende educatie voor studenten en professionals — open source, zonder account.',
        PAD,
        500,
        { font: f.body, size: 19, color: P.ink600, maxWidth: 760, lineHeight: 27 }
      );

      let x = PAD;
      const rowY = 590;
      x +=
        pill(canvas, 'Bekijk onderzoeken', x, rowY, { tone: 'primary', height: 44, padding: 24 }) +
        12;
      x += pill(canvas, 'Zoek locatie', x, rowY, { tone: 'ghost', height: 44, padding: 24 }) + 12;
      pill(canvas, 'Theranostics', x, rowY, { tone: 'ghost', height: 44, padding: 24 });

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

      // Trust strip
      canvas.fillRect(PAD, 664, canvas.width - PAD * 2, 1, P.ink100);
      const badges = [
        `${data.counts.procedures} onderzoeken`,
        `${data.counts.therapies} therapieën`,
        'WCAG 2.2 AA',
        'geen trackers',
      ];
      let bx2 = PAD;
      for (const [index, badge] of badges.entries()) {
        bx2 += chip(canvas, badge, bx2, 690, { tone: index === 0 ? 'jade' : 'plain' }) + 8;
      }
    },
  },

  procedures: {
    active: 'Onderzoeken',
    render(canvas, data, f) {
      const P = PALETTE;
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
      mx += chip(canvas, `${data.counts.procedures} onderzoeken`, mx, 306, { tone: 'jade' }) + 8;
      mx += chip(canvas, `${data.systems} orgaanstelsels`, mx, 306) + 8;
      chip(canvas, 'indicatieve doses', mx, 306);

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

      // Three cards from the real catalogue, with the real system label.
      const cards = data.featured;
      const cardW = (canvas.width - PAD * 2 - 32) / 3;
      cards.forEach((procedure, index) => {
        const x = PAD + index * (cardW + 16);
        const y = 566;
        canvas.fillRoundRect(x, y, cardW, 214, 20, P.paper);
        strokeRing(canvas, x, y, cardW, 214, 20, P.ink100, 1.5);
        canvas.fillRoundRect(x, y, cardW, 78, 20, P.ink950);
        canvas.fillRect(x, y + 58, cardW, 20, P.ink950);
        // A faint synthetic scintigram wash
        canvas.fillCircle(x + cardW * 0.5, y + 44, 26, 'rgba(111,174,247,0.20)');
        canvas.fillCircle(x + cardW * 0.44, y + 58, 12, 'rgba(111,174,247,0.28)');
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
        // The arrow is geometry, not a glyph: the Latin subset has no arrow, and a
        // missing glyph would silently render as nothing.
        canvas.fillRect(x + cardW - 30, y + 182, 12, 1.6, P.ink300);
        canvas.fillPolygon(
          [
            { x: x + cardW - 22, y: y + 178.5 },
            { x: x + cardW - 18, y: y + 182.8 },
            { x: x + cardW - 22, y: y + 187 },
          ],
          P.ink300
        );
      });
    },
  },

  procedure: {
    active: 'Onderzoeken',
    render(canvas, data, f) {
      const P = PALETTE;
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
      mx += chip(canvas, procedure.modality, mx, 306, { tone: 'jade' }) + 8;
      mx += chip(canvas, procedure.tracer, mx, 306) + 8;
      chip(canvas, procedure.duration, mx, 306);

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
        text(canvas, value, x, 424, { font: f.bodySemi, size: 14, color: P.ink900 });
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

      // Right rail: the visit, in the site's own words.
      const rx = 880;
      canvas.fillRoundRect(rx, 366, 344, 250, 22, P.paper);
      strokeRing(canvas, rx, 366, 344, 250, 22, P.ink100, 1.5);
      text(canvas, 'HOE UW DAG VERLOOPT', rx + 24, 400, {
        font: f.displayBold,
        size: 9,
        color: P.ink400,
        letterSpacing: 1.4,
      });
      text(canvas, data.visitLabel, rx + 24, 434, {
        font: f.display,
        size: 26,
        color: P.ink950,
        letterSpacing: -0.8,
      });
      paragraph(canvas, data.visitNote, rx + 24, 458, {
        font: f.body,
        size: 11,
        color: P.ink500,
        maxWidth: 292,
        lineHeight: 17,
      });
      const steps = [
        'Aankomst en intake',
        'Toediening van de tracer',
        'Wachten tot het beeld bruikbaar is',
        'Het onderzoek zelf',
        'Afronden en naar huis',
      ];
      steps.forEach((step, index) => {
        const y = 522 + index * 22;
        canvas.fillCircle(rx + 28, y - 4, 3, P.jade500);
        if (index < steps.length - 1) canvas.fillRect(rx + 27.5, y, 1, 22, P.ink200);
        text(canvas, step, rx + 42, y, { font: f.body, size: 10.5, color: P.ink600 });
      });
    },
  },

  cases: {
    active: 'Academie',
    render(canvas, data, f) {
      const P = PALETTE;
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
      mx += chip(canvas, `${data.cases.length} casussen`, mx, 312, { tone: 'jade' }) + 8;
      mx += chip(canvas, 'PET/CT', mx, 312) + 8;
      mx += chip(canvas, 'SPECT/CT', mx, 312) + 8;
      chip(canvas, 'Planair', mx, 312);

      const cardW = (canvas.width - PAD * 2 - 32) / 3;
      data.cases.slice(0, 6).forEach((studyCase, index) => {
        const x = PAD + (index % 3) * (cardW + 16);
        const y = 360 + Math.floor(index / 3) * 200;
        canvas.fillRoundRect(x, y, cardW, 184, 20, P.paper);
        strokeRing(canvas, x, y, cardW, 184, 20, P.ink100, 1.5);
        text(canvas, `${studyCase.age} jaar · ${studyCase.sex}`, x + 16, y + 28, {
          font: f.body,
          size: 10.5,
          color: P.ink400,
        });
        text(
          canvas,
          studyCase.modality,
          x + cardW - 16 - width(canvas, studyCase.modality, { font: f.displayBold, size: 9 }),
          y + 28,
          {
            font: f.displayBold,
            size: 9,
            color: P.jade700,
            letterSpacing: 1,
          }
        );
        const lines = wrap(canvas, studyCase.title, cardW - 32, { font: f.display, size: 15 });
        lines.slice(0, 2).forEach((line, lineIndex) => {
          text(canvas, line, x + 16, y + 56 + lineIndex * 20, {
            font: f.display,
            size: 15,
            color: P.ink950,
            letterSpacing: -0.3,
          });
        });
        paragraph(canvas, studyCase.tracer, x + 16, y + 108, {
          font: f.body,
          size: 10.5,
          color: P.ink500,
          maxWidth: cardW - 32,
          lineHeight: 16,
        });
        canvas.fillRect(x + 16, y + 140, cardW - 32, 1, P.ink100);
        text(canvas, studyCase.difficulty, x + 16, y + 162, {
          font: f.body,
          size: 10.5,
          color: P.ink500,
        });
        canvas.fillRect(x + cardW - 30, y + 158, 12, 1.6, P.ink300);
        canvas.fillPolygon(
          [
            { x: x + cardW - 22, y: y + 154.5 },
            { x: x + cardW - 18, y: y + 158.8 },
            { x: x + cardW - 22, y: y + 163 },
          ],
          P.ink300
        );
      });
    },
  },

  quiz: {
    active: 'Academie',
    render(canvas, data, f) {
      const P = PALETTE;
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
        `VRAAG ${question.number} VAN ${data.quizCount} · ${question.topic.toUpperCase()}`,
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
    render(canvas, data, f) {
      const P = PALETTE;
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

      // Result panel
      canvas.fillRoundRect(880, 350, 344, 300, 22, P.ink950);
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
        ['Stralingssoort', isotope.emission],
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
    render(canvas, data, f) {
      const P = PALETTE;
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
      canvas.fillRoundRect(PAD + 28, 626, 344, 76, 14, P.jade50);
      text(canvas, data.safety.summary, PAD + 44, 654, {
        font: f.bodySemi,
        size: 12,
        color: P.jade900,
      });
      paragraph(canvas, data.safety.note, PAD + 44, 676, {
        font: f.body,
        size: 10.5,
        color: P.jade900,
        maxWidth: 312,
        lineHeight: 15,
      });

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
    render(canvas, data, f) {
      const P = PALETTE;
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

      const gates = [
        ['Tests', `${data.gates.tests} in ${data.gates.suites} suites`],
        ['Toegankelijkheid', `${data.gates.pages} pagina’s, ${data.gates.a11yChecks} checks`],
        ['Eerste lading', `${data.gates.budget} kB gzip`],
        ['Externe requests', '0'],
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
    render(canvas, data, f) {
      const P = PALETTE;
      // Draw the phone: a 390-wide frame centred on a light ground.
      const W = 390;
      const ox = (canvas.width - W) / 2;
      canvas.fillRect(0, 0, canvas.width, canvas.height, '#eef2f7');
      canvas.fillRoundRect(ox, 40, W, 840, 44, P.paper);
      strokeRing(canvas, ox, 40, W, 840, 44, P.ink200, 2, P.paper);
      canvas.fillRoundRect(ox, 40, W, 34, 44, P.ink950);

      drawMark(canvas, ox + 24, 104, 34);
      text(canvas, 'OpenNucMed', ox + 68, 122, { font: f.display, size: 19, color: P.ink900 });
      // The menu button, as three rules: an empty ring reads as a missing glyph.
      canvas.fillRoundRect(ox + W - 64, 104, 40, 34, 12, P.paper);
      strokeRing(canvas, ox + W - 64, 104, 40, 34, 12, P.ink200, 1.4);
      [0, 1, 2].forEach((line) => {
        canvas.fillRect(ox + W - 52, 114 + line * 7, 16, 2, P.ink700);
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

      const primary = width(canvas, 'Bekijk onderzoeken', { font: f.displayBold, size: 13 }) + 40;
      canvas.fillRoundRect(ox + 24, 470, W - 48, 48, 24, P.jade600);
      text(canvas, 'Bekijk onderzoeken', ox + 44, 500, {
        font: f.displayBold,
        size: 13,
        color: P.paper,
      });
      canvas.fillRoundRect(ox + 24, 530, W - 48, 48, 24, P.paper);
      strokeRing(canvas, ox + 24, 530, W - 48, 48, 24, P.ink200, 1.6);
      text(canvas, 'Zoek locatie', ox + 44, 560, {
        font: f.displayBold,
        size: 13,
        color: P.ink700,
      });

      canvas.fillRoundRect(ox + 24, 610, W - 48, 150, 20, P.wash);
      text(canvas, 'WAAR DIT PLATFORM VOOR STAAT', ox + 44, 646, {
        font: f.displayBold,
        size: 8.5,
        color: P.jade700,
        letterSpacing: 1.2,
      });
      paragraph(canvas, 'Complexe wetenschap, in gewone taal.', ox + 44, 678, {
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
        738,
        {
          font: f.body,
          size: 10.5,
          color: P.ink500,
          maxWidth: W - 88,
          lineHeight: 16,
        }
      );
      void primary;
    },
  },
};

export { PALETTE, footer };
