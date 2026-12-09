/**
 * Quiz logic, separated from the component so it can be tested.
 *
 * Two things here are easy to get wrong and invisible in a screenshot:
 *
 *  1. **Shuffling.** Drawing `n` of `k` questions must be a permutation, not a
 *     sample with repeats, and it must be deterministic per seed so React does
 *     not reshuffle on every render (which would change the question under the
 *     reader's cursor mid-answer).
 *  2. **Answer order.** The correct answer used to sit at a fixed index in the
 *     content file, so the same letter was right more often than chance — a quiz
 *     that can be beaten by always picking B measures nothing. Options are
 *     shuffled per question with a seed derived from the question and the session.
 */
import type { QuizQuestion } from './types';

/** Small, fast, deterministic PRNG. Not for cryptography — for reproducible UX. */
export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Stable 32-bit hash of a string, so a seed can come from a question id. */
export const hashString = (value: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** Fisher–Yates on a copy: the input array is never mutated. */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface SessionQuestion {
  /** The original question, for ids, topics and the explanation. */
  source: QuizQuestion;
  /** Options in this session's order. */
  options: string[];
  /** Index of the correct option *after* shuffling. */
  answer: number;
}

/**
 * Build one quiz session: `count` distinct questions, each with its options in
 * a deterministic, per-session order.
 */
export function buildSession(
  pool: readonly QuizQuestion[],
  count: number,
  seed: number
): SessionQuestion[] {
  if (!Number.isInteger(count) || count <= 0) return [];
  const picked = shuffle(pool, mulberry32(seed)).slice(0, Math.min(count, pool.length));

  return picked.map((question) => {
    const random = mulberry32(hashString(question.id) ^ (seed * 2654435761));
    // Remember where the right answer went before shuffling: the content index
    // is the source of truth, the shuffled index is what the reader clicks.
    const correctText = question.options[question.answer];
    const options = shuffle(question.options, random);
    return { source: question, options, answer: options.indexOf(correctText) };
  });
}

export interface TopicScore {
  topic: string;
  correct: number;
  asked: number;
}

/** Per-topic breakdown, so a result can say *what* to reread, not only a number. */
export function topicBreakdown(
  questions: readonly SessionQuestion[],
  answers: readonly (number | null)[]
): TopicScore[] {
  const byTopic = new Map<string, TopicScore>();
  questions.forEach((question, index) => {
    const entry = byTopic.get(question.source.topic) ?? {
      topic: question.source.topic,
      correct: 0,
      asked: 0,
    };
    entry.asked += 1;
    if (answers[index] === question.answer) entry.correct += 1;
    byTopic.set(question.source.topic, entry);
  });
  // Weakest first: the point of the breakdown is what to do next.
  return [...byTopic.values()].sort(
    (a, b) => a.correct / a.asked - b.correct / b.asked || a.topic.localeCompare(b.topic, 'nl')
  );
}

/** The questions worth rereading: everything answered wrong or left blank. */
export const missedQuestions = (
  questions: readonly SessionQuestion[],
  answers: readonly (number | null)[]
): SessionQuestion[] =>
  questions.filter(
    (question, index) => answers[index] !== null && answers[index] !== question.answer
  );

/** Where the correct answer sat among the options, for the spread test. */
export const answerPositions = (questions: readonly SessionQuestion[]): number[] =>
  questions.map((question) => question.answer);

/**
 * Sanity of the *content*, not of the shuffle: the pool must not be beatable by
 * always picking the same letter, and it must cover more than one topic.
 *
 * This lives here (and is exercised by tests/quiz.test.ts) rather than in the
 * authoring file, because it is a property of the whole pool: a single question
 * with the answer at index 1 is fine, twelve of them are not.
 */
export const answerBias = (pool: readonly QuizQuestion[]): number[] => {
  const counts = new Array<number>(Math.max(...pool.map((q) => q.options.length), 0)).fill(0);
  for (const question of pool) counts[question.answer] += 1;
  return counts;
};

/** Largest share of the pool that shares one answer position (1 = all of them). */
export const worstAnswerShare = (pool: readonly QuizQuestion[]): number => {
  if (pool.length === 0) return 0;
  return Math.max(...answerBias(pool)) / pool.length;
};
