import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

/**
 * The typography gate has one rule that is easy to "simplify" into a false
 * positive: the decimal-point check.
 *
 * Dutch writes 6,3 % with a comma and 1.804 minuten with a dot, so `\d\.\d` on its
 * own matches both — and the usage table on `/over/github` prints four-figure
 * minute counts. The rule therefore requires digits after the dot that are not a
 * three-digit group. Without that lookahead the gate blocks a correct page, and
 * the tempting fix is to stop grouping thousands, which trades a real convention
 * for a green check.
 *
 * The expression is rebuilt from the script itself — the unit list and the pattern
 * are read out of `check-copy.mjs`, not restated here. A test that copies the
 * regex tests its own copy.
 */
describe('the copy gate', () => {
  const source = readFileSync('scripts/check-copy.mjs', 'utf8');
  const units = source.match(/const UNITS = '(.+?)';/)?.[1] ?? '';
  const pattern = source.match(/pattern: new RegExp\(`(.+?)`\)/)?.[1] ?? '';

  // In the template literal every backslash is doubled; one unescape gives the
  // text `new RegExp` actually receives.
  const body = pattern.replace(/\\\\/g, '\\').replace(/\$\{UNITS\}/g, units);
  const rule = new RegExp(body);

  it('reads a unit list out of the script', () => {
    // If the extraction breaks, the two tests below would pass vacuously.
    expect(units).toContain('mSv');
    expect(body).not.toContain('${UNITS}');
  });

  it('flags a decimal point before a unit', () => {
    expect(rule.test('6.3 %')).toBe(true);
    expect(rule.test('1.1 GBq')).toBe(true);
    expect(rule.test('1.8 min')).toBe(true);
    expect(rule.test('0.01 mSv')).toBe(true);
  });

  it('leaves a thousands separator alone', () => {
    expect(rule.test('1.804 min')).toBe(false);
    expect(rule.test('1.062 min')).toBe(false);
    expect(rule.test('2.000 minuten')).toBe(false);
  });
});
