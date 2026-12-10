import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { QUIZ_QUESTIONS } from '../src/content/academy';
import {
  EMPTY_STREAK,
  dailyDate,
  dailyOptions,
  dailyQuestion,
  dayNumber,
  recordAnswer,
  shareText,
  streakAlive,
  type DailyStreak,
} from '../src/lib/daily';

/**
 * The daily question is a small feature with three ways to be subtly wrong:
 * a different question per visitor, the same question two days running, or a
 * share card that gives the answer away. Each has a test.
 */

const POOL = QUIZ_QUESTIONS;
const days = (count: number, from = '2026-12-06') => {
  const start = dayNumber(from);
  return Array.from({ length: count }, (_, i) => {
    const date = new Date((start + i) * 86_400_000);
    return date.toISOString().slice(0, 10);
  });
};

describe('the date', () => {
  it("is UTC, so two timezones agree on which question is today's", () => {
    // 23:30 in Amsterdam on 6 December is still 22:30 UTC on the 6th; 00:30 local
    // on the 7th is 23:30 UTC on the 6th. Both must resolve to the same day.
    const lateEvening = new Date('2026-12-06T22:30:00Z');
    const afterMidnightLocal = new Date('2026-12-06T23:30:00Z');
    expect(dailyDate(lateEvening)).toBe('2026-12-06');
    expect(dailyDate(afterMidnightLocal)).toBe('2026-12-06');
  });

  it('rejects dates that do not exist', () => {
    expect(() => dayNumber('2026-02-31')).toThrow();
    expect(() => dayNumber('vandaag')).toThrow();
  });
});

describe('the question of the day', () => {
  it('gives the same question to everyone on the same day', () => {
    // Two independent calls, as two visitors would do it.
    expect(dailyQuestion(POOL, '2026-12-06').id).toBe(dailyQuestion(POOL, '2026-12-06').id);
  });

  it('never repeats a question until the pool is exhausted', () => {
    // `hash(date) % n` collides for a third of consecutive days, which reads as
    // "the game is broken". A full cycle must contain every question once.
    const cycle = days(POOL.length).map((date) => dailyQuestion(POOL, date).id);
    expect(new Set(cycle).size).toBe(POOL.length);
  });

  it('starts a new cycle after the pool is exhausted', () => {
    // The order is a permutation indexed by day number modulo its length, so the
    // day after a full cycle is the first of the next one — not a repeat of
    // yesterday and not a hole.
    const first = days(POOL.length);
    const tomorrow = new Date((dayNumber(first[0]) + POOL.length) * 86_400_000)
      .toISOString()
      .slice(0, 10);
    expect(dailyQuestion(POOL, tomorrow).id).toBe(dailyQuestion(POOL, first[0]).id);
    expect(dailyQuestion(POOL, first[first.length - 1]).id).not.toBe(
      dailyQuestion(POOL, first[0]).id
    );
  });

  it('keeps the options in a stable order, or the answer moves between reloads', () => {
    const question = dailyQuestion(POOL, '2026-12-06');
    expect(dailyOptions(question)).toEqual(dailyOptions(question));
    expect([...dailyOptions(question)].sort()).toEqual([...question.options].sort());
  });

  it('refuses to answer from an empty pool', () => {
    expect(() => dailyQuestion([], '2026-12-06')).toThrow(/lege pool/);
  });
});

describe('the share card', () => {
  const question = dailyQuestion(POOL, '2026-12-06');
  const options = dailyOptions(question);
  const correct = options.indexOf(question.options[question.answer]);

  it('shows squares, not the answer', () => {
    const text = shareText({ isoDate: '2026-12-06', question, options, picked: 0 });
    expect(text).toContain('2026-12-06');
    expect(text.split('🟩').length - 1).toBe(1);
    // Nothing from the question or the answer text may leak into a shared line.
    expect(text).not.toContain(question.question);
    for (const option of question.options) expect(text).not.toContain(option);
  });

  it('marks a wrong pick distinctly from the right one', () => {
    const wrong = correct === 0 ? 1 : 0;
    const text = shareText({ isoDate: '2026-12-06', question, options, picked: wrong });
    expect(text).toContain('🟥');
    expect(text).toContain('🟩');
    expect(text).toContain('mis');
  });

  it('says so when the question was not played yet', () => {
    const text = shareText({ isoDate: '2026-12-06', question, options, picked: null });
    expect(text).toContain('niet gespeeld');
    expect(text).not.toContain('🟥');
  });
});

describe('the streak', () => {
  it('starts at one on the first answer', () => {
    expect(recordAnswer(EMPTY_STREAK, '2026-12-06')).toEqual({
      current: 1,
      best: 1,
      last: '2026-12-06',
    });
  });

  it('continues on the next day', () => {
    let streak = recordAnswer(EMPTY_STREAK, '2026-12-06');
    streak = recordAnswer(streak, '2026-12-07');
    expect(streak).toMatchObject({ current: 2, best: 2, last: '2026-12-07' });
  });

  it('does not count the same day twice', () => {
    // A reload, a second tab, a double click: the chain must not inflate.
    let streak = recordAnswer(EMPTY_STREAK, '2026-12-06');
    streak = recordAnswer(streak, '2026-12-06');
    expect(streak.current).toBe(1);
  });

  it('restarts after a gap instead of pretending the chain continued', () => {
    let streak = recordAnswer(EMPTY_STREAK, '2026-12-06');
    streak = recordAnswer(streak, '2026-12-07');
    streak = recordAnswer(streak, '2026-12-10');
    expect(streak).toMatchObject({ current: 1, best: 2, last: '2026-12-10' });
  });

  it('keeps the best run across a restart', () => {
    let streak: DailyStreak = { current: 5, best: 5, last: '2026-12-01' };
    streak = recordAnswer(streak, '2026-12-20');
    expect(streak).toMatchObject({ current: 1, best: 5 });
  });

  it('counts a streak as alive today and yesterday, not before', () => {
    const streak: DailyStreak = { current: 3, best: 3, last: '2026-12-06' };
    expect(streakAlive(streak, '2026-12-06')).toBe(true);
    expect(streakAlive(streak, '2026-12-07')).toBe(true);
    expect(streakAlive(streak, '2026-12-08')).toBe(false);
    expect(streakAlive(EMPTY_STREAK, '2026-12-06')).toBe(false);
  });
});

describe('the page itself', () => {
  const page = readFileSync('src/pages/DailyPage.tsx', 'utf8');

  it('keeps the answer out of the accessible name before it is played', () => {
    // The options are plain buttons whose only state is `aria-pressed`; the
    // correct/incorrect icons appear after answering, so a screen reader is not
    // told the answer by a class name either.
    expect(page).toContain('aria-pressed={isPicked}');
    expect(page).toContain('aria-live="polite"');
  });

  it('refreshes the build date on the client, or a static page shows yesterday', () => {
    // The page is prerendered once and served for weeks; a date captured at render
    // time is the build date, not today's. Without this the HTML after midnight UTC
    // still shows the previous question — and hydration replaces it with a
    // different one, which is a visible flash.
    expect(page).toContain('setToday(dailyDate(new Date()))');
    expect(page).toContain('useEffect');
    expect(page).toContain('stale');
  });

  it('never sends the answer to a server', () => {
    // No fetch, no beacon: the answer and the streak stay in localStorage.
    expect(page).not.toMatch(/fetch\(|sendBeacon|XMLHttpRequest/);
  });
});
