import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  History,
  Lightbulb,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { QUIZ_QUESTIONS, QUIZ_SESSION_LENGTH } from '../content/academy';
import { usePersistentState } from '../lib/hooks';
import { parseQuizProgress, STORAGE_KEYS } from '../lib/progress';
import {
  buildSession,
  missedQuestions,
  topicBreakdown,
  type SessionQuestion,
  type TopicScore,
} from '../lib/quiz';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

/** One session draws this many questions from the pool (see content/academy.ts). */
const QUESTION_COUNT = QUIZ_SESSION_LENGTH;

export function QuizPage() {
  const [seed, setSeed] = useState(0);
  // Selection and per-session option order live in src/lib/quiz.ts: deterministic
  // per seed, and the correct answer is shuffled across the positions instead of
  // always sitting where the content file put it.
  const questions = useMemo(() => buildSession(QUIZ_QUESTIONS, QUESTION_COUNT, seed), [seed]);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUESTION_COUNT).fill(null));
  const [finished, setFinished] = useState(false);
  // The server render always starts at question 1 with nothing answered; the
  // "here is where you left off" note appears only after the effect below has
  // actually restored a session, so the prerendered HTML and the first client
  // render still match.
  const [restored, setRestored] = useState(false);

  // Progress, kept in this browser only (same storage as the academy checklist).
  // A session is worth resuming; a score without its questions is worthless, so
  // the seed travels with the answers and the option order stays reproducible.
  const [progress, setProgress] = usePersistentState<{
    seed: number;
    step: number;
    answers: (number | null)[];
    finished: boolean;
    runs: number;
    best: number | null;
  }>(STORAGE_KEYS.quiz, {
    seed: 0,
    step: 0,
    answers: Array(QUESTION_COUNT).fill(null),
    finished: false,
    runs: 0,
    best: null,
  });

  // Hydrate once from storage. Comparing the shape keeps a stale entry (from an
  // older question count) from breaking the session.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (hydrated) return;
    setHydrated(true);
    // Validated, not cast: the entry is reader-editable storage, and an old build
    // may have written a different question count.
    const stored = parseQuizProgress(progress, QUESTION_COUNT);
    if (!stored) return;
    setSeed(stored.seed);
    setStep(stored.step);
    setAnswers(stored.answers);
    setFinished(stored.finished);
    if (progress.step > 0 || progress.answers.some((answer) => answer !== null)) {
      setRestored(true);
    }
  }, [hydrated, progress, QUESTION_COUNT]);

  useSeo({
    title: 'Kennisquiz nucleaire geneeskunde',
    description:
      'Test uw kennis over stralingsfysica, traceropname, veiligheid en radionuclidetherapie met uitleg per antwoord.',
    path: '/academie/quiz',
  });

  const current = questions[step];
  const answered = answers[step];
  const score = answers.reduce<number>(
    (acc, answer, index) => (answer !== null && answer === questions[index].answer ? acc + 1 : acc),
    0
  );
  const breakdown = topicBreakdown(questions, answers);
  const missed = missedQuestions(questions, answers);

  // Persist progress on every change, but only after hydration — otherwise the
  // first render would overwrite a session the reader left open yesterday.
  useEffect(() => {
    if (!hydrated) return;
    const done = answers.every((answer) => answer !== null);
    setProgress((previous) => ({
      seed,
      step,
      answers,
      finished: finished && done,
      runs: previous.runs,
      best: previous.best,
    }));
  }, [hydrated, seed, step, answers, finished, setProgress]);

  // A finished session updates the run counter and the personal best exactly
  // once per completion, not once per render.
  const recorded = useRef<number | null>(null);
  useEffect(() => {
    if (!finished || recorded.current === seed) return;
    recorded.current = seed;
    setProgress((previous) => ({
      ...previous,
      runs: previous.runs + 1,
      best: previous.best === null ? score : Math.max(previous.best, score),
    }));
  }, [finished, seed, score, setProgress]);

  const select = (option: number) => {
    if (answered !== null) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = option;
      return next;
    });
  };

  const restart = () => {
    setRestored(false);
    setSeed((currentSeed) => currentSeed + 1);
    setStep(0);
    setAnswers(Array(QUESTION_COUNT).fill(null));
    setFinished(false);
  };

  return (
    <>
      <PageHeader
        eyebrow="Academie · Toets"
        title="Kennis"
        accent="quiz"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Kennisquiz' }]}
        description={`${QUESTION_COUNT} vragen over fysica, interpretatie, veiligheid en therapie. Directe uitleg bij elk antwoord — zo leert u van een fout.`}
        meta={
          <>
            <span className="chip-jade">{QUESTION_COUNT} vragen</span>
            <span className="chip">directe uitleg</span>
            <span className="chip">geen account</span>
            {progress.runs > 0 && (
              <span className="chip-cobalt">
                beste score {progress.best} / {QUESTION_COUNT} · {progress.runs}{' '}
                {progress.runs === 1 ? 'ronde' : 'rondes'}
              </span>
            )}
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          {finished ? (
            <ResultCard
              score={score}
              total={QUESTION_COUNT}
              breakdown={breakdown}
              missed={missed}
              best={progress.best}
              runs={progress.runs}
              onRestart={restart}
            />
          ) : (
            <>
              {restored && (
                <p className="mb-4 flex items-start gap-2 rounded-2xl border border-cobalt-200/70 bg-cobalt-50/50 px-4 py-3 text-xs leading-relaxed text-cobalt-900">
                  <History size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Je gaat verder waar je gebleven was — vraag {step + 1}. Je voortgang staat
                    alleen in deze browser.{' '}
                    <button
                      type="button"
                      onClick={restart}
                      className="font-semibold underline decoration-cobalt-300 underline-offset-2"
                    >
                      Opnieuw beginnen
                    </button>
                  </span>
                </p>
              )}

              {/* Progress */}
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between font-mono text-2xs uppercase tracking-[0.12em] text-ink-400">
                  <span>
                    Vraag {step + 1} / {QUESTION_COUNT}
                  </span>
                  <span>{current.source.topic}</span>
                </div>
                <div
                  className="flex gap-1"
                  role="progressbar"
                  aria-label="Voortgang van de quiz"
                  aria-valuenow={step + 1}
                  aria-valuemin={1}
                  aria-valuemax={QUESTION_COUNT}
                  aria-valuetext={`vraag ${step + 1} van ${QUESTION_COUNT}`}
                >
                  {questions.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1.5 flex-1 rounded-full transition-colors duration-300',
                        i < step
                          ? answers[i] === questions[i].answer
                            ? 'bg-jade-500'
                            : 'bg-ember-400'
                          : i === step
                            ? 'bg-ink-950'
                            : 'bg-ink-100'
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft sm:p-8">
                <h2
                  id="quiz-question"
                  className="text-lg font-semibold leading-snug tracking-tight text-ink-950 sm:text-xl"
                >
                  {current.source.question}
                </h2>

                <div className="mt-6 space-y-2" role="radiogroup" aria-labelledby="quiz-question">
                  {current.options.map((option, i) => {
                    const isCorrect = i === current.answer;
                    const isChosen = answered === i;
                    const showState = answered !== null;
                    return (
                      <div key={option}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={isChosen}
                          disabled={answered !== null}
                          onClick={() => select(i)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all duration-200',
                            !showState &&
                              'border-ink-150 hover:border-ink-300 hover:bg-global-wash/60',
                            showState && isCorrect && 'border-jade-300 bg-jade-50 text-jade-900',
                            showState &&
                              isChosen &&
                              !isCorrect &&
                              'border-ember-300 bg-ember-50 text-ember-900',
                            showState && !isChosen && !isCorrect && 'border-ink-100 text-ink-400',
                            showState && !isChosen && 'cursor-default'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-2xs',
                              showState && isCorrect
                                ? 'border-jade-400 bg-jade-500 text-plate-text'
                                : showState && isChosen
                                  ? 'border-ember-400 bg-ember-500 text-plate-text'
                                  : 'border-ink-200 text-ink-500'
                            )}
                            aria-hidden="true"
                          >
                            {showState && isCorrect ? (
                              <CheckCircle2 size={13} />
                            ) : showState && isChosen ? (
                              <XCircle size={13} />
                            ) : (
                              String.fromCharCode(65 + i)
                            )}
                          </span>
                          <span className="flex-1">{option}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <p className="sr-only" aria-live="polite">
                  {answered !== null
                    ? answered === current.answer
                      ? 'Juist antwoord.'
                      : 'Onjuist antwoord.'
                    : ''}
                </p>

                {answered !== null && (
                  <div className="mt-5 animate-fade-up rounded-2xl border border-cobalt-200/70 bg-cobalt-50/50 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-cobalt-700">
                      <Lightbulb size={12} /> Uitleg
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
                      {current.source.explanation}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between">
                  <span className="font-mono text-2xs uppercase tracking-[0.1em] text-ink-400">
                    {answered !== null ? 'Antwoord vastgelegd' : 'Kies een antwoord'}
                  </span>
                  <button
                    onClick={() => {
                      if (step === QUESTION_COUNT - 1) setFinished(true);
                      else setStep((s) => s + 1);
                    }}
                    disabled={answered === null}
                    className="btn-primary"
                  >
                    {step === QUESTION_COUNT - 1 ? 'Bekijk resultaat' : 'Volgende vraag'}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function ResultCard({
  score,
  total,
  breakdown,
  missed,
  best,
  runs,
  onRestart,
}: {
  score: number;
  total: number;
  breakdown: TopicScore[];
  missed: SessionQuestion[];
  best: number | null;
  runs: number;
  onRestart: () => void;
}) {
  const pct = Math.round((score / total) * 100);
  const verdict =
    pct >= 85
      ? { title: 'Uitstekend', body: 'U beheerst de basisprincipes en de klinische nuances goed.' }
      : pct >= 60
        ? {
            title: 'Goed bezig',
            body: 'Een solide basis. Herlees de uitleg bij de gemiste vragen.',
          }
        : {
            title: 'Nog even oefenen',
            body: 'Begin bij de modules stralingsfysica en interpretatie.',
          };

  return (
    <div className="rounded-3xl border border-ink-100 bg-white p-8 shadow-lift sm:p-10">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-jade-50 text-jade-700">
          <Trophy size={28} />
        </div>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ink-950">{verdict.title}</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500">{verdict.body}</p>

        <div className="mx-auto mt-7 max-w-xs">
          <div className="flex items-baseline justify-center gap-1">
            <span className="font-display text-6xl leading-none tracking-tight text-ink-950">
              {score}
            </span>
            <span className="text-xl font-medium text-ink-400">/ {total}</span>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-global-mist"
            role="progressbar"
            aria-label="Aantal juiste antwoorden"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={total}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-jade-400 to-jade-600 transition-[width] duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-2 font-mono text-2xs uppercase tracking-[0.12em] text-ink-400">
            {pct}% correct
          </p>
          {runs > 0 && best !== null && (
            <p className="mt-1 text-2xs text-ink-500">
              Persoonlijk beste: {best} / {total} · {runs} {runs === 1 ? 'ronde' : 'rondes'}
              {score >= best ? ' — dat is je beste tot nu toe.' : '.'}
            </p>
          )}
        </div>
      </div>

      {/*
        What to reread, not just how many were right. A score of 5/8 tells a
        student nothing actionable; "2 van 3 goed over stralingsveiligheid" does.
        The list is ordered weakest topic first by topicBreakdown().
      */}
      {breakdown.length > 1 && (
        <section className="mt-8 border-t border-ink-100 pt-6" aria-labelledby="quiz-breakdown">
          <h3
            id="quiz-breakdown"
            className="font-mono text-2xs uppercase tracking-[0.12em] text-ink-400"
          >
            Per onderwerp
          </h3>
          <ul className="mt-3 space-y-2">
            {breakdown.map((entry) => {
              const share = Math.round((entry.correct / entry.asked) * 100);
              return (
                <li key={entry.topic} className="flex items-center gap-3">
                  <span className="w-36 shrink-0 truncate text-xs text-ink-700">{entry.topic}</span>
                  <span
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-global-mist"
                    aria-hidden="true"
                  >
                    <span
                      className={cn(
                        'block h-full rounded-full',
                        share === 100
                          ? 'bg-jade-500'
                          : share >= 50
                            ? 'bg-cobalt-500'
                            : 'bg-ember-500'
                      )}
                      style={{ width: `${entry.asked === 0 ? 0 : share}%` }}
                    />
                  </span>
                  <span className="w-14 shrink-0 text-right font-mono text-2xs tabular-nums text-ink-500">
                    {entry.correct} / {entry.asked}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {missed.length > 0 && (
        <section className="mt-6" aria-labelledby="quiz-reread">
          <h3
            id="quiz-reread"
            className="font-mono text-2xs uppercase tracking-[0.12em] text-ink-400"
          >
            Deze nog eens doornemen
          </h3>
          <ul className="mt-3 space-y-3">
            {missed.map((question) => (
              <li
                key={question.source.id}
                className="rounded-2xl border border-ink-100 bg-global-wash/40 p-4"
              >
                <p className="text-sm font-medium text-ink-900">{question.source.question}</p>
                <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-jade-800">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{question.options[question.answer]}</span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  {question.source.explanation}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3 border-t border-ink-100 pt-6">
        <button onClick={onRestart} className="btn-primary">
          <RotateCcw size={14} /> Nieuwe ronde
        </button>
        <ButtonLink to="/academie" variant="outline">
          Terug naar academie
        </ButtonLink>
      </div>
    </div>
  );
}
