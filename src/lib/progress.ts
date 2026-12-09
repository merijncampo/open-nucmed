/**
 * The learner's own progress, in one place.
 *
 * Everything here is stored in `localStorage` on the visitor's device — there is
 * no account, no server and nothing to leak. That is a deliberate product
 * decision (see /privacy), but it has a consequence for the code: the values are
 * untrusted input. A reader can open devtools, an old build left a different
 * question count behind, and a half-written entry is possible. So every read is
 * parsed and validated, never cast, and a broken entry degrades to "no progress"
 * instead of crashing the page.
 *
 * The keys live together because three different screens read them (academy,
 * quiz, cases); spelling one of them wrong would silently lose a reader's work.
 */

export const STORAGE_KEYS = {
  academy: 'onm-academy-done',
  cases: 'onm-saved-cases',
  quiz: 'onm-quiz-progress',
  preparation: 'onm-prep-checklist',
} as const;

export interface QuizProgress {
  seed: number;
  step: number;
  answers: (number | null)[];
  finished: boolean;
  runs: number;
  /** Best score in correct answers, or null when no session has finished yet. */
  best: number | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** A stored quiz session, or `null` when it does not fit the current question count. */
export function parseQuizProgress(raw: unknown, questionCount: number): QuizProgress | null {
  if (!isRecord(raw)) return null;
  const answers = raw.answers;
  if (!Array.isArray(answers) || answers.length !== questionCount) return null;

  const validAnswers = answers.map((answer) =>
    typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 ? answer : null
  );

  const step = typeof raw.step === 'number' && Number.isInteger(raw.step) ? raw.step : 0;
  const seed =
    typeof raw.seed === 'number' && Number.isInteger(raw.seed) && raw.seed >= 0 ? raw.seed : 0;
  const runs = typeof raw.runs === 'number' && raw.runs >= 0 ? Math.floor(raw.runs) : 0;
  const best =
    typeof raw.best === 'number' && raw.best >= 0 && raw.best <= questionCount
      ? Math.floor(raw.best)
      : null;

  return {
    seed,
    step: Math.min(Math.max(step, 0), Math.max(questionCount - 1, 0)),
    answers: validAnswers,
    finished: raw.finished === true,
    runs,
    best,
  };
}

export interface QuizSummary {
  answered: number;
  total: number;
  percent: number;
  best: number | null;
  runs: number;
  finished: boolean;
  /** True when there is something to continue, as opposed to nothing or a fresh start. */
  resumable: boolean;
}

export function quizSummary(progress: QuizProgress | null, total: number): QuizSummary | null {
  if (!progress || total <= 0) return null;
  const answered = progress.answers.filter((answer) => answer !== null).length;
  return {
    answered,
    total,
    percent: Math.round((answered / total) * 100),
    best: progress.best,
    runs: progress.runs,
    finished: progress.finished,
    resumable: !progress.finished && answered > 0,
  };
}

export interface AcademySummary {
  completed: number;
  total: number;
  percent: number;
}

/** How many of the known modules are ticked off, ignoring stale ids. */
export function academySummary(done: unknown, moduleIds: readonly string[]): AcademySummary {
  const ticked = new Set(Array.isArray(done) ? done.filter((id) => typeof id === 'string') : []);
  const completed = moduleIds.filter((id) => ticked.has(id)).length;
  return {
    completed,
    total: moduleIds.length,
    percent: moduleIds.length === 0 ? 0 : Math.round((completed / moduleIds.length) * 100),
  };
}

/** Saved case ids that still exist in the library (a removed case must not linger). */
export function savedCases(saved: unknown, knownIds: readonly string[]): string[] {
  if (!Array.isArray(saved)) return [];
  const known = new Set(knownIds);
  return [...new Set(saved.filter((id): id is string => typeof id === 'string' && known.has(id)))];
}

/**
 * The preparation checklist, keyed per procedure (`slug:item`).
 *
 * A stale key for a procedure that no longer exists is harmless, but an entry
 * for a procedure that *does* exist and changed its checklist is not: the
 * reader would see items ticked that are no longer on their list. So the
 * summary counts only the ids the current checklist actually contains.
 */
export function checklistProgress(
  checked: unknown,
  slug: string,
  itemIds: readonly string[]
): { done: number; total: number; percent: number } {
  const record = isRecord(checked) ? checked : {};
  const done = itemIds.filter((id) => record[`${slug}:${id}`] === true).length;
  return {
    done,
    total: itemIds.length,
    percent: itemIds.length === 0 ? 0 : Math.round((done / itemIds.length) * 100),
  };
}
