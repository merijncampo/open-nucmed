import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { QUIZ_QUESTIONS, QUIZ_SESSION_LENGTH } from '../content/academy';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

/** One session draws this many questions from the pool (see content/academy.ts). */
const QUESTION_COUNT = QUIZ_SESSION_LENGTH;

export function QuizPage() {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => {
    // Deterministic shuffle per seed so a replay gives a different order.
    const pool = [...QUIZ_QUESTIONS];
    let s = seed * 9301 + 49297;
    for (let i = pool.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, QUESTION_COUNT);
  }, [seed]);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUESTION_COUNT).fill(null));
  const [finished, setFinished] = useState(false);

  useSeo({
    title: 'Kennisquiz nucleaire geneeskunde',
    description:
      'Test uw kennis over stralingsfysica, traceropname, veiligheid en radionuclidetherapie met uitleg per antwoord.',
    path: '/academie/quiz',
  });

  const current = questions[step];
  const answered = answers[step];
  const score = answers.reduce<number>(
    (acc, a, i) => (a === questions[i].answer ? acc + 1 : acc),
    0
  );

  const select = (option: number) => {
    if (answered !== null) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = option;
      return next;
    });
  };

  const restart = () => {
    setSeed((s) => s + 1);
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
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          {finished ? (
            <ResultCard score={score} total={QUESTION_COUNT} onRestart={restart} />
          ) : (
            <>
              {/* Progress */}
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between font-mono text-2xs uppercase tracking-[0.12em] text-ink-400">
                  <span>
                    Vraag {step + 1} / {QUESTION_COUNT}
                  </span>
                  <span>{current.topic}</span>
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
                            ? 'bg-ink-800'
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
                  {current.question}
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
                                ? 'border-jade-400 bg-jade-500 text-white'
                                : showState && isChosen
                                  ? 'border-ember-400 bg-ember-500 text-white'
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
                      {current.explanation}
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
  onRestart,
}: {
  score: number;
  total: number;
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
    <div className="rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-lift sm:p-10">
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
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-global-mist">
          <div
            className="h-full rounded-full bg-gradient-to-r from-jade-400 to-jade-600 transition-[width] duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 font-mono text-2xs uppercase tracking-[0.12em] text-ink-400">
          {pct}% correct
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={onRestart} className="btn-primary">
          <RotateCcw size={14} /> Opnieuw proberen
        </button>
        <ButtonLink to="/academie" variant="outline">
          Terug naar academie
        </ButtonLink>
      </div>
    </div>
  );
}
