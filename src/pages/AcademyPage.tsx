import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpenCheck,
  CalendarDays,
  Check,
  Clock,
  FlaskConical,
  GraduationCap,
  Layers,
  Microscope,
  ScanLine,
  Sparkles,
  Target,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Reveal } from '../components/shared/Reveal';
import { ButtonLink } from '../components/ui/Button';
import { ACADEMY_MODULES, CASES, QUIZ_QUESTIONS, QUIZ_SESSION_LENGTH } from '../content/academy';
import { RADIONUCLIDES } from '../content/radionuclides';
import { usePersistentState } from '../lib/hooks';
import {
  academySummary,
  parseQuizProgress,
  quizSummary,
  savedCases,
  STORAGE_KEYS,
  type QuizProgress,
} from '../lib/progress';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const TOOLS = [
  {
    to: '/academie/casussen',
    icon: ScanLine,
    title: 'Casusbibliotheek',
    description:
      'Beoordeel synthetische PET/CT- en SPECT-scans, vorm een impressie en vergelijk met de leerpunten.',
    meta: `${CASES.length} casussen`,
  },
  {
    to: '/academie/isotopen',
    icon: Atom,
    title: 'Isotopenlab',
    description:
      'Bereken verval, activiteit en halveringstijd interactief met echte fysische parameters.',
    meta: `${RADIONUCLIDES.length} nucliden`,
  },
  {
    to: '/academie/quiz',
    icon: BookOpenCheck,
    title: 'Kennisquiz',
    description: 'Vragen met directe uitleg over fysica, interpretatie, veiligheid en therapie.',
    meta: `${QUIZ_SESSION_LENGTH} van ${QUIZ_QUESTIONS.length} vragen`,
  },
  {
    to: '/dagvraag',
    icon: CalendarDays,
    title: 'Dagvraag',
    description:
      'Eén vraag per dag, dezelfde voor iedereen. Antwoorden, uitleg lezen en uw reeks bijhouden — zonder account.',
    meta: 'elke dag nieuw',
  },
  {
    to: '/academie/hotlab',
    icon: FlaskConical,
    title: 'Hotlab-simulator',
    description:
      'Elueer de generator, label de tracer en zie rendement, zuiverheid en de dosis van vrij pertechnetaat.',
    meta: '4 stappen',
  },
];

/** Share and total study time of the whole curriculum. */
const TOTAL_LESSONS = ACADEMY_MODULES.reduce((n, m) => n + m.lessons.length, 0);
const TOTAL_MINUTES = ACADEMY_MODULES.reduce((n, m) => n + m.minutes, 0);

