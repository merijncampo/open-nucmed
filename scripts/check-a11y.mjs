#!/usr/bin/env node
/**
 * Accessibility gate: axe-core over every prerendered page.
 *
 * Why a static audit and not a browser: the pages are prerendered HTML, so the
 * accessibility tree exists before a single byte of JavaScript runs. Running axe
 * on that markup catches the failures a reader actually meets — an empty
 * `aria-label`, a `<dl>` in the wrong order, a heading that skips a level — and it
 * does so in three seconds, without Playwright or a headless Chromium.
 *
 * Scope: selected axe rules tagged WCAG 2.2 A/AA, not a complete accessibility audit. Any
 * violation fails the build; `--report` only prints. Colour contrast is excluded
 * because jsdom cannot compute it (`scripts/contrast.mjs` measures the palette
 * against every text token instead).
 *
 *   node scripts/check-a11y.mjs            # gate: exit 1 on any violation
 *   node scripts/check-a11y.mjs --report   # list, never fail
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

const ROOT = 'dist/client';
const reportOnly = process.argv.includes('--report');

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** jsdom cannot measure layout, so contrast and target size are out of scope. */
const SKIP = new Set(['color-contrast', 'target-size']);

const pages = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (entry.endsWith('.html')) pages.push(path);
  }
};
walk(ROOT);

const failures = [];
let checks = 0;

for (const file of pages.sort()) {
  const url = `/${relative(ROOT, file)
    .replace(/index\.html$/, '')
    .replace(/\.html$/, '')}`;
  // `outside-only` lets us inject axe into the page without executing any of the
  // site's own scripts — the audit must describe the prerendered HTML.
  const dom = new JSDOM(readFileSync(file, 'utf8'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  dom.window.eval(axe.source);

  const result = await dom.window.axe.run(dom.window.document, {
    runOnly: { type: 'tag', values: TAGS },
    rules: Object.fromEntries([...SKIP].map((id) => [id, { enabled: false }])),
  });

  checks += result.passes.length;
  for (const violation of result.violations) {
    failures.push({
      url,
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((n) => n.html.slice(0, 180)),
    });
  }
  dom.window.close();
}

const unique = new Map();
for (const failure of failures) {
  const key = `${failure.id}::${failure.url}`;
  if (!unique.has(key)) unique.set(key, failure);
}

if (unique.size === 0) {
  console.log(`✓ ${pages.length} pages audited, ${checks} accessibility checks passed`);
  process.exit(0);
}

console.error(`\n${unique.size} accessibility violation(s) on ${pages.length} audited pages:`);
for (const failure of unique.values()) {
  console.error(`\n  ${failure.id} (${failure.impact}) — ${failure.url}`);
  console.error(`    ${failure.help}`);
  for (const node of failure.nodes) console.error(`    ${node}`);
}

if (reportOnly) {
  console.error('\n--report: not failing the build.');
  process.exit(0);
}
console.error(
  '\nSelected automated accessibility checks failed; manual and browser testing remain necessary.'
);
process.exit(1);
