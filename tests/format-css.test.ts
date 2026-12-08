import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

/**
 * `format.ts` promises Dutch formatting. That promise lives in CSS too: browser
 * tabular numbers, hyphens and quotes each have their own typographic rule, and
 * a stray `'` inside a JSX string is the kind of detail that silently makes a
 * Dutch page look translated.
 *
 * These are guard rails, not a spell check.
 */
const read = (path: string) => readFileSync(path, 'utf8');

describe('typography', () => {
  it('never uses a straight apostrophe as a Dutch possessive in JSX text', () => {
    // "pagina's" is correct Dutch, but the typographic apostrophe is preferred.
    // Flag the combination of a straight quote glued to a letter inside JSX text.
    const files = ['src/pages/StatusPage.tsx', 'src/pages/AboutPage.tsx', 'src/pages/FaqPage.tsx'];
    for (const file of files) {
      const source = read(file);
      const text = source
        .split('\n')
        .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
        .join('\n');
      const matches = text.match(/[a-z]'[a-z]/gi) ?? [];
      // Ignore TypeScript/JSX delimiters: those are followed by punctuation, not letters.
      expect(
        matches.filter((m) => !/[sS]'[a-zA-Z]/.test(m)),
        file
      ).toEqual([]);
    }
  });

  it('does not render English decimal points inside Dutch copy', () => {
    const source = read('src/content/procedures.ts');
    // Doses are numbers in the content layer; only strings can leak "0.5 mSv".
    const suspicious = [...source.matchAll(/\d+\.\d+\s*mSv/g)].map((match) => match[0]);
    expect(suspicious).toEqual([]);
  });
});
