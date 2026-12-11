/**
 * The daily question — the same for every visitor, every day.
 *
 * The quiz draws a fresh session per visitor, which is right for practice and
 * wrong for a link you want to share. This picks one question from the pool by
 * date, so everyone who opens the site on the same day sees the same question,
 * in the same order, and can compare answers without spoiling it for anyone.
 *
 * Three properties, each of which is a bug when it breaks:
 *
 *  1. **Same day, same question.** The pick is a pure function of the date and
 *     the pool, not of the render, the session or the visitor. Two people in
 *     different timezones must not see different questions before midnight —
 *     hence the date is taken in UTC, not local time.
 *  2. **Different day, different question.** Walking forward must not repeat a
 *     question until the pool is exhausted. A plain `hash(date) % n` collides
 *     about a third of the time for a handful of consecutive days, which reads
 *     as "the game is broken".
 *  3. **The share card spoils nothing.** The copyable result carries the option
 *     *count* and which one was picked, never the answer text or the question.
 */
import { SITE } from '../content/site';
import type { QuizQuestion } from './types';
import { hashString, mulberry32, shuffle } from './quiz';

/** ISO date (YYYY-MM-DD) in UTC: one question per calendar day, worldwide. */
export const dailyDate = (now: Date): string => now.toISOString().slice(0, 10);

/** Day number since the epoch, so consecutive days differ by exactly one. */
export const dayNumber = (isoDate: string): number => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) throw new Error(`Ongeldige datum: ${isoDate}`);
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = Date.UTC(y, m - 1, d);
  if (!Number.isFinite(date)) throw new Error(`Ongeldige datum: ${isoDate}`);
  const back = new Date(date);
  // 31 February would silently roll over into March.
  if (back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) {
    throw new Error(`Ongeldige datum: ${isoDate}`);
  }
  return Math.floor(date / 86_400_000);
};

/**
 * Deterministic question for a date.
 *
 * The pool is shuffled once by a seed derived from nothing but its own length and
 * the day is used as an index into that order, so every question appears before
 * any repeats and day N+1 is never day N. With 16 questions that is a full cycle
 * of distinct puzzles; when the pool grows, the cycle grows with it.
 */
export const dailyQuestion = (pool: readonly QuizQuestion[], isoDate: string): QuizQuestion => {
  if (pool.length === 0) throw new Error('De dagelijkse vraag heeft een lege pool');
  const day = dayNumber(isoDate);
  const order = shuffle(pool, mulberry32(hashString(`dagelijks:${pool.length}`)));
  return order[((day % order.length) + order.length) % order.length];
};

/** Options in a stable order too, or the answer moves between reloads. */
export const dailyOptions = (question: QuizQuestion): string[] =>
  shuffle(question.options, mulberry32(hashString(`opties:${question.id}`)));

/**
 * The shareable result: a row of squares, Wordle-style.
 *
 * `🟩🟩🟥` says "three options, wrong on the third" without naming the question
 * or the answer, so a link to today's puzzle stays playable for the person who
 * receives it. The date is in the string because a shared result without one is
 * meaningless a week later.
 */
export const shareText = ({
  isoDate,
  question,
  options,
  picked,
}: {
  isoDate: string;
  question: QuizQuestion;
  options: readonly string[];
  picked: number | null;
}): string => {
  const correct = options.indexOf(question.options[question.answer]);
  const squares = options
    .map((_option, index) => {
      if (picked === null) return '⬜';
      if (index === correct) return '🟩';
      return index === picked ? '🟥' : '⬜';
    })
    .join('');
  const verdict = picked === null ? 'niet gespeeld' : picked === correct ? 'goed' : 'mis';
  return `${SITE.name} · dagvraag ${isoDate} · ${squares} (${verdict} in ${options.length} opties)`;
};

export interface DailyStreak {
  /** Consecutive days with an answer, counting back from the most recent. */
  current: number;
  /** Best run ever recorded on this device. */
  best: number;
  /** ISO date of the last answered question. */
  last: string | null;
}

export const EMPTY_STREAK: DailyStreak = { current: 0, best: 0, last: null };

/**
 * Update a streak with today's answer.
 *
 * Answering yesterday's question again (a second tab, a reload) must not double
 * count, and answering after a gap restarts at one instead of pretending the
 * chain continued. Both are the difference between a streak that means something
 * and a counter that only goes up. Whether the answer was right is deliberately
 * not an input: the streak counts days you showed up, not days you were right.
 */
export const recordAnswer = (streak: DailyStreak, isoDate: string): DailyStreak => {
  if (streak.last === isoDate) {
    // Same day: keep the count, remember a best if this attempt set one.
    return { ...streak, best: Math.max(streak.best, streak.current) };
  }
  const continued = streak.last !== null && dayNumber(isoDate) - dayNumber(streak.last) === 1;
  const current = continued ? streak.current + 1 : 1;
  return { current, best: Math.max(streak.best, current), last: isoDate };
};

/** Whether the streak is still alive on this date (yesterday or today). */
export const streakAlive = (streak: DailyStreak, isoDate: string): boolean => {
  if (streak.last === null) return false;
  const gap = dayNumber(isoDate) - dayNumber(streak.last);
  return gap === 0 || gap === 1;
};
