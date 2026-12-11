import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Lightbulb,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { ACADEMY_MODULES, findLesson, lessonNeighbours } from '../content/academy';
import { GLOSSARY } from '../content/library';
import type { Lesson } from '../lib/types';
import { usePersistentState } from '../lib/hooks';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';
import type { TrailCrumb } from '../lib/schema';

/**
 * Lesson progress has its own key rather than reusing the module checkbox.
 *
 * A module marked "done" without reading it is a wish; a lesson ticked is a fact.
 * The two are shown side by side in the module index, and the module bar is
 * derived from its lessons so the two can never disagree.
 */
const LESSON_KEY = 'onm-lessons-done' as const;

/** Same shape as `usePersistentState`: the stored value is a list of keys. */
const lessonKey = (moduleId: string, slug: string) => `${moduleId}/${slug}`;

export function LessonPage() {
  const { module: moduleSlug = '', lesson: lessonSlug = '' } = useParams();
  const ref = findLesson(moduleSlug, lessonSlug);

  if (!ref) {
    return (
      <div className="wrap py-24">
        <EmptyState
          icon={<BookOpen size={22} />}
          title="Les niet gevonden"
          description="Deze les bestaat niet (meer) of de link is verouderd. Bekijk het curriculum."
          action={<ButtonLink to="/academie">Naar de academie</ButtonLink>}
        />
      </div>
    );
  }

  // Keyed so a navigation between two lessons remounts the reading state instead
  // of carrying a revealed answer over to the next question.
  return (
    <LessonView
      key={`${moduleSlug}/${lessonSlug}`}
      moduleSlug={moduleSlug}
      lessonSlug={lessonSlug}
    />
  );
}

