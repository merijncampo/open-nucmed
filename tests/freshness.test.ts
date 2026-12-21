import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  THRESHOLDS,
  assess,
  daysBetween,
  parseIsoDate,
  readReviewedDate,
  readUpdateDates,
  toMarkdown,
} from '../scripts/content-freshness.mjs';

/**
 * The maintenance bot's only human-input job is to say when the clinical content
 * needs reading again. It must never guess, never round a date into "fresh", and
 * never fail because of a timezone.
 */

const iso = (value: string) => parseIsoDate(value)!;

describe('date parsing', () => {
  it('parses an ISO date as UTC midnight', () => {
    const date = iso('2026-12-06');
    expect(date.toISOString()).toBe('2026-12-06T00:00:00.000Z');
  });

  it('rejects dates that do not exist', () => {
    // `new Date('2026-02-31')` silently becomes 3 March; a review date that
    // nobody can point at is worse than a parse error.
    expect(parseIsoDate('2026-02-31')).toBeNull();
    expect(parseIsoDate('2026-13-01')).toBeNull();
    expect(parseIsoDate('06-12-2026')).toBeNull();
    expect(parseIsoDate('vandaag')).toBeNull();
  });

  it('counts whole days across a DST boundary', () => {
    // 29 March 2026 is the European DST switch: a 23-hour day. Dividing
    // timestamps without flooring gives 0.958 days and a review that never
    // becomes due on the day it should.
    expect(daysBetween(iso('2026-03-28'), iso('2026-03-30'))).toBe(2);
    expect(daysBetween(iso('2026-10-24'), iso('2026-10-26'))).toBe(2);
  });
});

describe('reading the content', () => {
  it('reports the absence of a documented site-wide review', () => {
    const reviewed = readReviewedDate(readFileSync('src/content/site.ts', 'utf8'));
    expect(reviewed).toBeNull();
  });

  it('finds every update date in the real library', () => {
    const dates = readUpdateDates(readFileSync('src/content/library.ts', 'utf8'));
    expect(dates.length).toBeGreaterThan(0);
    for (const date of dates) expect(parseIsoDate(date), date).not.toBeNull();
  });
});

describe('assessing freshness', () => {
  const today = iso('2026-12-06');

  it('never treats an undocumented review as fresh', () => {
    const result = assess({ reviewed: null, updates: [], today });
    expect(result.verdict).toBe('unknown');
    expect(result.ageDays).toBeNull();
    expect(toMarkdown(result)).toContain('Niet vastgelegd');
  });

  it('calls a recent review fresh', () => {
    const result = assess({ reviewed: '2026-12-06', updates: [], today });
    expect(result.verdict).toBe('fresh');
    expect(result.ageDays).toBe(0);
    expect(result.futureDated).toBe(false);
  });

  it('switches to "due" exactly after the threshold', () => {
    const atThreshold = new Date(today.getTime() - THRESHOLDS.reviewDueDays * 86_400_000);
    const past = new Date(today.getTime() - (THRESHOLDS.reviewDueDays + 1) * 86_400_000);
    expect(
      assess({ reviewed: atThreshold.toISOString().slice(0, 10), updates: [], today }).verdict
    ).toBe('fresh');
    expect(assess({ reviewed: past.toISOString().slice(0, 10), updates: [], today }).verdict).toBe(
      'due'
    );
  });

  it('switches to "overdue" exactly after the second threshold', () => {
    const past = new Date(today.getTime() - (THRESHOLDS.overdueDays + 1) * 86_400_000);
    expect(assess({ reviewed: past.toISOString().slice(0, 10), updates: [], today }).verdict).toBe(
      'overdue'
    );
  });

  it('flags a review date in the future instead of treating it as fresh', () => {
    const result = assess({ reviewed: '2027-06-01', updates: [], today });
    expect(result.futureDated).toBe(true);
    expect(result.verdict).toBe('overdue');
    expect(result.ageDays!).toBeLessThan(0);
    expect(toMarkdown(result)).toContain('ligt in de toekomst');
  });

  it('reports the newest update, not the first one listed', () => {
    const result = assess({
      reviewed: '2026-12-01',
      updates: ['2026-01-05', '2026-11-18', '2026-03-02'],
      today,
    });
    expect(result.latestUpdate).toBe('2026-11-18');
  });

  it('marks an update feed that stopped as stale, without failing the run', () => {
    const result = assess({ reviewed: '2026-12-01', updates: ['2026-01-01'], today });
    expect(result.updateStale).toBe(true);
    expect(result.verdict).toBe('fresh');
    expect(toMarkdown(result)).toContain('rustig zijn');
  });

  it('refuses to assess without a valid reference date', () => {
    expect(() =>
      assess({ reviewed: '2026-12-01', updates: [], today: new Date('nonsense') })
    ).toThrow();
    expect(() => assess({ reviewed: 'geen datum', updates: [], today })).toThrow(
      /CONTENT_REVIEWED/
    );
  });

  it('spells out the thresholds in the report, so a reader can disagree', () => {
    const md = toMarkdown(assess({ reviewed: '2025-01-01', updates: [], today }));
    expect(md).toContain(`${THRESHOLDS.reviewDueDays}`);
    expect(md).toContain(`${THRESHOLDS.overdueDays}`);
    expect(md).toContain('alleen een mens');
  });
});
