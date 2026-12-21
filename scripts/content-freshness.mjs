/**
 * How current is the content? — the one thing a bot cannot regenerate.
 *
 * Every other derived artefact on this site is reproducible from source: icons,
 * the Open Graph card, the sitemap, the prerendered HTML. The clinical text is
 * not. It claims doses, waiting times and safety rules, and those decay: a
 * guideline is revised, a tracer gets a new indication, a hospital merges.
 *
 * So the maintenance job does not touch `CONTENT_REVIEWED` — silently bumping it
 * would make the site advertise a review nobody performed. It measures the age
 * and reports it, and the age is what decides whether the weekly run is green,
 * yellow or red.
 *
 *   node scripts/content-freshness.mjs            # table + exit code
 *   node scripts/content-freshness.mjs --json     # machine-readable
 *   node scripts/content-freshness.mjs --issue    # plain text, for `gh issue create`
 *
 * Exit codes are deliberate: 0 = fresh, 1 = review due (a warning in CI, not a
 * failure), 2 = overdue, future-dated or undocumented (triggers a review reminder).
 * --json and --issue print the report and exit successfully.
 */
import { appendFileSync, readFileSync } from 'node:fs';

/** Thresholds in days. Chosen against how fast the underlying guidance moves. */
export const THRESHOLDS = {
  /** Clinical content older than this should be read again. */
  reviewDueDays: 180,
  /** Older than this and the "bijgewerkt" date on the site is misleading. */
  overdueDays: 365,
  /** Also worth flagging: an update feed that stopped. */
  updateStaleDays: 120,
};

/** Parse an ISO date as UTC midnight, so a timezone cannot shift the result. */
export const parseIsoDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  // Reject 2026-02-31, which Date would happily roll over into March.
  if (date.getUTCMonth() !== Number(m) - 1 || date.getUTCDate() !== Number(d)) return null;
  return date;
};

export const daysBetween = (from, to) =>
  Math.floor((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));

/** Read `CONTENT_REVIEWED` out of the site content without importing TypeScript. */
export const readReviewedDate = (source) => {
  const match = /CONTENT_REVIEWED(?:\s*:\s*[^=]+)?\s*=\s*'([^']+)'/.exec(source);
  return match ? match[1] : null;
};

/** Read the dates out of the update feed (`UpdateItem.date`). */
export const readUpdateDates = (source) =>
  [...source.matchAll(/date:\s*'(\d{4}-\d{2}-\d{2})'/g)].map((m) => m[1]);

/**
 * Classify the age of the clinical content.
 *
 * `verdict` is what the workflow acts on: `fresh` keeps the run green, `due`
 * annotates a warning, `overdue` or `unknown` triggers an issue. A date does not prove medical accuracy.
 */
export const assess = ({ reviewed, updates, today }) => {
  const reviewedDate = reviewed === null ? null : parseIsoDate(reviewed);
  if (reviewed !== null && !reviewedDate)
    throw new Error(`Ongeldige CONTENT_REVIEWED: ${reviewed}`);
  if (!(today instanceof Date) || Number.isNaN(today.getTime())) {
    throw new Error('assess() heeft een geldige `today` nodig');
  }

  const ageDays = reviewedDate ? daysBetween(reviewedDate, today) : null;
  const verdict =
    ageDays === null
      ? 'unknown'
      : ageDays < 0 || ageDays > THRESHOLDS.overdueDays
        ? 'overdue'
        : ageDays > THRESHOLDS.reviewDueDays
          ? 'due'
          : 'fresh';

  const updateDates = updates.map(parseIsoDate).filter((d) => d !== null);
  const latestUpdate = updateDates.length ? updateDates.reduce((a, b) => (a > b ? a : b)) : null;

  return {
    reviewed,
    ageDays,
    verdict,
    // A negative age means the date is in the future, which is a typo, not a
    // freshly reviewed page. Reported explicitly instead of hiding behind "0".
    futureDated: ageDays !== null && ageDays < 0,
    latestUpdate: latestUpdate ? latestUpdate.toISOString().slice(0, 10) : null,
    updateAgeDays: latestUpdate ? daysBetween(latestUpdate, today) : null,
    updateStale: latestUpdate
      ? daysBetween(latestUpdate, today) > THRESHOLDS.updateStaleDays
      : true,
    thresholds: THRESHOLDS,
  };
};

