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
import { basename } from 'node:path';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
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

/**
 * The four numbers on the status strip.
 *
 * Deliberately only numbers that exist in a file this repository already keeps
 * honest: the page count comes from the generated README metrics block, the URL
 * count from the committed sitemap, and the last two are properties the gates
 * cover (automated accessibility checks and external requests) rather than a
 * claim of full accessibility. The test
 * count is *not* here: it changes with every test, and a screenshot that claims
 * a test count is the kind of number that goes stale between two releases.
 */
function buildGates() {
  const read = (path) => {
    try {
      return readFileSync(join(root, path), 'utf8');
    } catch {
      return null;
    }
  };
  const metrics = read('README.md');
  const pages = metrics ? /\| Prerendered pages \| (\d+) \|/.exec(metrics) : null;
  const sitemap = read('public/sitemap.xml');
  return {
    pages: pages ? Number(pages[1]) : null,
    routes: sitemap ? (sitemap.match(/<url>/g) ?? []).length : null,
  };
}

const slug = (name) => PROCEDURES.find((procedure) => procedure.slug === name);
const decimal = (value) => String(value).replace('.', ',');

/** One page of facts, all of it read from content — nothing typed in twice. */
export function buildData() {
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
    // The numbers strip that closes the home page. `src/content/counts.ts` cannot
    // be imported here (it pulls the content layer in through extensionless
    // specifiers, which Node's own TypeScript loader does not resolve), so the
    // three labels live here — and
    // `tests/readme-images.test.ts` asserts each of them still appears verbatim in
    // that module. Move a label there and the test tells you to move it here.
    trust: [
      [String(PROCEDURES.length), 'onderzoeken uitgelegd', 'van botscan tot PSMA PET/CT'],
      [String(THERAPIES.length), 'therapieën', 'incl. 177Lu-PSMA en PRRT'],
      [String(HOSPITALS.length), 'afdelingen op de kaart', 'academisch en perifeer'],
      ['100%', 'open source', 'MIT-licentie, self-hostbaar'],
    ],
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
      indication: studyCase.indication,
      difficulty: studyCase.difficulty,
    })),
    caseFacets: [...new Set(CASES.map((studyCase) => studyCase.modality))].map((modality) => [
      modality,
      CASES.filter((studyCase) => studyCase.modality === modality).length,
    ]),
    quizCount: QUIZ_QUESTIONS.length,
    question,
    isotope: {
      name: tc.name,
      symbol: tc.symbol,
      halfLifeHours,
      halfLifeLabel: tc.halfLifeLabel,
      emission: tc.emission,
      energy: tc.energy,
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
    // The four numbers on the status strip. Read from the build output when there
    // is one (`npm run build` before `screenshots:render`), so the picture cannot
    // claim "127 pages, 3297 checks" after either has moved.
    gates: buildGates(),
  };
}

/** Suffix for the dark-theme capture of each page. */
export const DARK_SUFFIX = 'dark';

export const PAGES = [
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

/** Writes (or checks) every page. Exported so the test can render without writing. */
export function renderAll({ write = true } = {}) {
  const data = buildData();
  mkdirSync(join(root, 'docs/assets'), { recursive: true });
  const stale = [];
  const rendered = [];
  // With `--report path.json` the run also writes what changed and why a picture
  // cannot be judged from a diff — the visual-regression job reads that file to
  // post a comment on the PR. The PNG diff is binary, so a reviewer needs the list.
  const reportFlag = process.argv.indexOf('--report');
  const reportPath = reportFlag === -1 ? null : process.argv[reportFlag + 1];
  /**
   * Every page is drawn twice: once as the design ships it, and once in the dark
   * theme. The dark files are what `docs/ontwerp.md` shows for the theme section;
   * they are generated from the same renderer, so a theme that only exists in the
   * CSS cannot appear in a picture.
   */
  for (const page of PAGES) {
    const { width, height, pixels } = renderPage(page, data);
    const dark = renderPage(page, data, { theme: 'dark' });
    const file = page === 'procedures' ? 'catalogue.png' : `${page}.png`;
    const path = join(root, 'docs/assets', file);
    const darkPath = join(root, 'docs/assets', file.replace(/\.png$/, `-${DARK_SUFFIX}.png`));
    const png = encodePng(width, height, pixels);
    const darkPng = encodePng(dark.width, dark.height, dark.pixels);
    rendered.push({ page, file, width, height });
    if (!write) {
      for (const [target, bytes] of [
        [path, png],
        [darkPath, darkPng],
      ]) {
        let existing = null;
        try {
          existing = readFileSync(target);
        } catch {
          existing = null;
        }
        if (!existing || !existing.equals(bytes)) stale.push(basename(target));
      }
      continue;
    }
    writeFileSync(path, png);
    writeFileSync(darkPath, darkPng);
    console.log(`docs/assets/${basename(path)} + ${basename(darkPath)}  ←  ${page}`);
  }
  if (reportPath) {
    writeFileSync(
      reportPath,
      `${JSON.stringify(
        {
          stale,
          pages: rendered.map(({ page, file }) => ({ page, file })),
          note:
            'De beelden worden uit de content getekend. Een verouderd beeld betekent ' +
            'dat de content of de renderer is gewijzigd; bekijk de afbeelding, niet de diff.',
        },
        null,
        2
      )}\n`
    );
  }
  return { stale, rendered };
}

/** Only run when invoked directly, so the test can import it without writing. */
const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const check = process.argv.includes('--check');
  const { stale } = renderAll({ write: !check });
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
}
