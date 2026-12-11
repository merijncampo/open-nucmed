import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '../src/content/procedures';
import { dayPlan, formatRange, hasDayPlan, parseMinutes } from '../src/lib/day-plan';

/**
 * "Hoe lang duurt het?" is the question under every patient page, and the site
 * answered it with camera time only. These tests pin the parsing against the
 * strings that actually appear in the content (en dash ranges, "uur", "direct",
 * "n.v.t.") and against the ones that must be rejected rather than guessed.
 */
describe('parseMinutes', () => {
  it.each([
    ['20–30 min', { min: 20, max: 30 }],
    ['60 min', { min: 60, max: 60 }],
    ['3–6 uur', { min: 180, max: 360 }],
    ['2,5 uur', { min: 150, max: 150 }],
    ['1,5–2 uur', { min: 90, max: 120 }],
    ['10 tot 120 min', { min: 10, max: 120 }],
    ['20–40 min (twee opnamen)', { min: 20, max: 40 }],
    // A multiplication sign is not a range: "2 × 20 min" would read as 2 to 20.
    // The content states the summed camera time instead.
    ['2 × 20 min', { min: 2, max: 20 }],
    ['20-30 min', { min: 20, max: 30 }],
    // Two protocols in one cell: use the first, not the longest.
    ['20–30 min (Tc) / 4–24 uur (I)', { min: 20, max: 30 }],
  ])('reads %s', (text, expected) => {
    expect(parseMinutes(text)).toEqual(expected);
  });

  it('treats "direct" and "n.v.t." as no scheduled wait, not as unknown', () => {
    expect(parseMinutes('direct')).toEqual({ min: 0, max: 0 });
    expect(parseMinutes('n.v.t.')).toEqual({ min: 0, max: 0 });
    expect(parseMinutes('Direct tot 2 uur')).toEqual({ min: 0, max: 120 });
  });

  it('returns null instead of guessing when there is no number', () => {
    expect(parseMinutes('')).toBeNull();
    expect(parseMinutes('afhankelijk van de afdeling')).toBeNull();
  });

  it('never returns a range with min above max', () => {
    for (const text of ['90–20 min', '6–3 uur', '120 min – 10 min']) {
      const range = parseMinutes(text);
      expect(range).not.toBeNull();
      expect(range!.min).toBeLessThanOrEqual(range!.max);
    }
  });
});

describe('dayPlan', () => {
  it('adds the wait to the scan, using the extremes of both', () => {
    // A PSMA PET/CT: 60–120 min uptake, 20–30 min scan.
    expect(dayPlan('60–120 min', '20–30 min')).toEqual({
      total: { min: 80, max: 150 },
      planned: { min: 80, max: 150 },
      partial: false,
    });
  });

  it('does not understate a visit by adding minimum to minimum', () => {
    const plan = dayPlan('2–4 uur', '20–35 min');
    expect(plan!.total.min).toBe(140);
    expect(plan!.total.max).toBe(275);
  });

  it('reads each unit in a two-part protocol instead of the unit of the string', () => {
    // "15 min en 2 uur" is 15 minutes plus two hours, not fifteen hours.
    expect(dayPlan('15 min en 2 uur', '20 min')).toMatchObject({
      total: { min: 35, max: 140 },
    });
  });

  it('prefers the stated visit time over a sum that would be wrong by days', () => {
    const plan = dayPlan('3 uur en 7 dagen', 'twee korte bezoeken van 15 minuten', {
      min: 45,
      max: 60,
      note: 'twee bezoeken',
    });
    expect(plan).toMatchObject({ total: { min: 45, max: 60 }, multiVisit: true });
    expect(plan!.note).toBe('twee bezoeken');
  });

  it('flags a partial plan rather than inventing the missing half', () => {
    const plan = dayPlan('onbekend', '20–30 min');
    expect(plan).toMatchObject({ total: { min: 20, max: 30 }, partial: true });
    expect(dayPlan('onbekend', 'ook onbekend')).toBeNull();
  });

  it('produces a plan for every diagnostic procedure in the content', () => {
    const diagnostics = PROCEDURES.filter(hasDayPlan);
    expect(diagnostics.length).toBeGreaterThan(10);
    for (const procedure of diagnostics) {
      const plan = dayPlan(procedure.uptake, procedure.duration, procedure.visit);
      expect(plan, procedure.slug).not.toBeNull();
      expect(plan!.total.min, procedure.slug).toBeGreaterThan(0);
      expect(plan!.total.max, procedure.slug).toBeGreaterThanOrEqual(plan!.total.min);
      // Uptake plus scan is never a full day: a parse error that reads "6 uur"
      // as six minutes (or the reverse) shows up right here.
      expect(plan!.total.max, procedure.slug).toBeLessThan(10 * 60);
    }
  });
});

describe('hasDayPlan', () => {
  it('excludes therapy entries, which have no waiting room or camera slot', () => {
    const therapy = PROCEDURES.find((p) => p.modality === 'Therapie');
    expect(therapy).toBeDefined();
    expect(hasDayPlan(therapy!)).toBe(false);
    expect(hasDayPlan(PROCEDURES.find((p) => p.slug === 'botscan')!)).toBe(true);
  });
});

describe('formatRange', () => {
  it('rounds to what a patient can remember: half hours above 90 minutes', () => {
    expect(formatRange({ min: 80, max: 150 })).toBe('1,5 tot 2,5 uur');
    expect(formatRange({ min: 140, max: 275 })).toBe('2,5 tot 4,5 uur');
  });

  it('uses minutes below 90 and never mixes units in one phrase', () => {
    expect(formatRange({ min: 20, max: 30 })).toBe('20 tot 30 minuten');
    expect(formatRange({ min: 45, max: 60 })).toBe('45 tot 60 minuten');
    expect(formatRange({ min: 100, max: 100 })).toBe('1,5 uur');
  });

  it('collapses an equal range to a single value', () => {
    expect(formatRange({ min: 25, max: 25 })).toBe('25 minuten');
  });

  it('never renders a bare decimal point or an empty value', () => {
    for (const procedure of PROCEDURES.filter(hasDayPlan)) {
      const text = formatRange(
        dayPlan(procedure.uptake, procedure.duration, procedure.visit)!.total
      );
      expect(text).not.toMatch(/\d\.\d/);
      expect(text.trim().length).toBeGreaterThan(3);
      expect(text).not.toContain('NaN');
    }
  });
});
