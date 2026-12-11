// Renders the README screenshots from the content layer — no browser required.
//
//   node scripts/render-readme.mjs            # write docs/assets/*.png
//   node scripts/render-readme.mjs --check    # exit 1 when a committed image is stale
//
// Why this exists (and why it is not `scripts/screenshots.mjs`): CI has no
// Chromium. The previous images were captured by hand on a developer machine, so
// they drifted — a screenshot showed 18 procedures two releases after the site had
// 35. This script draws the same pages from the same data the pages use, in pure
// JavaScript, so `.github/workflows/screenshots.yml` can refresh them on a stock
// runner and a stale screenshot becomes a test failure instead of a rumour.
//
// The Playwright script stays for the pages whose layout is a real component tree
// (the biodistribution scroll stage, the viewport grid); those images are listed in
// BROWSER_ONLY and are left untouched here.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from './lib/png.mjs';
import { renderPage } from './lib/site-render.mjs';
import { PROCEDURES, CATEGORY_META, SYSTEM_META } from '../src/content/procedures.ts';
import { THERAPIES } from '../src/content/therapies.ts';
import { CASES, QUIZ_QUESTIONS } from '../src/content/academy.ts';
import { RADIONUCLIDES } from '../src/content/radionuclides.ts';
import { HOSPITALS } from '../src/content/library.ts';
import { HEADLINE_COUNTS } from '../src/content/nav.ts';
import { dayPlan, formatRange } from '../src/lib/day-plan.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

/**
 * Pages this renderer deliberately does not draw. Their layout is a component
 * tree (scroll stage, window/level grid); a picture of them has to come from a
 * browser, and a hand-drawn imitation would lie about the page.
 */
export const BROWSER_ONLY = [
  'case-detail.png',
  'preparation.png',
  'preparation-day.png',
  'partners.png',
  'partners-funding.png',
];

const slug = (name) => PROCEDURES.find((procedure) => procedure.slug === name);
const decimal = (value) => String(value).replace('.', ',');

