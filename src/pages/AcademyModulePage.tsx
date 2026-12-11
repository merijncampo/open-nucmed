import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Lightbulb,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { ACADEMY_MODULES, moduleBySlug } from '../content/academy';
import { usePersistentState } from '../lib/hooks';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';
import type { TrailCrumb } from '../lib/schema';

/** Must match the key `LessonPage` writes. Two files, one name, one meaning. */
const LESSON_KEY = 'onm-lessons-done';

export function AcademyModulePage() {
  const { module: slug = '' } = useParams();
  const module = moduleBySlug(slug);

  if (!module) {
    return (
      <div className="wrap py-24">
        <EmptyState
          icon={<GraduationCap size={22} />}
          title="Module niet gevonden"
          description="Deze module bestaat niet (meer). Bekijk het volledige curriculum."
          action={<ButtonLink to="/academie">Naar de academie</ButtonLink>}
        />
      </div>
    );
  }

  return <ModuleView key={module.id} module={module} />;
}

function ModuleView({ module }: { module: (typeof ACADEMY_MODULES)[number] }) {
  const [done] = usePersistentState<string[]>(LESSON_KEY, []);
  const read = module.lessons.filter((l) => done.includes(`${module.id}/${l.slug}`)).length;
  const percent = Math.round((read / module.lessons.length) * 100);
  const exercises = module.lessons.filter((l) => l.check).length;

  // The first unread lesson is the natural place to continue; when everything is
  // read, the start is fine (a reader may want to revisit).
  const nextUp =
    module.lessons.find((l) => !done.includes(`${module.id}/${l.slug}`)) ?? module.lessons[0];

  const trail: TrailCrumb[] = [{ name: 'Academie', path: '/academie' }];

  useSeo({
    title: `${module.title} — module`,
    description: module.description,
    path: `/academie/${module.slug}`,
  });

  const index = ACADEMY_MODULES.findIndex((m) => m.id === module.id);
  const nextModule = ACADEMY_MODULES[(index + 1) % ACADEMY_MODULES.length];

  return (
    <>
      <PageHeader
        eyebrow={`Module · ${module.level}`}
        title={module.title}
        breadcrumbs={[...trail, { name: module.title }]}
        description={module.description}
        meta={
          <>
            <span className="chip">
              <Layers size={11} /> {module.lessons.length} lessen
            </span>
            <span className="chip">
              <Clock size={11} /> {module.minutes} min
            </span>
            <span className="chip">{module.tag}</span>
            {exercises > 0 && (
              <span className="chip-jade">
                <CheckCircle2 size={11} /> {exercises} oefeningen
              </span>
            )}
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_19rem] lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight text-ink-950">Lessen</h2>
              {read > 0 && (
                <span className="font-mono text-2xs uppercase tracking-[0.12em] text-ink-400">
                  {read} van {module.lessons.length} gelezen
                </span>
              )}
            </div>

            <ol className="mt-4 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft">
              {module.lessons.map((lesson, i) => {
                const isRead = done.includes(`${module.id}/${lesson.slug}`);
                return (
                  <li key={lesson.slug} className="border-b border-ink-100 last:border-b-0">
                    <Link
                      to={`/academie/${module.slug}/${lesson.slug}`}
                      className="group flex items-start gap-4 px-4 py-4 transition-colors hover:bg-global-wash/50 sm:px-6"
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-2xs',
                          isRead
                            ? 'border-jade-500 bg-jade-500 text-ink-950'
                            : 'border-ink-200 text-ink-400'
                        )}
                        aria-hidden="true"
                      >
                        {isRead ? <Check size={13} /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ink-900 group-hover:text-jade-800">
                          {lesson.title}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-ink-500">
                          {lesson.goal}
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-3 font-mono text-3xs uppercase tracking-[0.1em] text-ink-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={10} /> {lesson.minutes} min
                          </span>
                          {lesson.check && (
                            <span className="inline-flex items-center gap-1 text-jade-700">
                              <CheckCircle2 size={10} /> oefening
                            </span>
                          )}
                          {isRead && <span className="text-jade-700">gelezen</span>}
                        </span>
                      </span>
                      <ArrowRight
                        size={15}
                        className="mt-1 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-jade-700"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink
                to={`/academie/${module.slug}/${nextUp.slug}`}
                iconRight={<ArrowRight size={14} />}
              >
                {read === 0
                  ? 'Begin bij les 1'
                  : read === module.lessons.length
                    ? 'Opnieuw lezen'
                    : 'Verder lezen'}
              </ButtonLink>
              <ButtonLink to="/academie" variant="outline">
                Alle modules
              </ButtonLink>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
              <p className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                Uw voortgang
              </p>
              <p className="mt-2 font-display text-3xl tabular-nums text-ink-950">{percent}%</p>
              <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-label="Gelezen lessen in deze module"
              >
                <div
                  className="h-full rounded-full bg-jade-500 transition-[width] duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-500">
                Voortgang staat alleen in deze browser. Geen account, geen server, niets om te
                lekken.
              </p>
            </div>

            <div className="rounded-3xl border border-ink-100 bg-global-wash/50 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <Lightbulb size={15} className="text-jade-700" aria-hidden="true" />
                Hoe deze module werkt
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-600">
                <li className="flex gap-2">
                  <BookOpen size={12} className="mt-0.5 shrink-0 text-ink-400" aria-hidden="true" />
                  Elke les is {module.lessons[0]?.minutes ?? 8}–10 minuten lezen, met één ding om te
                  onthouden.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2
                    size={12}
                    className="mt-0.5 shrink-0 text-ink-400"
                    aria-hidden="true"
                  />
                  Waar het kan, volgt een oefening met uitleg — niet om te scoren, om te checken.
                </li>
                <li className="flex gap-2">
                  <GraduationCap
                    size={12}
                    className="mt-0.5 shrink-0 text-ink-400"
                    aria-hidden="true"
                  />
                  Geen patiëntgegevens, geen casuïstiek die niet synthetisch is.
                </li>
              </ul>
            </div>

            <Link
              to={`/academie/${nextModule.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-ink-100 bg-white p-4 text-xs shadow-soft transition-colors hover:border-jade-200"
            >
              <span>
                <span className="block font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                  Volgende module
                </span>
                <span className="mt-1 block font-semibold text-ink-900 group-hover:text-jade-800">
                  {nextModule.title}
                </span>
              </span>
              <ArrowRight
                size={14}
                className="text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-jade-700"
                aria-hidden="true"
              />
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