/** The report as plain text, suitable as a GitHub issue body. */
export const toIssueBody = (result) => {
  if (result.verdict === 'unknown')
    return [
      'Een sitebrede medische beoordeling is niet vastgelegd. Dit bewijst niet of eerder een beoordeling heeft plaatsgevonden.',
      'Controleer per onderzoek de specifieke bronnen en laat de inhoud door een deskundige beoordelen.',
      'Leg alleen daadwerkelijk uitgevoerde controles vast; zie docs/onderzoeken-redactie.md.',
    ].join('\n');
  const lines = [
    `De klinische inhoud is ${result.ageDays} dagen niet inhoudelijk nagekeken.`,
    '',
    `- Laatste controle: \`${result.reviewed}\``,
    `- Laatste redactionele update: ${result.latestUpdate ?? '—'}`,
    `- Drempel: herzien na ${result.thresholds.reviewDueDays} dagen, verlopen na ${result.thresholds.overdueDays}`,
    '',
    'Wat te doen: lees de doses, wachttijden en leefregels opnieuw tegen de bronnen in',
    '`src/content/sources.ts`, werk bij wat verouderd is en zet daarna `CONTENT_REVIEWED`',
    'in `src/content/site.ts` op de datum van vandaag.',
    '',
    'Deze bot past die datum bewust niet zelf aan: een datum die zichzelf bijwerkt is',
    'geen controle.',
  ];
  if (result.futureDated) {
    lines.push('', '> Let op: `CONTENT_REVIEWED` ligt in de toekomst — dat is een typefout.');
  }
  return lines.join('\n');
};

/** The report as GitHub-flavoured Markdown, for `$GITHUB_STEP_SUMMARY`. */
export const toMarkdown = (result) => {
  const badge = {
    fresh: '✅ datum binnen termijn',
    due: '🟡 herziening nodig',
    overdue: '🔴 verlopen of ongeldige datum',
    unknown: '⚠️ niet vastgelegd',
  }[result.verdict];
  const lines = [
    '### Actualiteit van de inhoud',
    '',
    '| | |',
    '| --- | --- |',
    `| Sitebrede beoordeling | ${result.reviewed ? `\`${result.reviewed}\` (${result.ageDays} dagen geleden)` : 'Niet vastgelegd'} |`,
    `| Beoordeling | ${badge} |`,
    `| Laatste redactionele update | ${result.latestUpdate ?? '—'}${result.updateAgeDays !== null ? ` (${result.updateAgeDays} dagen)` : ''} |`,
    `| Drempels | herzien na ${result.thresholds.reviewDueDays} dagen, verlopen na ${result.thresholds.overdueDays} |`,
    '',
  ];
  if (result.futureDated) {
    lines.push(
      '> **Let op:** `CONTENT_REVIEWED` ligt in de toekomst. Dat is een typefout, geen recente controle.',
      ''
    );
  }
  if (result.verdict === 'unknown') {
    lines.push(
      'Geen sitebrede beoordeling vastgelegd. Dit bewijst niet of eerder een beoordeling heeft plaatsgevonden. Zie `docs/onderzoeken-redactie.md` voor beoordeling per onderzoek.',
      ''
    );
  } else if (result.verdict !== 'fresh') {
    lines.push(
      'De bot past deze datum bewust niet aan: alleen een mens kan doses, wachttijden en leefregels',
      'opnieuw tegen de bronnen leggen. Lees de inhoud na, werk bij wat verouderd is en zet daarna',
      '`CONTENT_REVIEWED` in `src/content/site.ts` op de datum van vandaag.',
      ''
    );
  }
  if (result.updateStale && result.verdict === 'fresh') {
    lines.push(
      `> De laatste redactionele update is ${result.updateAgeDays} dagen oud (drempel ${result.thresholds.updateStaleDays}).`,
      '> Geen fout — een kennisplatform mag rustig zijn — maar een goed moment om te kijken of er',
      '> nieuwe richtlijnen of inzichten zijn om te vermelden.',
      ''
    );
  }
  return lines.join('\n');
};

const main = () => {
  const json = process.argv.includes('--json');
  const issue = process.argv.includes('--issue');
  const site = readFileSync('src/content/site.ts', 'utf8');
  const library = readFileSync('src/content/library.ts', 'utf8');
  const reviewed = readReviewedDate(site);
  if (!/CONTENT_REVIEWED(?:\s*:\s*[^=]+)?\s*=\s*(?:null|'[^']+')/.test(site)) {
    console.error('Kon CONTENT_REVIEWED niet vinden in src/content/site.ts');
    process.exit(1);
  }
  const result = assess({
    reviewed,
    updates: readUpdateDates(library),
    today: new Date(),
  });

  if (json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (issue) {
    console.log(toIssueBody(result));
  } else {
    console.log(toMarkdown(result).replace(/^### /, ''));
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, toMarkdown(result));
  }

  // Exit codes as documented in the header. `due` is a warning, not a red build:
  // content review is a human task and CI should not cry wolf for months.
  if (issue || json) return;
  if (result.verdict === 'overdue' || result.verdict === 'unknown') process.exit(2);
  if (result.verdict === 'due') {
    console.log('::warning::Inhoudelijk nazicht is nodig (ouder dan 180 dagen).');
  }
};

// Only run when invoked directly, so tests can import the pure functions.
if (process.argv[1] && process.argv[1].endsWith('content-freshness.mjs')) main();
