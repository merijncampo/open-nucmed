import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS, QUIZ_SESSION_LENGTH } from '../src/content/academy';
import {
  answerBias,
  answerPositions,
  buildSession,
  hashString,
  missedQuestions,
  mulberry32,
  shuffle,
  topicBreakdown,
  worstAnswerShare,
} from '../src/lib/quiz';

const session = (seed: number) => buildSession(QUIZ_QUESTIONS, QUIZ_SESSION_LENGTH, seed);

describe('deterministic randomness', () => {
  it('produces the same stream for the same seed, and different streams otherwise', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const c = mulberry32(43);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    expect([c(), c(), c()]).not.toEqual(first);
  });

  it('stays inside [0, 1)', () => {
    const random = mulberry32(7);
    for (let i = 0; i < 500; i++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('hashes deterministically and distinguishes similar strings', () => {
    expect(hashString('q1')).toBe(hashString('q1'));
    expect(hashString('q1')).not.toBe(hashString('q12'));
  });

  it('shuffles without mutating and without losing items', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const output = shuffle(input, mulberry32(3));
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...output].sort((x, y) => x - y)).toEqual(input);
  });
});

describe('buildSession', () => {
  it('draws the requested number of distinct questions', () => {
    const questions = session(1);
    expect(questions).toHaveLength(QUIZ_SESSION_LENGTH);
    expect(new Set(questions.map((q) => q.source.id)).size).toBe(QUIZ_SESSION_LENGTH);
  });

  it('is stable for a seed, so React does not reshuffle on render', () => {
    expect(session(5)).toEqual(session(5));
    expect(session(5).map((q) => q.source.id)).not.toEqual(session(6).map((q) => q.source.id));
  });

  it('keeps the answer pointing at the right text after shuffling', () => {
    for (const seed of [0, 1, 2, 3, 17, 999]) {
      for (const question of session(seed)) {
        const expected = question.source.options[question.source.answer];
        expect(question.options).toHaveLength(question.source.options.length);
        expect(question.options[question.answer]).toBe(expected);
        // No duplicates introduced by the shuffle.
        expect(new Set(question.options).size).toBe(question.options.length);
      }
    }
  });

  it('never returns more than the pool', () => {
    expect(buildSession(QUIZ_QUESTIONS, 999, 1)).toHaveLength(QUIZ_QUESTIONS.length);
    expect(buildSession(QUIZ_QUESTIONS, 0, 1)).toEqual([]);
    expect(buildSession(QUIZ_QUESTIONS, -3, 1)).toEqual([]);
    expect(buildSession(QUIZ_QUESTIONS, 2.5, 1)).toEqual([]);
  });

  it('spreads the correct answer across all positions instead of always B', () => {
    // The content file puts most answers at index 1; a quiz where "B" is
    // usually right can be beaten without knowing anything. Over many
    // sessions, the correct answer must appear in every position.
    const positions = new Map<number, number>();
    for (let seed = 0; seed < 200; seed++) {
      for (const position of answerPositions(session(seed))) {
        positions.set(position, (positions.get(position) ?? 0) + 1);
      }
    }
    const counts = [...positions.values()];
    expect(Math.min(...counts)).toBeGreaterThan(0);
    // No position may dominate: the most common is at most ~1,6x the least.
    expect(Math.max(...counts) / Math.min(...counts)).toBeLessThan(1.6);
  });
});

describe('content sanity', () => {
  it('does not let the pool be beaten by always picking the same letter', () => {
    // The raw content file is skewed towards index 1; the per-session shuffle
    // fixes what a reader sees, but a pool that is 90 % "B" is also a sign the
    // questions were not written with distractors in mind.
    expect(worstAnswerShare(QUIZ_QUESTIONS)).toBeLessThanOrEqual(0.6);
  });

  it('covers at least four topics, each with more than one question', () => {
    const topics = new Map<string, number>();
    for (const question of QUIZ_QUESTIONS) {
      topics.set(question.topic, (topics.get(question.topic) ?? 0) + 1);
    }
    expect(topics.size).toBeGreaterThanOrEqual(4);
    for (const [topic, count] of topics) {
      expect(count, topic).toBeGreaterThan(1);
    }
  });

  it('counts every answer position in a pool-wide bias table', () => {
    expect(answerBias(QUIZ_QUESTIONS).reduce((sum, count) => sum + count, 0)).toBe(
      QUIZ_QUESTIONS.length
    );
  });
});

describe('results', () => {
  const questions = session(9);

  it('scores a topic breakdown weakest first and counts every question once', () => {
    const answers = questions.map((question) =>
      // Answer the first half correctly, the rest wrong.
      questions.indexOf(question) % 2 === 0
        ? question.answer
        : (question.answer + 1) % question.options.length
    );
    const breakdown = topicBreakdown(questions, answers);
    expect(breakdown.reduce((sum, entry) => sum + entry.asked, 0)).toBe(questions.length);
    for (const entry of breakdown) {
      expect(entry.correct).toBeLessThanOrEqual(entry.asked);
      expect(entry.asked).toBeGreaterThan(0);
    }
    const ratios = breakdown.map((entry) => entry.correct / entry.asked);
    expect(ratios).toEqual([...ratios].sort((a, b) => a - b));
  });

  it('counts an unanswered question as asked but not correct', () => {
    const breakdown = topicBreakdown(
      questions,
      questions.map(() => null)
    );
    expect(breakdown.every((entry) => entry.correct === 0)).toBe(true);
    expect(breakdown.reduce((sum, entry) => sum + entry.asked, 0)).toBe(questions.length);
  });

  it('lists exactly the questions worth rereading', () => {
    const answers = questions.map((question, index) =>
      index < 3 ? question.answer : (question.answer + 1) % question.options.length
    );
    const missed = missedQuestions(questions, answers);
    expect(missed).toHaveLength(questions.length - 3);
    expect(missed.map((q) => q.source.id)).toEqual(questions.slice(3).map((q) => q.source.id));
  });

  it('does not list a blank answer as a miss to study', () => {
    // Blank means "not reached" (the reader left mid-session), not "wrong".
    expect(
      missedQuestions(
        questions,
        questions.map(() => null)
      )
    ).toEqual([]);
  });
});
