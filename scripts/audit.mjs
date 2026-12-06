import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = [];
const walk = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e)) files.push(p);
  }
};
walk('src');
const src = files.map((f) => ({ f, s: readFileSync(f, 'utf8') }));

const report = (title, rows) => {
  console.log(`\n## ${title} (${rows.length})`);
  rows.slice(0, 40).forEach((r) => console.log('   ' + r));
};

// 1. Exported symbols that are never imported anywhere
const exportRe = /export (?:const|function|class|interface|type|enum) (\w+)/g;
const unusedExports = [];
for (const { f, s } of src) {
  for (const m of s.matchAll(exportRe)) {
    const name = m[1];
    const others = src.filter((o) => o.f !== f);
    const used = others.some((o) => new RegExp(`\\b${name}\\b`).test(o.s));
    if (!used && !f.endsWith('main.tsx') && !f.endsWith('App.tsx')) unusedExports.push(`${name}  (${f})`);
  }
}
report('exported but never imported', unusedExports);

// 2. classNames built with cn() that include a redundant `group` etc.
// 3. Dialogs / overlays without aria-modal
const a11y = [];
for (const { f, s } of src) {
  const dialogs = s.match(/role="dialog"/g)?.length ?? 0;
  const ariaModal = s.match(/aria-modal/g)?.length ?? 0;
  if (dialogs > ariaModal) a11y.push(`${f}: ${dialogs} dialogs, ${ariaModal} aria-modal`);
  if (/<img /.test(s) && !/alt=/.test(s)) a11y.push(`${f}: <img> without alt`);
  if (/<button(?![^>]*(aria-label|aria-labelledby))[^>]*>\s*<(svg|[A-Z]\w*)[^>]*\/?>\s*<\/button>/.test(s))
    a11y.push(`${f}: icon-only button possibly missing aria-label`);
  const h1 = s.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 > 1) a11y.push(`${f}: ${h1} <h1> elements`);
}
report('accessibility signals', a11y);

// 4. Hardcoded hex colours in TSX (should be tokens)
const hexes = new Map();
for (const { f, s } of src) {
  for (const m of s.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
    if (!hexes.has(m[0])) hexes.set(m[0], new Set());
    hexes.get(m[0]).add(f);
  }
}
report('hardcoded hex colours', [...hexes].map(([h, fs]) => `${h}  ${[...fs].join(', ')}`));

// 5. TODO / FIXME / placeholder code
const todos = [];
for (const { f, s } of src) {
  const lines = s.split('\n');
  lines.forEach((l, i) => {
    if (/\b(TODO|FIXME|XXX|HACK|placeholder text|lorem)\b/i.test(l)) todos.push(`${f}:${i + 1}  ${l.trim().slice(0, 90)}`);
  });
}
report('todos / placeholders', todos);

// 6. Largest files (possible god components)
const sizes = src.map(({ f, s }) => [f, s.split('\n').length]).sort((a, b) => b[1] - a[1]);
report('largest files (lines)', sizes.slice(0, 8).map(([f, n]) => `${String(n).padStart(5)}  ${f}`));
