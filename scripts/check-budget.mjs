#!/usr/bin/env node
/**
 * Performance budget for the first load.
 *
 * The one number that decides how fast this site feels is the gzipped weight of
 * what a visitor downloads before the first page is interactive: the entry chunk
 * plus the shared `site` chunk. Everything else is lazy (routes, the ⌘K index,
 * the map, the quiz).
 *
 * That budget is not decoration. The header used to import the whole content layer
 * to print "24 afdelingen", which put every procedure description in the entry
 * chunk: 39 kB gzip for a page that needs 18 kB. A budget catches that in CI,
 * where the diff does not show it.
 *
 *   node scripts/check-budget.mjs            # gate
 *   node scripts/check-budget.mjs --report   # print the table, never fail
 */
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const ASSETS = 'dist/client/assets';

/**
 * Gzipped kilobytes. Raise deliberately, in a commit that says why.
 *
 * `react` is listed separately on purpose: it is a third of the first load, but it
 * only changes when the framework does (and React 19 was declined on exactly this
 * number). Keeping it in the same table makes the "total" line mean what it says.
 */
const BUDGET = {
  react: 82,
  entry: 24,
  site: 4,
  css: 16,
  total: 120,
};

const reportOnly = process.argv.includes('--report');

const files = readdirSync(ASSETS).filter((f) => /\.(js|css)$/.test(f));
const size = (file) => gzipSync(readFileSync(join(ASSETS, file))).length;

const pick = (pattern) => {
  const match = files.filter((f) => pattern.test(f));
  if (match.length !== 1) {
    console.error(`expected exactly one asset matching ${pattern}, found ${match.length}`);
    process.exit(1);
  }
  return { file: match[0], bytes: size(match[0]) };
};

const react = pick(/^react-[\w-]+\.js$/);
const entry = pick(/^index-[\w-]+\.js$/);
const site = pick(/^site-[\w-]+\.js$/);
const css = pick(/^index-[\w-]+\.css$/);
const total = react.bytes + entry.bytes + site.bytes + css.bytes;

const rows = [
  ['react (vendor)', react, BUDGET.react],
  ['entry chunk', entry, BUDGET.entry],
  ['shared content', site, BUDGET.site],
  ['CSS', css, BUDGET.css],
];
const sumBudget = BUDGET.total;

const kb = (bytes) => (bytes / 1024).toFixed(1).replace('.', ',');
const over = [];

console.log('First load (gzip):');
for (const [label, asset, budget] of rows) {
  const ok = asset.bytes <= budget * 1024;
  console.log(
    `  ${ok ? '✓' : '✗'} ${label.padEnd(16)} ${kb(asset.bytes).padStart(6)} kB  (budget ${budget} kB)  ${asset.file}`
  );
  if (!ok) over.push(`${label}: ${kb(asset.bytes)} kB > ${budget} kB`);
}
const totalOk = total <= sumBudget * 1024;
console.log(
  `  ${totalOk ? '✓' : '✗'} ${'total'.padEnd(16)} ${kb(total).padStart(6)} kB  (budget ${sumBudget} kB)`
);
if (!totalOk) over.push(`total: ${kb(total)} kB > ${sumBudget} kB`);

if (over.length === 0) {
  console.log('\n✓ within budget');
  process.exit(0);
}

console.error(`\n${over.length} budget overrun(s):`);
for (const line of over) console.error(`  ${line}`);
console.error(
  '\nMost likely causes: a component in the shell (header, footer, layout) importing\n' +
    'a content module, or a barrel file re-exporting everything. Lazy-load it instead,\n' +
    'or raise the budget here — in a commit that explains why the page got heavier.'
);
process.exit(reportOnly ? 0 : 1);