function LessonView({ moduleSlug, lessonSlug }: { moduleSlug: string; lessonSlug: string }) {
  const ref = findLesson(moduleSlug, lessonSlug)!;
  const { module, lesson, number } = ref;
  const { previous, next } = lessonNeighbours(ref);

  const [done, setDone] = usePersistentState<string[]>(LESSON_KEY, []);
  const [choice, setChoice] = useState<number | null>(null);
  const key = lessonKey(module.id, lesson.slug);
  const isDone = done.includes(key);

  const toggle = () =>
    setDone((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key]
    );

  const trail: TrailCrumb[] = [
    { name: 'Academie', path: '/academie' },
    { name: module.title, path: `/academie/${module.slug}` },
  ];

  useSeo({
    title: `${lesson.title} — ${module.title}`,
    description: lesson.goal,
    path: `/academie/${module.slug}/${lesson.slug}`,
  });

  const terms = useMemo(
    () =>
      (lesson.terms ?? [])
        .map((term) => GLOSSARY.find((g) => g.term === term))
        .filter((t): t is (typeof GLOSSARY)[number] => Boolean(t)),
    [lesson.terms]
  );

  return (
    <>
      <PageHeader
        eyebrow={`${module.title} · les ${number} van ${module.lessons.length}`}
        title={lesson.title}
        breadcrumbs={[...trail, { name: lesson.title }]}
        description={lesson.goal}
        meta={
          <>
            <span className="chip">
              <Clock size={11} /> {lesson.minutes} min
            </span>
            <span className="chip">{module.level}</span>
            {lesson.check && (
              <span className="chip-jade">
                <CheckCircle2 size={11} /> met oefening
              </span>
            )}
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_19rem] lg:items-start">
          <article className="min-w-0">
            {lesson.paragraphs.map((paragraph, i) => (
              <p
                key={i}
                className="mb-5 text-[15px] leading-[1.75] text-ink-700 first:text-lg first:leading-[1.7] first:text-ink-800"
              >
                {paragraph}
              </p>
            ))}

            {lesson.keyPoint && (
              <aside className="mt-8 flex gap-3 rounded-2xl border border-jade-200 bg-jade-50/60 p-5">
                <Lightbulb size={18} className="mt-0.5 shrink-0 text-jade-700" aria-hidden="true" />
                <div>
                  <p className="font-mono text-3xs uppercase tracking-[0.14em] text-jade-800">
                    Onthoud dit
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-800">{lesson.keyPoint}</p>
                </div>
              </aside>
            )}

            {lesson.check && (
              <LessonCheck
                check={lesson.check}
                choice={choice}
                onChoose={setChoice}
                onReset={() => setChoice(null)}
              />
            )}

            {terms.length > 0 && (
              <section className="mt-10 border-t border-ink-100 pt-6" aria-labelledby="begrippen">
                <h2
                  id="begrippen"
                  className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400"
                >
                  Begrippen in deze les
                </h2>
                <dl className="mt-3 space-y-3">
                  {terms.map((term) => (
                    <div key={term.term} className="text-sm leading-relaxed">
                      <dt className="inline font-semibold text-ink-900">
                        {term.term}
                        {term.unit !== '—' && (
                          <span className="ml-1.5 font-mono text-2xs text-ink-400">
                            {term.unit}
                          </span>
                        )}
                        {' — '}
                      </dt>
                      <dd className="inline text-ink-600">{term.definition}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-6">
              <button
                type="button"
                onClick={toggle}
                aria-pressed={isDone}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                  isDone
                    ? 'border-jade-500 bg-jade-500 text-ink-950'
                    : 'border-ink-200 bg-white text-ink-700 hover:border-jade-300 hover:text-jade-800'
                )}
              >
                <Check size={14} aria-hidden="true" />
                {isDone ? 'Gelezen — tik om te wissen' : 'Markeer als gelezen'}
              </button>
              <span className="font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                alleen in deze browser opgeslagen
              </span>
            </div>

            <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Volgende en vorige les">
              {previous ? (
                <Link
                  to={`/academie/${previous.module.slug}/${previous.lesson.slug}`}
                  className="group rounded-2xl border border-ink-100 bg-white p-4 shadow-soft transition-colors hover:border-jade-200"
                >
                  <span className="flex items-center gap-1 font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                    <ArrowLeft size={11} aria-hidden="true" /> Vorige
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-ink-900 group-hover:text-jade-800">
                    {previous.lesson.title}
                  </span>
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              {next ? (
                <Link
                  to={`/academie/${next.module.slug}/${next.lesson.slug}`}
                  className="group rounded-2xl border border-ink-100 bg-white p-4 text-right shadow-soft transition-colors hover:border-jade-200"
                >
                  <span className="flex items-center justify-end gap-1 font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                    Volgende <ArrowRight size={11} aria-hidden="true" />
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-ink-900 group-hover:text-jade-800">
                    {next.lesson.title}
                  </span>
                </Link>
              ) : (
                <ButtonLink to="/academie" variant="outline" iconRight={<ArrowRight size={14} />}>
                  Terug naar het curriculum
                </ButtonLink>
              )}
            </nav>
          </article>

          <LessonRail moduleSlug={module.slug} currentSlug={lesson.slug} done={done} />
        </div>
      </div>
    </>
  );
}

/** The module's lessons as a reading list, with the current one marked. */
function LessonRail({
  moduleSlug,
  currentSlug,
  done,
}: {
  moduleSlug: string;
  currentSlug: string;
  done: string[];
}) {
  const module = ACADEMY_MODULES.find((m) => m.slug === moduleSlug)!;
  const read = module.lessons.filter((l) => done.includes(lessonKey(module.id, l.slug))).length;

  return (
    <aside className="lg:sticky lg:top-24" aria-labelledby="module-inhoud">
      <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
        <h2
          id="module-inhoud"
          className="flex items-center gap-2 text-sm font-semibold text-ink-900"
        >
          <GraduationCap size={15} className="text-jade-700" aria-hidden="true" />
          {module.title}
        </h2>
        <p className="mt-1 font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
          {read} van {module.lessons.length} gelezen
        </p>
        <div
          className="mt-3 h-1 overflow-hidden rounded-full bg-ink-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={module.lessons.length}
          aria-valuenow={read}
          aria-label="Gelezen lessen in deze module"
        >
          <div
            className="h-full rounded-full bg-jade-500 transition-[width] duration-500"
            style={{ width: `${(read / module.lessons.length) * 100}%` }}
          />
        </div>

        <ol className="mt-4 space-y-0.5">
          {module.lessons.map((l, i) => {
            const isCurrent = l.slug === currentSlug;
            const isRead = done.includes(lessonKey(module.id, l.slug));
            return (
              <li key={l.slug}>
                <Link
                  to={`/academie/${module.slug}/${l.slug}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    'flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-colors',
                    isCurrent
                      ? 'bg-jade-50 font-semibold text-jade-900'
                      : 'text-ink-600 hover:bg-global-wash hover:text-ink-900'
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border font-mono text-[9px]',
                      isRead
                        ? 'border-jade-500 bg-jade-500 text-ink-950'
                        : 'border-ink-200 text-ink-400'
                    )}
                    aria-hidden="true"
                  >
                    {isRead ? <Check size={9} /> : i + 1}
                  </span>
                  <span className="leading-snug">
                    {l.title}
                    {isRead && <span className="sr-only"> (gelezen)</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <Link
          to={`/academie/${module.slug}`}
          className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-2xs font-semibold text-ink-500 hover:text-jade-800"
        >
          Moduleoverzicht
          <ChevronRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

/** One multiple-choice check with immediate feedback and a retry. */
function LessonCheck({
  check,
  choice,
  onChoose,
  onReset,
}: {
  check: NonNullable<Lesson['check']>;
  choice: number | null;
  onChoose: (index: number) => void;
  onReset: () => void;
}) {
  const answered = choice !== null;
  const correct = choice === check.answer;

  return (
    <section
      className="mt-10 rounded-3xl border border-ink-100 bg-global-wash/40 p-5 sm:p-6"
      aria-labelledby="oefening"
    >
      <h2 id="oefening" className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
        Even checken
      </h2>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-ink-900">{check.question}</p>

      <div className="mt-4 space-y-2">
        {check.options.map((option, i) => {
          const chosen = choice === i;
          const isAnswer = i === check.answer;
          // After answering, the right option is shown even when it was not
          // chosen: the point is learning, not scoring.
          const tone = !answered
            ? 'border-ink-150 bg-white hover:border-jade-300'
            : isAnswer
              ? 'border-jade-400 bg-jade-50'
              : chosen
                ? 'border-rose-300 bg-rose-50'
                : 'border-ink-100 bg-white/60 opacity-70';
          return (
            <button
              key={option}
              type="button"
              onClick={() => !answered && onChoose(i)}
              disabled={answered}
              className={cn(
                'flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors',
                tone,
                answered && 'cursor-default'
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-2xs',
                  answered && isAnswer
                    ? 'border-jade-500 bg-jade-500 text-ink-950'
                    : answered && chosen
                      ? 'border-rose-400 bg-rose-400 text-white'
                      : 'border-ink-200 text-ink-400'
                )}
                aria-hidden="true"
              >
                {answered && isAnswer ? (
                  <Check size={11} />
                ) : answered && chosen ? (
                  <X size={11} />
                ) : (
                  String.fromCharCode(65 + i)
                )}
              </span>
              <span className="leading-snug text-ink-800">{option}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-4 rounded-2xl border border-ink-100 bg-white p-4" role="status">
          <p
            className={cn(
              'text-2xs font-semibold uppercase tracking-[0.12em]',
              correct ? 'text-jade-700' : 'text-rose-700'
            )}
          >
            {correct ? 'Goed' : 'Niet goed — het juiste antwoord staat hierboven'}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{check.explanation}</p>
          <button
            type="button"
            onClick={onReset}
            className="mt-3 text-2xs font-semibold text-ink-500 underline decoration-ink-200 underline-offset-4 hover:text-jade-800"
          >
            Opnieuw proberen
          </button>
        </div>
      )}
    </section>
  );
}
