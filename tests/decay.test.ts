import { describe, expect, it } from 'vitest';
import {
  decayFraction,
  formatActivity,
  formatDuration,
  halfLivesElapsed,
  TIME_PRESETS,
} from '../src/lib/decay';
import { RADIONUCLIDES } from '../src/content/radionuclides';

/**
 * The isotope lab is used to *teach* decay, so the numbers have to be right:
 * 10 half-lives leaves 0,1 %, a 99mTc generator is milked within a day, and the
 * labels on screen must match the physics the visitor can check by hand.
 */
describe('decayFraction()', () => {
  it('halves per half-life', () => {
    expect(decayFraction(3600, 0)).toBe(1);
    expect(decayFraction(3600, 3600)).toBeCloseTo(0.5, 12);
    expect(decayFraction(3600, 7200)).toBeCloseTo(0.25, 12);
    expect(decayFraction(3600, 36000)).toBeCloseTo(0.5 ** 10, 12);
  });

  it('leaves less than 0,1 % after ten half-lives', () => {
    expect(decayFraction(3600, 36000)).toBeLessThan(0.001);
  });

  it('is monotonically decreasing', () => {
    let previous = 1;
    for (let seconds = 0; seconds <= 86400; seconds += 600) {
      const next = decayFraction(6.0067 * 3600, seconds);
      expect(next).toBeLessThanOrEqual(previous);
      previous = next;
    }
  });
});

describe('halfLivesElapsed()', () => {
  it('counts half-lives', () => {
    expect(halfLivesElapsed(600, 1800)).toBe(3);
  });
});

describe('formatDuration()', () => {
  it('uses Dutch units and a decimal comma', () => {
    expect(formatDuration(30)).toBe('30 s');
    expect(formatDuration(600)).toBe('10 min');
    expect(formatDuration(3600)).toBe('1 uur');
    expect(formatDuration(5400)).toBe('1,5 uur');
    expect(formatDuration(8.02 * 86400)).toBe('8 dagen');
    expect(formatDuration(3600 * 24 * 90)).toBe('3 maanden');
  });

  it('never returns an English decimal point or NaN', () => {
    for (const seconds of [0, 1, 89, 90, 3599, 5400, 86399, 172800, 1e7]) {
      const text = formatDuration(seconds);
      expect(text).not.toContain('.');
      expect(text).not.toContain('NaN');
    }
  });

  it('handles non-positive and non-finite input', () => {
    expect(formatDuration(0)).toBe('0 s');
    expect(formatDuration(-5)).toBe('0 s');
    expect(formatDuration(Number.NaN)).toBe('0 s');
  });
});

describe('formatActivity()', () => {
  it('picks a readable unit', () => {
    expect(formatActivity(3.7e9)).toEqual({ value: '3,70', unit: 'GBq' });
    expect(formatActivity(740e6)).toEqual({ value: '740,0', unit: 'MBq' });
    expect(formatActivity(4e5)).toEqual({ value: '400,0', unit: 'kBq' });
    expect(formatActivity(500)).toEqual({ value: '500', unit: 'Bq' });
  });

  it('degrades gracefully', () => {
    expect(formatActivity(Number.NaN)).toEqual({ value: '—', unit: '' });
  });
});

describe('time presets', () => {
  it('are strictly increasing and expressed in seconds', () => {
    for (let i = 1; i < TIME_PRESETS.length; i++) {
      expect(TIME_PRESETS[i].seconds).toBeGreaterThan(TIME_PRESETS[i - 1].seconds);
    }
    expect(TIME_PRESETS[0].seconds).toBe(3600);
  });
});

describe('radionuclide table', () => {
  it('has physically plausible half-lives for the nuclides we claim to cover', () => {
    const byId = Object.fromEntries(RADIONUCLIDES.map((nuclide) => [nuclide.id, nuclide]));
    // Values from NUBASE/ENSDF, expressed in seconds; a typo in an order of
    // magnitude is exactly the kind of error a content reviewer would miss.
    expect(byId['tc99m'].halfLifeSeconds).toBeCloseTo(6.0067 * 3600, 0);
    expect(byId['f18'].halfLifeSeconds).toBeCloseTo(109.77 * 60, 0);
    expect(byId['ga68'].halfLifeSeconds).toBeCloseTo(67.71 * 60, 0);
    expect(byId['i131'].halfLifeSeconds).toBeCloseTo(8.02 * 86400, 0);
    expect(byId['lu177'].halfLifeSeconds).toBeCloseTo(6.647 * 86400, 0);
    expect(byId['ra223'].halfLifeSeconds).toBeCloseTo(11.43 * 86400, 0);
    expect(byId['rb82'].halfLifeSeconds).toBe(75);
  });

  it('keeps the printed label in the same ballpark as the numeric value', () => {
    // Catches the classic failure: the number is edited, the label is not.
    for (const nuclide of RADIONUCLIDES) {
      const numbers = nuclide.halfLifeLabel.match(/\d+(?:[.,]\d+)?/g) ?? [];
      expect(numbers.length).toBeGreaterThan(0);
      const labelValue = Number(numbers[0]!.replace(',', '.'));
      expect(labelValue).toBeGreaterThan(0);

      const label = nuclide.halfLifeLabel;
      const seconds = /seconde|seconden/.test(label)
        ? labelValue
        : /min/.test(label)
          ? labelValue * 60
          : /uur/.test(label)
            ? labelValue * 3600
            : /dag/.test(label)
              ? labelValue * 86400
              : null;
      expect(seconds, `unparsable label: ${label}`).not.toBeNull();
      // The label is rounded to three significant digits.
      expect(Math.abs(seconds! - nuclide.halfLifeSeconds) / nuclide.halfLifeSeconds).toBeLessThan(
        0.005
      );
    }
  });
});
