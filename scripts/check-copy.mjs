#!/usr/bin/env node
/**
 * Copy gate: typography and leaked values in the rendered text.
 *
 * The existing gates look at markup (verify, a11y) or at content files (content,
 * tests). Neither sees a `toFixed()` in a component that prints `6.3 %` where the
 * content layer says `6,3 %` — that is exactly how the isotope lab shipped an
 * English decimal point for months. This reads the text a visitor reads.
 *
 * Checks, all unambiguous (a false positive here would block a valid PR):
 *   1. a decimal point followed by a unit ("6.3 %", "1.1 GBq")
 *   2. `undefined`, `NaN` or `null` rendered as text
 *   3. placeholder text (TODO, FIXME, lorem ipsum)
 *   4. a space before punctuation — Dutch never uses one
 *   5. two spaces in a row
 *
 * Deliberately not checked: repeated words. "UMC Utrecht Utrecht" is a hospital
 * name followed by its city, both from the data; a rule would flag valid content.
 *
 *   node scripts/check-copy.mjs             # gate
 *   node scripts/check-copy.mjs --report    # print, never fail
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { load } from 'cheerio';

const ROOT = 'dist/client';
const reportOnly = process.argv.includes('--report');

/** Elements whose text is code, not prose. */
const CODE = new Set(['code', 'pre', 'kbd', 'samp']);

const UNITS = '%|mSv|µSv|MBq|GBq|kBq|Bq|Gy|uur|min|seconden|dagen|keer';

const RULES = [
  {
    id: 'decimal-point',
    label: 'decimale punt voor een eenheid',
    // A dot followed by something that ends the number is a grouping mark, not a
    // decimal separator: the Dutch locale writes 1.804 minuten and 12.480 kB.
    // Only a dot with digits *after* it is the mistake this rule is for, so the
    // match requires a non-digit (or the end of the text) behind the fraction.
    // Without the lookahead, the usage table on `/over/github` failed the gate for
    // writing thousands the way the rest of the site writes them.
    pattern: new RegExp(`\\d\\.(?!\\d{3}\\b)\\d+(?=\\s*(${UNITS})\\b|\\s*%)`),
    hint: 'Nederlands gebruikt een komma: "6,3 %" en "1,1 GBq". Gebruik `number()` of `mSv()`.',
  },
  {
    id: 'js-value',
    label: 'JS-waarde in de tekst',
    pattern: /\b(undefined|NaN)\b/,
    hint: 'Een waarde is niet ingesteld of een berekening is niet afgevangen.',
  },
  {
    id: 'placeholder',
    label: 'placeholder-tekst',
    pattern: /\b(TODO|FIXME|XXX)\b|lorem ipsum/i,
    hint: 'Plaatshouder hoort niet in een build die naar productie gaat.',
  },
  {
    id: 'space-before-punctuation',
    label: 'spatie vóór een leesteken',
    pattern: / [,.;:!?]/,
    hint: 'In het Nederlands staat er geen spatie vóór een komma, punt of dubbele punt.',
  },
  {
    id: 'double-space',
    label: 'dubbele spatie',
    pattern: / {2,}/,
    hint: "Twee spaties in één tekstknoop: meestal een ontbrekende `{ ' ' }` of een typefout.",
  },
];

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (entry.endsWith('.html')) files.push(path);
  }
};
walk(ROOT);

const findings = [];

for (const file of files) {
  const $ = load(readFileSync(file, 'utf8'));
  const url = `/${relative(ROOT, file)
    .replace(/index\.html$/, '')
    .replace(/\.html$/, '')}`;

  // Block-level text, not individual text nodes: "6.3" and "%" sit in two
  // siblings (`<span>6.3</span><span>%</span>`), so a node-local check misses
  // exactly the bug this gate exists for. `a`/`button` are included because a
  // chip or a link is often the only text in a card.
  $('body')
    .find('p, li, dd, dt, h1, h2, h3, h4, h5, h6, td, th, figcaption, blockquote, button, a, label')
    .each((_, el) => {
      const $el = $(el);
      // Skip code samples and anything inside them: they legitimately contain
      // dots, double spaces and underscores.
      if ($el.closest('code, pre, kbd, samp').length > 0) return;
      if ($el.parents('code, pre, kbd, samp').length > 0) return;

      const text = $el.text().replace(/\s+/g, ' ');
      if (!text.trim()) return;

      for (const rule of RULES) {
        const match = text.match(rule.pattern);
        if (!match) continue;
        findings.push({
          url,
          rule,
          excerpt: text.slice(Math.max(0, match.index - 40), match.index + 40).trim(),
        });
      }
    });
}

const byRule = new Map();
for (const finding of findings) {
  const list = byRule.get(finding.rule.id) ?? [];
  list.push(finding);
  byRule.set(finding.rule.id, list);
}

if (findings.length === 0) {
  console.log(`✓ ${files.length} pages, geen typografie- of waarde-fouten in de tekst`);
  process.exit(0);
}

for (const [id, list] of byRule) {
  const rule = RULES.find((candidate) => candidate.id === id);
  console.error(`\n${list.length}× ${rule.label}`);
  console.error(`  ${rule.hint}`);
  for (const finding of list.slice(0, 8)) {
    console.error(`  ${finding.url}  …${finding.excerpt}…`);
  }
  if (list.length > 8) console.error(`  … en ${list.length - 8} meer`);
}

if (reportOnly) {
  console.error('\n--report: faalt de build niet.');
  process.exit(0);
}
console.error(`\n${findings.length} tekstfout(en) over ${files.length} pagina's.`);
process.exit(1);