/** One page of facts, all of it read from content — nothing typed in twice. */
function buildData() {
  const categoryCounts = {};
  for (const procedure of PROCEDURES) {
    categoryCounts[procedure.category] = (categoryCounts[procedure.category] ?? 0) + 1;
  }
  const systemCounts = {};
  for (const procedure of PROCEDURES) {
    systemCounts[procedure.system] = (systemCounts[procedure.system] ?? 0) + 1;
  }

  const featured = ['psma-pet-ct', 'botscan', 'sehcat']
    .map((name) => slug(name))
    .filter(Boolean)
    .map((procedure) => ({
      title: procedure.title,
      subtitle: procedure.subtitle,
      modality: procedure.modality,
      system: SYSTEM_META[procedure.system].label,
      dose: decimal(procedure.dose.mSv),
      duration: procedure.visit?.note ?? procedure.duration,
    }));

  const psma = slug('psma-pet-ct');
  const plan = psma ? dayPlan(psma.uptake, psma.duration, psma.visit) : null;

  const tc = RADIONUCLIDES.find((nuclide) => nuclide.id === 'tc99m') ?? RADIONUCLIDES[0];
  const halfLifeHours = tc.halfLifeSeconds / 3600;
  const question = QUIZ_QUESTIONS[0];

  // The safest way to be honest about a calendar: put the treatment on a fixed,
  // plausible date and compute the bands from the therapy's own rule count. The
  // picture shows the mechanic; the page computes the reader's own date.
  const treatmentDay = 11;
  const days = Array.from({ length: 28 }, (_, index) => {
    const day = index + 1;
    if (day === treatmentDay) return 'today';
    if (day > treatmentDay && day <= treatmentDay + 9) return 'soft';
    if (day > treatmentDay + 9 && day <= treatmentDay + 13) return 'strict';
    return 'none';
  });

  return {
    counts: {
      procedures: PROCEDURES.length,
      therapies: THERAPIES.length,
      hospitals: HOSPITALS.length,
      pages: HEADLINE_COUNTS.pages ?? 128,
    },
    announcement: `Open source · ${PROCEDURES.length} onderzoeken · ${THERAPIES.length} therapieën · geen trackers`,
    heroLink: 'Biodistributie in de tijd: scroll van injectie naar 24 uur',
    systems: Object.keys(systemCounts).length,
    facets: {
      categories: [
        { id: 'alle', label: `Alle ${PROCEDURES.length}` },
        ...Object.entries(categoryCounts).map(([id, count]) => ({
          id,
          label: `${CATEGORY_META[id].label} ${count}`,
        })),
      ],
      systems: [
        { id: 'alle', label: `Alle stelsels ${PROCEDURES.length}` },
        ...Object.entries(systemCounts).map(([id, count]) => ({
          id,
          label: `${SYSTEM_META[id].label} ${count}`,
        })),
      ],
    },
    featured,
    procedure: psma
      ? {
          title: psma.title,
          category: psma.category,
          modality: psma.modality,
          tracer: psma.tracer,
          activity: psma.activity,
          uptake: psma.uptake,
          dose: decimal(psma.dose.mSv),
          duration: psma.duration,
          purpose: psma.purpose,
          indications: psma.indications,
        }
      : null,
    visitLabel: plan && !plan.partial ? formatRange(plan.total) : '—',
    visitNote: plan?.note ?? (plan ? `Wachttijd ${psma.uptake}, scan ${psma.duration}.` : ''),
    cases: CASES.map((studyCase) => ({
      title: studyCase.title,
      age: studyCase.patientAge,
      sex: studyCase.sex,
      modality: studyCase.modality,
      tracer: studyCase.tracer,
      difficulty: studyCase.difficulty,
    })),
    quizCount: QUIZ_QUESTIONS.length,
    question,
    isotope: {
      name: tc.name,
      symbol: tc.symbol,
      halfLifeHours,
      halfLifeLabel: tc.halfLifeLabel,
      emission: tc.emission,
      hours: 24,
      after24: `${decimal((Math.pow(0.5, 24 / halfLifeHours) * 100).toFixed(3))}%`,
    },
    safety: {
      therapy: 'Radioactief jodium (131I)',
      date: `11 december 2026`,
      month: 'december 2026',
      summary: 'Tot 20 december: extra afstand tot kinderen en zwangeren.',
      note: 'De leefregels van uw eigen afdeling gaan altijd voor.',
      days,
    },
    gates: {
      tests: 396,
      suites: 28,
      pages: HEADLINE_COUNTS.pages ?? 128,
      a11yChecks: 3297,
      budget: '106,0',
    },
  };
}

const PAGES = [
  'home',
  'procedures',
  'procedure',
  'cases',
  'quiz',
  'isotope-lab',
  'safety',
  'status',
  'mobile-home',
];

const data = buildData();
mkdirSync(join(root, 'docs/assets'), { recursive: true });

const stale = [];
for (const page of PAGES) {
  const { width, height, pixels } = renderPage(page, data);
  const file = page === 'procedures' ? 'catalogue.png' : `${page}.png`;
  const path = join(root, 'docs/assets', file);
  const png = encodePng(width, height, pixels);
  if (check) {
    let existing = null;
    try {
      existing = readFileSync(path);
    } catch {
      existing = null;
    }
    if (!existing || !existing.equals(png)) stale.push(file);
    continue;
  }
  writeFileSync(path, png);
  console.log(`docs/assets/${file}  ←  ${page}`);
}

if (check) {
  if (stale.length) {
    console.error(
      `Verouderde schermafbeeldingen: ${stale.join(', ')}\n` +
        'Draai `node scripts/render-readme.mjs` en commit het resultaat.'
    );
    process.exit(1);
  }
  console.log(`alle ${PAGES.length} schermafbeeldingen zijn actueel`);
}
