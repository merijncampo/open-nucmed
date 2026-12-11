import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '../src/content/procedures';
import { parseMinutes } from '../src/lib/day-plan';
import {
  buildTimeline,
  formatDuration,
  formatDurationRange,
  hasTimeline,
  withClockTimes,
} from '../src/lib/timeline';

const bySlug = (slug: string) => PROCEDURES.find((p) => p.slug === slug)!;

describe('timeline', () => {
  it('gives every single-visit procedure a timeline, and none to therapy or two-day studies', () => {
    for (const procedure of PROCEDURES) {
      const timeline = buildTimeline(procedure);
      if (procedure.modality === 'Therapie' || procedure.visit) {
        // Therapy has no camera slot; a study spread over two visits has no
        // single arrival clock to count from.
        expect(timeline, procedure.slug).toBeNull();
      } else {
        expect(timeline, procedure.slug).not.toBeNull();
      }
    }
    expect(hasTimeline(bySlug('schildklier-ablatie'))).toBe(false);
    expect(hasTimeline(bySlug('sehcat'))).toBe(false);
  });

  it('lays the steps end to end, in a readable order', () => {
    const timeline = buildTimeline(bySlug('fdg-pet-ct'))!;
    expect(timeline.steps.map((step) => step.id)).toEqual([
      'aankomst',
      'injectie',
      'wachten',
      'scan',
      'vertrek',
    ]);
    // Each step starts when the previous one can be finished — earliest and
    // latest — so the uncertainty accumulates instead of being averaged away.
    timeline.steps.forEach((step, index) => {
      if (index === 0) return;
      const previous = timeline.steps[index - 1];
      expect(step.start.min, step.id).toBe(previous.start.min + previous.span.min);
      expect(step.start.max, step.id).toBe(previous.start.max + previous.span.max);
    });
  });

  it('never ends before it starts and never reports a negative step', () => {
    for (const procedure of PROCEDURES) {
      const timeline = buildTimeline(procedure);
      if (!timeline) continue;
      expect(timeline.total.max, procedure.slug).toBeGreaterThanOrEqual(timeline.total.min);
      expect(timeline.total.min, procedure.slug).toBeGreaterThan(0);
      for (const step of timeline.steps) {
        expect(step.span.min, `${procedure.slug}:${step.id}`).toBeGreaterThanOrEqual(0);
        expect(step.span.max, `${procedure.slug}:${step.id}`).toBeGreaterThanOrEqual(step.span.min);
      }
    }
  });

  it('agrees with the day plan instead of contradicting it by an hour', () => {
    // The timeline adds intake and routine overhead on purpose; what it must not
    // do is disagree about the two content fields themselves.
    for (const procedure of PROCEDURES) {
      const timeline = buildTimeline(procedure);
      if (!timeline) continue;
      const scan = timeline.steps.find((step) => step.id === 'scan')!;
      expect(scan.span, procedure.slug).toEqual(parseMinutes(procedure.duration));
      const wait = timeline.steps.find((step) => step.id === 'wachten');
      if (wait) {
        const uptake = parseMinutes(procedure.uptake)!;
        expect(wait.span, procedure.slug).toEqual(uptake);
      }
    }
  });

  it('keeps a long uptake visible instead of hiding it in the total', () => {
    const boneScan = buildTimeline(bySlug('botscan'))!;
    const wait = boneScan.steps.find((step) => step.id === 'wachten')!;
    // 2–4 hours of waiting is the honest headline for this procedure.
    expect(wait.span).toEqual({ min: 120, max: 240 });
    expect(boneScan.total.max).toBeGreaterThanOrEqual(240);
  });

  it('has a wait step only when there is something to wait for', () => {
    const noWait = buildTimeline(bySlug('botmassa'))!;
    const wait = noWait.steps.find((step) => step.id === 'wachten');
    // "direct" uptake: no waiting step at all, rather than a 0-minute one.
    expect(wait).toBeUndefined();
  });

  it('marks the injection as an estimate and nothing else', () => {
    for (const procedure of PROCEDURES) {
      const timeline = buildTimeline(procedure);
      if (!timeline) continue;
      const estimated = timeline.steps.filter((step) => step.estimated).map((s) => s.id);
      expect(estimated, procedure.slug).toEqual(['injectie']);
      expect(timeline.hasEstimates).toBe(true);
    }
  });

  it('formats durations without a decimal point and without "1 tot 3 uur"', () => {
    expect(formatDuration(45)).toBe('45 minuten');
    expect(formatDuration(60)).toBe('1 uur');
    expect(formatDuration(80)).toBe('1 uur en 20 minuten');
    expect(formatDuration(150)).toBe('2 uur en 30 minuten');
    expect(formatDurationRange({ min: 60, max: 180 })).toBe('1 uur tot 3 uur');
    expect(formatDurationRange({ min: 20, max: 30 })).toBe('20 minuten tot 30 minuten');
    expect(formatDurationRange({ min: 30, max: 30 })).toBe('30 minuten');
    for (const text of [
      formatDuration(75),
      formatDurationRange({ min: 45, max: 95 }),
      formatDurationRange({ min: 120, max: 275 }),
    ]) {
      expect(text).not.toMatch(/\d[.,]\d/);
    }
  });

  it('turns fixed moments into clock times and leaves a real wait unclocked', () => {
    const timeline = buildTimeline(bySlug('fdg-pet-ct'))!;
    const { steps, leave } = withClockTimes(timeline, { hour: 9, minute: 0 });
    expect(steps[0].from).toBe('09:00');
    expect(steps[0].to).toBe('09:10');
    // The injection is a fixed five minutes.
    expect(steps[1].from).toBe('09:10');
    // A single-value uptake ("60 min") does get a clock time …
    const scan = steps.find((step) => step.id === 'scan')!;
    expect(scan.from).toBe('10:15');
    // Leaving is a range, because the wait was.
    expect(leave.from).toMatch(/^\d{2}:\d{2}$/);
    expect(leave.to).toMatch(/^\d{2}:\d{2}$/);
    expect(leave.from).not.toBe(leave.to);
  });

  it('wraps over midnight without producing 25:10', () => {
    const timeline = buildTimeline(bySlug('fdg-pet-ct'))!;
    const { steps, leave } = withClockTimes(timeline, { hour: 23, minute: 45 });
    expect(steps[0].from).toBe('23:45');
    expect(steps[1].from).toBe('23:55');
    for (const value of [leave.from, leave.to, ...steps.flatMap((s) => [s.from, s.to])]) {
      if (!value) continue;
      expect(value).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
    }
  });

  it('leaves the scan unclocked when the wait itself is a range', () => {
    const timeline = buildTimeline(bySlug('botscan'))!; // 2–4 uur opname
    const { steps } = withClockTimes(timeline, { hour: 9, minute: 0 });
    const scan = steps.find((step) => step.id === 'scan')!;
    // 09:15 + 2–4 hours: printing one time here would be a guess as a schedule.
    expect(scan.from).toBeUndefined();
    expect(steps.find((step) => step.id === 'wachten')?.from).toBe('09:15');
  });

  it('never promises a single departure time after a wide wait', () => {
    const boneScan = buildTimeline(bySlug('botscan'))!;
    const { leave } = withClockTimes(boneScan, { hour: 9, minute: 0 });
    expect(leave.from).not.toBe(leave.to);
  });

  it('formats every diagnostic procedure into something a patient can plan', () => {
    for (const procedure of PROCEDURES) {
      const timeline = buildTimeline(procedure);
      if (!timeline) continue;
      const label = formatDurationRange(timeline.total);
      expect(label, procedure.slug).toMatch(/minuten|uur/);
      expect(label, procedure.slug).not.toMatch(/NaN|Infinity|undefined/);
      // Nobody spends more than a working day in a nuclear medicine department
      // for a diagnostic scan; a larger number means a parsing bug.
      expect(timeline.total.max, procedure.slug).toBeLessThan(10 * 60);
    }
  });
});
