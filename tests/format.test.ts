import { describe, expect, it } from 'vitest';
import { mSv, number } from '../src/lib/format';

/**
 * The dose formatter is the one place where a wrong character reaches a patient:
 * "0.01 mSv" reads as an English site, "0,01" as a Dutch one, and "50,0" looks
 * like a lab value rather than a therapy dose. These cases are the contract.
 */
describe('mSv()', () => {
  it('uses a Dutch decimal comma', () => {
    expect(mSv(0.01)).toBe('0,01');
    expect(mSv(2.5)).toBe('2,5');
  });

  it('drops trailing zeros', () => {
    expect(mSv(6)).toBe('6');
    expect(mSv(6.0)).toBe('6');
    expect(mSv(0.5)).toBe('0,5');
    expect(mSv(0.3)).toBe('0,3');
  });

  it('rounds at the right precision per magnitude', () => {
    expect(mSv(0.001)).toBe('0');
    expect(mSv(0.014)).toBe('0,01');
    expect(mSv(4.24)).toBe('4,2');
    expect(mSv(4.25)).toBe('4,3');
    expect(mSv(4.26)).toBe('4,3');
    expect(mSv(9.99)).toBe('10');
    expect(mSv(50)).toBe('50');
    expect(mSv(49.6)).toBe('50');
  });

  it('formats every real dose in the content layer without an English separator', () => {
    const values = [4.2, 5.5, 6, 6.5, 1.8, 0.4, 50, 1.1, 4.5, 4, 0.3, 1.5, 0.5, 6.5, 0.01, 1.9];
    for (const value of values) {
      const text = mSv(value);
      expect(text).not.toContain('.');
      expect(text).toMatch(/^\d+(,\d{1,2})?$/);
    }
  });

  it('degrades to an em dash instead of NaN', () => {
    expect(mSv(Number.NaN)).toBe('—');
    expect(mSv(Number.POSITIVE_INFINITY)).toBe('—');
  });

  it('shows zero as a plain zero', () => {
    expect(mSv(0)).toBe('0');
  });
});

describe('number()', () => {
  it('formats with a Dutch comma and drops trailing zeros', () => {
    expect(number(6.25, 2)).toBe('6,25');
    expect(number(6.3, 2)).toBe('6,3');
    expect(number(4, 2)).toBe('4');
    expect(number(0.125, 2)).toBe('0,13');
    expect(number(Number.NaN, 1)).toBe('—');
  });
});
