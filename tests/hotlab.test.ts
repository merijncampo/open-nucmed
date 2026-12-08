import { describe, expect, it } from 'vitest';
import {
  availableFraction,
  ELUTION_EFFICIENCY,
  LABELLING_YIELD,
  runLabelling,
  tcDecayFraction,
  UNIT_DOSE_MBq,
} from '../src/lib/hotlab';

/**
 * The simulator teaches a technologist numbers they will check against their own
 * department. So the maths has to survive an argument: the half-life cases are
 * checked against values you can do in your head, the generator curve against the
 * 24-hour equilibrium that every protocol assumes, and the dose against an
 * order-of-magnitude sanity check (a 500 MBq pertechnetate dose is ~6,5 mSv; the
 * free fraction must add a small amount, never double it).
 */
const baseline = {
  generatorMBq: 25_000,
  grewHours: 24,
  elutionEfficiency: ELUTION_EFFICIENCY.typical,
  labellingYield: LABELLING_YIELD.typical,
  benchMinutes: 30,
};

describe('decay of 99mTc', () => {
  it('halves in 6,0067 hours', () => {
    expect(tcDecayFraction(6.0067 * 60)).toBeCloseTo(0.5, 3);
    expect(tcDecayFraction(0)).toBe(1);
    expect(tcDecayFraction(12.0134 * 60)).toBeCloseTo(0.25, 3);
  });
});

describe('generator in-growth', () => {
  it('is empty right after an elution and peaks at equilibrium', () => {
    expect(availableFraction(0)).toBe(0);
    expect(availableFraction(24)).toBeCloseTo(1, 2);
  });

  it('rises monotonically up to the equilibrium point', () => {
    const hours = [1, 2, 4, 6, 8, 12, 18, 24];
    const fractions = hours.map(availableFraction);
    for (let i = 1; i < fractions.length; i++) {
      expect(fractions[i]).toBeGreaterThan(fractions[i - 1]);
    }
  });

  it('matches the rule of thumb: about 87% after 12 hours', () => {
    // Technologists are taught "~87 % at 12 h" for a 99Mo/99mTc generator.
    expect(availableFraction(12) * 100).toBeGreaterThan(85);
    expect(availableFraction(12) * 100).toBeLessThan(89);
  });

  it('declines again as the 99Mo parent itself decays', () => {
    expect(availableFraction(48)).toBeLessThan(availableFraction(24));
  });

  it('treats nonsense input as empty rather than NaN', () => {
    expect(availableFraction(-1)).toBe(0);
    expect(availableFraction(Number.NaN)).toBe(0);
  });
});

describe('a labelling run', () => {
  it('produces a usable unit dose from a fully grown generator', () => {
    const run = runLabelling(baseline);
    expect(run.patientMBq).toBe(UNIT_DOSE_MBq);
    expect(run.purity).toBeCloseTo(LABELLING_YIELD.typical, 3);
    expect(run.findings.every((f) => f.level === 'ok')).toBe(true);
  });

  it('adds only a small extra dose when the labelling is good', () => {
    const run = runLabelling(baseline);
    expect(run.freeInDoseMBq).toBeCloseTo(20, 0); // 4 % of 500 MBq
    expect(run.extraDoseMSv).toBeGreaterThan(0.1);
    expect(run.extraDoseMSv).toBeLessThan(0.5);
  });

  it('flags a bad labelling and shows why it matters', () => {
    const run = runLabelling({ ...baseline, labellingYield: 0.6 });
    expect(run.purity).toBeCloseTo(0.6, 3);
    expect(run.extraDoseMSv).toBeGreaterThan(2);
    expect(run.findings.find((f) => f.id === 'purity')?.level).toBe('fail');
  });

  it('warns about eluting a generator that has not grown back', () => {
    const run = runLabelling({ ...baseline, grewHours: 3 });
    expect(run.availableFraction).toBeLessThan(0.5);
    expect(run.findings.find((f) => f.id === 'generator')?.level).toBe('fail');
    expect(run.elutedMBq).toBeLessThan(runLabelling(baseline).elutedMBq);
  });

  it('warns when the vial waits on the bench', () => {
    const run = runLabelling({ ...baseline, benchMinutes: 120 });
    // Two half-lives on the bench: 79 % of the activity is still there, but a
    // quarter of a working day is gone and the schedule is what suffers.
    expect(run.injectedMBq / run.boundMBq).toBeCloseTo(0.79, 2);
    expect(run.findings.find((f) => f.id === 'bench')?.level).toBe('warn');
  });

  it('never reports a negative or over-100 % purity', () => {
    for (const labellingYield of [0, 0.5, 0.95, 1]) {
      const run = runLabelling({ ...baseline, labellingYield });
      expect(run.purity).toBeGreaterThanOrEqual(0);
      expect(run.purity).toBeLessThanOrEqual(1);
      expect(run.extraDoseMSv).toBeGreaterThanOrEqual(0);
    }
  });

  it('survives a generator with no activity at all', () => {
    const run = runLabelling({ ...baseline, generatorMBq: 0 });
    expect(run.elutedMBq).toBe(0);
    expect(run.purity).toBe(0);
    expect(run.patientMBq).toBe(0);
    expect(Number.isFinite(run.extraDoseMSv)).toBe(true);
  });
});