/** "4,5 uur" — one decimal at most, because the minutes are estimates anyway. */
const formatHours = (minutes: number) => {
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours.toFixed(1).replace('.', ',')} uur`;
};

export function AcademyPage() {
  // Completed modules are the user's own bookkeeping, kept in this browser only.
  const [done, setDone] = usePersistentState<string[]>(STORAGE_KEYS.academy, []);
  const {
    completed,
    total: moduleCount,
    percent,
  } = academySummary(
    done,
    ACADEMY_MODULES.map((m) => m.id)
  );

  // What this reader has already done, on this device. Read once, validated in
  // src/lib/progress.ts, so an old or hand-edited entry cannot break the page.
  const [storedQuiz] = usePersistentState<QuizProgress | null>(STORAGE_KEYS.quiz, null);
  const [storedCases] = usePersistentState<string[]>(STORAGE_KEYS.cases, []);
  const quiz = quizSummary(parseQuizProgress(storedQuiz, QUIZ_SESSION_LENGTH), QUIZ_SESSION_LENGTH);
  const savedCaseCount = savedCases(
    storedCases,
    CASES.map((c) => c.id)
  ).length;
  const hasProgress =
    completed > 0 || Boolean(quiz && (quiz.answered > 0 || quiz.runs > 0)) || savedCaseCount > 0;

  const toggleModule = (id: string) =>
    setDone((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );

  useSeo({
    title: 'Academie voor nucleaire geneeskunde',
    description:
      'Interactieve leeromgeving met synthetische casussen, isotopenlab, fysica en toetsvragen voor MBRT-studenten, AIOS en technologen.',
    path: '/academie',
  });

  return (
    <>
      <PageHeader
        eyebrow="Academie"
        title="Oefenen zonder"
        accent="patiëntgegevens"
        breadcrumbs={[{ label: 'Academie' }]}
        description="Een leeromgeving met volledig synthetische beelden en open fysische modellen. Gratis, vendor-neutraal en bruikbaar in elk curriculum."
        meta={
          <>
            <span className="chip-jade">
              <GraduationCap size={11} /> voor studenten & AIOS
            </span>
            <span className="chip">geen PHI</span>
            <span className="chip">MIT-licentie</span>
          </>
        }
        aside={
          <div className="rounded-2xl border border-ink-100 bg-white/70 p-5 shadow-plate">
            <div className="flex items-baseline justify-between">
              <span className="label-micro">voortgang</span>
              <span className="font-display text-2xl text-ink-950 tabular-nums">{percent}%</span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-global-mist"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Voortgang door het curriculum"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-jade-400 to-jade-600 transition-[width] duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-2.5 text-2xs leading-relaxed text-ink-500">
              {completed} van {moduleCount} modules afgerond · lokaal opgeslagen, geen account nodig
            </p>

            {(quiz || savedCaseCount > 0) && (
              <dl className="mt-4 space-y-2 border-t border-ink-100 pt-3.5 text-2xs">
                {quiz && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-ink-500">Kennisquiz</dt>
                    <dd className="text-right font-medium text-ink-800">
                      {quiz.best !== null ? (
                        <>
                          beste {quiz.best}/{quiz.total}
                          {quiz.runs > 0 && (
                            <span className="font-normal text-ink-500">
                              {' '}
                              · {quiz.runs} {quiz.runs === 1 ? 'ronde' : 'rondes'}
                            </span>
                          )}
                        </>
                      ) : quiz.resumable ? (
                        `${quiz.answered}/${quiz.total} beantwoord`
                      ) : (
                        'nog niet gedaan'
                      )}
                    </dd>
                  </div>
                )}
                {savedCaseCount > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-ink-500">Bewaarde casussen</dt>
                    <dd className="font-medium text-ink-800">{savedCaseCount}</dd>
                  </div>
                )}
              </dl>
            )}

            {quiz?.resumable && (
              <Link
                to="/academie/quiz"
                className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-cobalt-200/70 bg-cobalt-50/60 px-3 py-2.5 text-2xs font-semibold text-cobalt-900 transition-colors hover:bg-cobalt-50"
              >
                <span>Verder met de quiz — vraag {quiz.answered + 1}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        }
      />

      <div className="wrap py-12 sm:py-16">
        {!hasProgress && (
          <p className="mb-8 flex items-start gap-2 rounded-2xl border border-ink-100 bg-global-wash/50 px-4 py-3 text-xs leading-relaxed text-ink-600">
            <Sparkles size={14} className="mt-0.5 shrink-0 text-jade-700" aria-hidden="true" />
            <span>
              Nog niets afgerond. Je voortgang — modules, quiz en bewaarde casussen — wordt alleen
              in deze browser opgeslagen, zonder account en zonder iets naar een server te sturen.
            </span>
          </p>
        )}

        {/* Tools */}
        <section aria-labelledby="tools">
          <h2 id="tools" className="sr-only">
            Interactieve modules
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {TOOLS.map((tool, i) => (
              <Reveal key={tool.to} delay={i * 60}>
                <Link
                  to={tool.to}
                  className="group flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-6 shadow-plate transition-all duration-300 ease-swift hover:-translate-y-1 hover:border-jade-200 hover:shadow-plate-hover"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-jade-200 bg-jade-50 text-jade-700 transition-transform duration-300 group-hover:scale-105">
                      <tool.icon size={20} />
                    </span>
                    <span className="label-micro-sm text-ink-400">{tool.meta}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-display font-extrabold text-ink-950 tracking-tight">
                    {tool.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-500">
                    {tool.description}
                  </p>
                  <span className="mt-5 flex items-center gap-1 text-xs font-semibold text-jade-700">
                    Starten
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Curriculum */}
        <section className="mt-16" aria-labelledby="curriculum">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Curriculum</span>
              <h2
                id="curriculum"
                className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight"
              >
                {moduleCount} modulaire leertrajecten
              </h2>
            </div>
            <span className="chip">
              <Layers size={11} /> {TOTAL_LESSONS} lessen · {formatHours(TOTAL_MINUTES)} lezen
            </span>
          </div>

          <div className="mt-6 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-plate">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left">
                <caption className="sr-only">
                  Overzicht van academiemodules met niveau, duur en of u de module al hebt afgerond
                </caption>
                <thead className="border-b border-ink-100 bg-global-wash/50">
                  <tr className="label-micro-sm text-ink-400">
                    <th scope="col" className="px-4 py-3 sm:px-6">
                      Module
                    </th>
                    <th scope="col" className="hidden px-4 py-3 md:table-cell">
                      Niveau
                    </th>
                    <th scope="col" className="hidden px-4 py-3 sm:table-cell">
                      Duur
                    </th>
                    <th scope="col" className="px-4 py-3 sm:px-6">
                      Afgerond
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {ACADEMY_MODULES.map((mod) => {
                    const isDone = done.includes(mod.id);
                    return (
                      <tr
                        key={mod.id}
                        id={mod.id}
                        className="group transition-colors hover:bg-global-wash/40"
                      >
                        <td className="px-4 py-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-global-wash text-ink-500">
                              {mod.tag === 'Fysica' ? (
                                <Atom size={14} />
                              ) : mod.tag === 'Radiochemie' ? (
                                <FlaskConical size={14} />
                              ) : mod.tag === 'Radiologie' ? (
                                <Microscope size={14} />
                              ) : mod.tag === 'Veiligheid' ? (
                                <Target size={14} />
                              ) : mod.tag === 'Oncologie' ? (
                                <Sparkles size={14} />
                              ) : (
                                <GraduationCap size={14} />
                              )}
                            </span>
                            <div className="min-w-0">
                              <Link
                                to={`/academie/${mod.slug}`}
                                className="block truncate text-sm font-semibold text-ink-900 hover:text-jade-800"
                              >
                                {mod.title}
                                <span className="sr-only"> — module openen</span>
                              </Link>
                              <p className="mt-0.5 hidden text-xs text-ink-400 sm:block">
                                {mod.lessons.length} lessen · {mod.tag}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-4 py-4 md:table-cell">
                          <span className="chip">{mod.level}</span>
                        </td>
                        <td className="hidden px-4 py-4 sm:table-cell">
                          <span className="flex items-center gap-1 text-xs text-ink-500">
                            <Clock size={11} /> {mod.minutes} min
                          </span>
                        </td>
                        <td className="px-4 py-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => toggleModule(mod.id)}
                              aria-pressed={isDone}
                              aria-label={`${mod.title} ${isDone ? 'weer openzetten' : 'als afgerond markeren'}`}
                              className={cn(
                                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                                isDone
                                  ? 'border-jade-500 bg-jade-500 text-ink-950'
                                  : 'border-ink-200 bg-white text-transparent hover:border-jade-300 hover:text-jade-200'
                              )}
                            >
                              <Check size={13} aria-hidden="true" />
                            </button>
                            <span className="font-mono text-2xs tabular-nums text-ink-400">
                              {isDone ? 'klaar' : 'open'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Case preview */}
        <section className="mt-16" aria-labelledby="cases">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Casussen</span>
              <h2
                id="cases"
                className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight"
              >
                Recente leercasussen
              </h2>
            </div>
            <ButtonLink
              to="/academie/casussen"
              variant="outline"
              iconRight={<ArrowRight size={14} />}
            >
              Alle casussen
            </ButtonLink>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CASES.map((c) => (
              <Link
                key={c.id}
                to={`/academie/casussen/${c.id}`}
                className="group rounded-2xl border border-ink-100 bg-white p-5 shadow-plate transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className="chip-cobalt">{c.modality}</span>
                  <span className="label-micro-sm text-ink-400">{c.difficulty}</span>
                </div>
                <h3 className="mt-3 text-base font-display font-extrabold text-ink-950 tracking-tight group-hover:text-jade-800">
                  {c.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">
                  {c.indication}
                </p>
                <div className="mt-4 flex items-center gap-3 border-t border-ink-100 pt-3 text-xs text-ink-400">
                  <span>{c.patientAge} jr</span>
                  <span aria-hidden="true">·</span>
                  <span>{c.sex === 'M' ? 'man' : 'vrouw'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{c.tracer}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <p className="mt-10 text-sm text-ink-600">
          Even iets anders?{' '}
          <Link className="link-arrow" to="/is-het-al-tijd">
            Bekijk de speelse werkklok
          </Link>
          .
        </p>
      </div>
    </>
  );
}
