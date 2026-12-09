import { describe, expect, it } from 'vitest';
import {
  academySummary,
  checklistProgress,
  parseQuizProgress,
  quizSummary,
  savedCases,
  STORAGE_KEYS,
} from '../src/lib/progress';

const session = (overrides: Partial<Record<string, unknown>> = {}) => ({
  seed: 3,
  step: 2,
  answers: [0, 2, 1, null, null, null, null, null],
  finished: false,
  runs: 2,
  best: 6,
  ...overrides,
});

describe('parseQuizProgress', () => {
  it('reads a valid session', () => {
    const parsed = parseQuizProgress(session(), 8);
    expect(parsed).toEqual({
      seed: 3,
      step: 2,
      answers: [0, 2, 1, null, null, null, null, null],
      finished: false,
      runs: 2,
      best: 6,
    });
  });

  it('rejects a session from a build with a different question count', () => {
    // The old entry is not "wrong", it is just not this quiz. Starting fresh is
    // better than answering question 9 of 8.
    expect(parseQuizProgress(session(), 10)).toBeNull();
    expect(parseQuizProgress({ ...session(), answers: [] }, 8)).toBeNull();
  });

  it('rejects non-objects and missing answers instead of throwing', () => {
    for (const raw of [null, undefined, 'x', 42, [], {}, { answers: 'nope' }]) {
      expect(parseQuizProgress(raw, 8)).toBeNull();
    }
  });

  it('coerces junk fields to safe defaults rather than trusting them', () => {
    const parsed = parseQuizProgress(
      {
        seed: -5,
        step: 99,
        answers: ['a', 3, 1.5, null, null, null, null, null],
        finished: 'yes',
        runs: -1,
        best: 99,
      },
      8
    );
    expect(parsed).not.toBeNull();
    expect(parsed!.seed).toBe(0);
    expect(parsed!.step).toBe(7); // clamped to the last question
    expect(parsed!.answers).toEqual([null, 3, null, null, null, null, null, null]);
    expect(parsed!.finished).toBe(false);
    expect(parsed!.runs).toBe(0);
    expect(parsed!.best).toBeNull(); // outside 0..8
  });
});

describe('quizSummary', () => {
  it('describes a session in progress as resumable', () => {
    const summary = quizSummary(parseQuizProgress(session(), 8), 8);
    expect(summary).toMatchObject({
      answered: 3,
      total: 8,
      percent: 38,
      resumable: true,
      runs: 2,
    });
  });

  it('does not offer to resume nothing or a finished session', () => {
    expect(
      quizSummary(parseQuizProgress(session({ answers: Array(8).fill(null) }), 8), 8)
    ).toMatchObject({ answered: 0, resumable: false });
    expect(quizSummary(parseQuizProgress(session({ finished: true }), 8), 8)).toMatchObject({
      resumable: false,
      finished: true,
    });
    expect(quizSummary(null, 8)).toBeNull();
    expect(quizSummary(parseQuizProgress(session(), 8), 0)).toBeNull();
  });
});

describe('academySummary', () => {
  it('counts only modules that still exist', () => {
    const summary = academySummary(
      ['mod-fysica', 'mod-verwijderd', 42],
      ['mod-fysica', 'mod-hotlab', 'mod-interpretatie', 'mod-veiligheid']
    );
    expect(summary).toEqual({ completed: 1, total: 4, percent: 25 });
  });

  it('survives a value that is not a list at all', () => {
    expect(academySummary('kapot', ['a', 'b'])).toEqual({ completed: 0, total: 2, percent: 0 });
    expect(academySummary(null, [])).toEqual({ completed: 0, total: 0, percent: 0 });
  });
});

describe('savedCases', () => {
  it('drops unknown ids and duplicates', () => {
    expect(savedCases(['case-001', 'case-001', 'case-999', 7], ['case-001', 'case-002'])).toEqual([
      'case-001',
    ]);
  });

  it('returns an empty list for junk instead of throwing', () => {
    expect(savedCases({ length: 1 }, ['case-001'])).toEqual([]);
    expect(savedCases(undefined, ['case-001'])).toEqual([]);
  });
});

describe('checklistProgress', () => {
  it('counts only ticked items of the current checklist', () => {
    const checked = { 'botscan:drink': true, 'botscan:blaas': false, 'pet:drink': true };
    expect(checklistProgress(checked, 'botscan', ['drink', 'blaas'])).toEqual({
      done: 1,
      total: 2,
      percent: 50,
    });
  });

  it("ignores another procedure's ticks and junk values", () => {
    expect(checklistProgress({ 'pet:drink': true }, 'botscan', ['drink'])).toEqual({
      done: 0,
      total: 1,
      percent: 0,
    });
    expect(checklistProgress(null, 'botscan', ['drink'])).toEqual({
      done: 0,
      total: 1,
      percent: 0,
    });
    expect(checklistProgress({ 'botscan:drink': 'ja' }, 'botscan', ['drink']).done).toBe(0);
  });
});

describe('storage keys', () => {
  it('keeps the three screens on distinct, stable keys', () => {
    const keys = Object.values(STORAGE_KEYS);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) expect(key.startsWith('onm-')).toBe(true);
  });
});
