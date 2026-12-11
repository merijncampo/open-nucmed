// Verifies that every Tailwind utility used inside className expressions exists
// in the compiled stylesheet. Catches silent typos (e.g. `ease-swif`) that
// Tailwind simply drops without failing the build.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const cssFile = process.argv[2];
const css = readFileSync(cssFile, 'utf8');

// All selector text with CSS escapes removed, so `.hover\:bg-x` becomes `.hover:bg-x`.
const flat = css.split('\\').join('');

/**
 * Blank out comments, keeping the string length and the quotes intact.
 *
 * A comment inside a `className={...}` expression parses as a valid string
 * literal, so a sentence like "the design's entrance" uses an apostrophe that ends
 * the literal, and the words around it get checked as class names. That produced
 * two phantom failures ("entrance:", ":") from a comment that was correct Dutch.
 * Comments carry no classes, so they are removed before parsing.
 */
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1 ');
}

/** A token "exists" if a rule selects it, possibly with a pseudo-class after it. */
function exists(token) {
  let from = 0;
  const needle = '.' + token;
  for (;;) {
    const i = flat.indexOf(needle, from);
    if (i === -1) return false;
    const after = flat[i + needle.length];
    if (after === undefined || /[{,: >~+]/.test(after)) return true;
    from = i + 1;
  }
}

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?)$/.test(entry)) files.push(p);
  }
};
walk('src');

/** Extract raw className / class attribute expression text from a file. */
function extractClassExpressions(src) {
  const out = [];
  const re = /\bclassName\s*=/g;
  let match;
  while ((match = re.exec(src))) {
    let i = match.index + match[0].length;
    while (/\s/.test(src[i])) i++;
    const ch = src[i];
    if (ch === '"' || ch === "'") {
      const end = src.indexOf(ch, i + 1);
      if (end > i) out.push(src.slice(i + 1, end));
    } else if (ch === '{') {
      let depth = 0;
      let j = i;
      let quote = null;
      for (; j < src.length; j++) {
        const c = src[j];
        if (quote) {
          if (c === '\\') j++;
          else if (c === quote) quote = null;
          continue;
        }
        if (c === '"' || c === "'" || c === '`') quote = c;
        else if (c === '{') depth++;
        else if (c === '}') {
          depth--;
          if (depth === 0) break;
        }
      }
      out.push(src.slice(i, j + 1));
    }
  }
  return out;
}

const used = new Map(); // token -> Set(file)
for (const file of files) {
  const src = stripComments(readFileSync(file, 'utf8'));
  for (const expr of extractClassExpressions(src)) {
    // Collect string literals (single, double, template).
    for (const lit of expr.matchAll(
      /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"|`([^`\\]*(?:\\.[^`\\]*)*)`/g
    )) {
      const value = lit[1] ?? lit[2] ?? lit[3] ?? '';
      if (value.includes('${')) continue;
      for (const raw of value.split(/\s+/)) {
        const token = raw.trim().replace(/^!/, '');
        if (!token) continue;
        if (!/^[-a-zA-Z0-9[\].:/%#_(),!]+$/.test(token)) continue;
        if (!used.has(token)) used.set(token, new Set());
        used.get(token).add(file);
      }
    }
  }
}

const candidates = [...used.keys()].filter((t) => t.includes('-') || t.includes(':'));
const missing = candidates
  .filter((token) => {
    if (exists(token)) return false;
    // Arbitrary values are escaped in CSS in ways that are hard to compare; skip.
    if (token.includes('[') || (token.includes('/') && token.includes('['))) return false;
    return true;
  })
  .sort();

console.log(
  `${used.size} distinct class tokens, ${candidates.length} candidates checked against ${cssFile}`
);
if (missing.length === 0) {
  console.log('✓ every class token resolves in the compiled CSS');
  process.exit(0);
}
console.log(`\n✗ ${missing.length} tokens missing from compiled CSS:\n`);
for (const token of missing) {
  console.log('  ' + token.padEnd(34) + ' <- ' + [...used.get(token)].slice(0, 2).join(', '));
}
process.exit(1);
