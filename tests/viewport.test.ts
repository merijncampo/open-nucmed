import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WINDOW,
  HOT_THRESHOLD,
  rampLookup,
  windowLevel,
  type Window,
} from '../src/lib/viewport';
import { SCINTIGRAM_RAMPS } from '../src/lib/palette';

/**
 * A viewer that lies about its window is worse than no viewer: the learner
 * concludes that a lesion is cold when they simply clipped the top of the range.
 * These tests pin the three modes to the behaviour a PACS shows.
 */
const linear = (lower: number, upper: number): Window => ({
  ...DEFAULT_WINDOW,
  mode: 'linear',
  lower,
  upper,
});

describe('window/level', () => {
  it('auto maps the full range to black..white', () => {
    expect(windowLevel(0, 100, DEFAULT_WINDOW)).toBe(0);
    expect(windowLevel(50, 100, DEFAULT_WINDOW)).toBe(0.5);
    expect(windowLevel(100, 100, DEFAULT_WINDOW)).toBe(1);
  });

  it('linear clips outside the window and stretches inside it', () => {
    const window = linear(0.2, 0.8);
    expect(windowLevel(0.1, 1, window)).toBe(0);
    expect(windowLevel(0.2, 1, window)).toBe(0);
    expect(windowLevel(0.5, 1, window)).toBeCloseTo(0.5, 5);
    expect(windowLevel(0.8, 1, window)).toBe(1);
    expect(windowLevel(1, 1, window)).toBe(1);
  });

  it('percent shows the top slice of the range (the bone-scan view)', () => {
    const percent = (value: number): Window => ({
      ...DEFAULT_WINDOW,
      mode: 'percent',
      percent: value,
    });
    // 50 % means "anything at half the maximum is already white".
    expect(windowLevel(0.25, 1, percent(50))).toBeCloseTo(0.5, 5);
    expect(windowLevel(0.5, 1, percent(50))).toBe(1);
    // A lower percentage throws away the low counts and shows only the hottest.
    expect(windowLevel(0.25, 1, percent(25))).toBe(1);
  });

  it('never divides by zero when the bounds cross', () => {
    expect(windowLevel(0.5, 1, linear(0.9, 0.1))).toBeGreaterThanOrEqual(0);
    expect(windowLevel(0.5, 1, linear(0.9, 0.1))).toBeLessThanOrEqual(1);
    expect(Number.isFinite(windowLevel(0.5, 1, linear(0.5, 0.5)))).toBe(true);
  });

  it('treats an empty viewport as black instead of NaN', () => {
    expect(windowLevel(10, 0, DEFAULT_WINDOW)).toBe(0);
    expect(windowLevel(Number.NaN, 100, DEFAULT_WINDOW)).toBe(0);
  });

  it('keeps negative counts black', () => {
    expect(windowLevel(-5, 100, DEFAULT_WINDOW)).toBe(0);
  });
});

describe('colour ramp', () => {
  it('picks the first colour at black and the last at white', () => {
    const ramp = SCINTIGRAM_RAMPS.hotmetal;
    expect(rampLookup(ramp, 0)).toBe(ramp[0]);
    expect(rampLookup(ramp, 1)).toBe(ramp.at(-1));
  });

  it('never indexes outside the ramp', () => {
    const ramp = SCINTIGRAM_RAMPS.grey;
    expect(rampLookup(ramp, -1)).toBe(ramp[0]);
    expect(rampLookup(ramp, 42)).toBe(ramp.at(-1));
  });

  it('treats "hot" as the top of the visible range', () => {
    expect(HOT_THRESHOLD).toBeGreaterThan(0.5);
    expect(HOT_THRESHOLD).toBeLessThan(1);
  });
});
