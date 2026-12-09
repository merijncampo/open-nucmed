import { describe, expect, it } from 'vitest';
import { THERAPIES } from '../src/content/therapies';
import {
  RULE_SCENARIOS,
  addDays,
  daysBetween,
  longDate,
  remainingLabel,
  ruleWindow,
  scenarioById,
  scenarioForTherapy,
  stricterAdvice,
  therapyOptions,
} from '../src/lib/household';

const TODAY = '2026-12-06';

describe('household rules', () => {
  it('has three scenarios with an ordered window', () => {
    expect(RULE_SCENARIOS.map((scenario) => scenario.id)).toEqual([
      'diagnostisch',
      'therapie-laag',
      'therapie-hoog',
    ]);
    for (const scenario of RULE_SCENARIOS) {
      expect(scenario.days.min, scenario.id).toBeLessThanOrEqual(scenario.days.max);
      expect(scenario.rules.length, scenario.id).toBeGreaterThanOrEqual(3);
      expect(scenario.stricterWith.length, scenario.id).toBeGreaterThan(0);
    }
  });

  it('counts dates without timezone drift', () => {
    expect(daysBetween('2026-12-06', '2026-12-06')).toBe(0);
    expect(daysBetween('2026-12-06', '2026-12-13')).toBe(7);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    // A summer/wintertime boundary must not produce 6.96 days.
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
    expect(longDate('2026-12-14')).toBe('14 december 2026');
  });

  it('uses the upper bound of the window, never the lower', () => {
    // "3 tot 7 dagen" must end on day 7. Ending on day 3 is the one mistake that
    // matters: it tells a patient the restrictions are over while they are not.
    const low = ruleWindow('therapie-laag', '2026-12-01', '2026-12-04');
    expect(low.until).toBe('2026-12-08');
    expect(low.untilLabel).toBe('8 december 2026');
    expect(low.active).toBe(true);
    expect(low.remaining).toBe(4);
  });

  it('closes the window exactly on the last day and keeps it closed after', () => {
    const lastDay = ruleWindow('therapie-laag', '2026-12-01', '2026-12-08');
    expect(lastDay.remaining).toBe(0);
    expect(lastDay.active).toBe(false);
    expect(remainingLabel(lastDay)).toBe('de periode is voorbij');
    const later = ruleWindow('therapie-laag', '2026-12-01', '2027-01-20');
    expect(later.remaining).toBe(0);
    expect(later.active).toBe(false);
  });

  it('says "vandaag de laatste dag" only on the day before the end', () => {
    const penultimate = ruleWindow('therapie-laag', '2026-12-01', '2026-12-07');
    expect(penultimate.remaining).toBe(1);
    expect(remainingLabel(penultimate)).toBe('vandaag de laatste dag');
    expect(remainingLabel(ruleWindow('therapie-laag', '2026-12-01', '2026-12-05'))).toBe(
      'nog 3 dagen'
    );
  });

  it('treats a future date as not started rather than as expired', () => {
    const future = ruleWindow('therapie-hoog', '2027-01-10', TODAY);
    expect(future.active).toBe(false);
    expect(future.until).toBe('2027-01-24');
    expect(future.remaining).toBe(14);
  });

  it('maps every published therapy to a scenario', () => {
    for (const therapy of THERAPIES) {
      const scenario = scenarioForTherapy(therapy);
      expect(['therapie-laag', 'therapie-hoog'], therapy.slug).toContain(scenario);
    }
    const options = therapyOptions();
    expect(options.length).toBe(THERAPIES.length);
    expect(new Set(options.map((option) => option.slug)).size).toBe(THERAPIES.length);
  });

  it('gives a diagnostic study a same-day window, not a week of rules', () => {
    const diagnostic = ruleWindow('diagnostisch', '2026-12-06', '2026-12-06');
    expect(diagnostic.until).toBe('2026-12-07');
    expect(remainingLabel(diagnostic)).toBe('vandaag de laatste dag');
    expect(scenarioById('diagnostisch').days.max).toBe(1);
  });

  it('adds advice only for the situations that were chosen', () => {
    expect(stricterAdvice('therapie-hoog', [])).toEqual([]);
    const withChild = stricterAdvice('therapie-hoog', ['kinderen onder 12 in huis']);
    expect(withChild).toHaveLength(1);
    expect(withChild[0]).toMatch(/tillen/i);

    // A diagnostic study gets softer wording than a therapy: the advice is about
    // the first hours, not about the first days.
    const diagnostic = stricterAdvice('diagnostisch', ['kinderen onder 12 in huis']);
    expect(diagnostic[0]).toMatch(/uren/i);
    expect(diagnostic[0]).not.toMatch(/dagen/i);
  });

  it('never leaves a chosen situation without advice', () => {
    for (const scenario of RULE_SCENARIOS) {
      for (const situation of scenario.stricterWith) {
        // The labels in the UI must match the keys the advice function knows,
        // or a checkbox silently does nothing.
        const advice = stricterAdvice(scenario.id, [situation]);
        expect(advice.length, `${scenario.id}:${situation}`).toBeGreaterThan(0);
      }
    }
  });
});
