import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  ScanLine,
  Stethoscope,
  User,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { Scintigram, ScanChrome } from '../components/visual/Scintigram';
import type { ScintigramRamp } from '../lib/palette';
import { CASES } from '../content/academy';
import { usePersistentState } from '../lib/hooks';
import { STORAGE_KEYS } from '../lib/progress';
import { pushNotice } from '../lib/notices';
import { useSeo } from '../lib/seo';
import type { TrailCrumb } from '../lib/schema';
import { cn } from '../lib/utils';

export function CasesPage() {
  useSeo({
    title: 'Casusbibliotheek — synthetische nucleaire scans',
    description:
      'Oefen met synthetische PET/CT- en SPECT-casussen. Beoordeel het beeld, vorm een impressie en vergelijk met de leerpunten.',
    path: '/academie/casussen',
  });

  return (
    <>
      <PageHeader
        eyebrow="Academie · Casus"
        title="Casus"
        accent="bibliotheek"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Casussen' }]}
        description="Volledig synthetische beelden — geen patiëntgegevens. Beoordeel eerst zelf, onthul daarna de bevindingen en leerpunten."
        meta={
          <>
            <span className="chip-jade">{CASES.length} casussen</span>
            <span className="chip">geen PHI</span>
            <span className="chip">met leerpunten</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CASES.map((c) => (
            <Link
              key={c.id}
              to={`/academie/casussen/${c.id}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft transition-all duration-300 ease-swift hover:-translate-y-1 hover:border-ink-200 hover:shadow-lift"
            >
              <div className="relative h-40 bg-ink-950">
                <Scintigram
                  image={c.images[0]}
                  tracer={c.tracer}
                  label=""
                  className="opacity-85 transition-transform duration-700 group-hover:scale-105"
                />
                <ScanChrome label={c.modality} meta={c.tracer.split(' ')[0]} />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-plate to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2">
                  <span className="chip">{c.difficulty}</span>
                  <span className="ml-auto flex items-center gap-1 font-mono text-3xs uppercase tracking-[0.1em] text-ink-400">
                    <User size={10} /> {c.patientAge} jr
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold tracking-tight text-ink-950">
                  {c.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-500">
                  {c.indication}
                </p>
                <span className="mt-4 flex items-center gap-1 border-t border-ink-100 pt-3 text-2xs font-semibold text-jade-700">
                  Casus openen
                  <ArrowRight
                    size={12}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export function CaseDetailPage() {
  const { id = '' } = useParams();
  const teachingCase = CASES.find((c) => c.id === id);
  const [revealed, setRevealed] = useState(false);
  /**
   * Window and colour map, as on a reporting workstation.
   *
   * The point of the control is pedagogical: on a bone scan the same acquisition
   * looks benign at one window and obviously abnormal at another, and a reader who
   * has never moved those sliders does not know that a "clean" image can be a
   * choice. Defaults come from the case, so each case opens the way its teaching
   * point expects; the reader can then change it and see why it matters.
   */
  const [window, setWindow] = useState(() => CASES.find((c) => c.id === id)?.images[0].window);
  const [ramp, setRamp] = useState<ScintigramRamp | null>(null);
  // The reader commits to a differential before the answer appears. Optional in
  // the content (the first cases were written without one), so the card degrades
  // to "describe what you see" when there is nothing to choose.
  const [choice, setChoice] = useState<number | null>(null);
  const [saved, setSaved] = usePersistentState<string[]>(STORAGE_KEYS.cases, []);
  const index = CASES.findIndex((c) => c.id === id);
  const next = CASES[(index + 1) % CASES.length];

  // The trail is rendered here and read back by `useSeo`, so the visible
  // breadcrumb and the JSON-LD are one list. The title (not the case id) is what
  // the visitor sees, which is also what the schema should say.
  const trail: TrailCrumb[] = [
    { name: 'Academie', path: '/academie' },
    { name: 'Casussen', path: '/academie/casussen' },
  ];

  useSeo({
    title: teachingCase ? `Casus: ${teachingCase.title}` : 'Casus niet gevonden',
    description: teachingCase?.indication ?? 'Deze casus bestaat niet.',
    path: `/academie/casussen/${id}`,
    noindex: !teachingCase,
  });

  if (!teachingCase) {
    return (
      <div className="wrap py-24">
        <EmptyState
          icon={<ScanLine size={22} />}
          title="Casus niet gevonden"
          description="Deze casus bestaat niet of is verplaatst."
          action={<ButtonLink to="/academie/casussen">Naar alle casussen</ButtonLink>}
        />
      </div>
    );
  }

  const isSaved = saved.includes(teachingCase.id);

  return (
    <>
      <PageHeader
        eyebrow={`Casus · ${teachingCase.difficulty}`}
        title={teachingCase.title}
        breadcrumbs={[...trail, { name: teachingCase.title }]}
        description={teachingCase.indication}
        meta={
          <>
            <span className="chip-cobalt">{teachingCase.modality}</span>
            <span className="chip">{teachingCase.tracer}</span>
            <span className="chip">
              {teachingCase.patientAge} jaar · {teachingCase.sex === 'M' ? 'man' : 'vrouw'}
            </span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div>
            <div className="overflow-hidden rounded-3xl border border-ink-900/10 bg-plate p-3">
              <div className="relative overflow-hidden rounded-2xl bg-black">
                <div className="aspect-[4/5] sm:aspect-square">
                  <Scintigram
                    image={teachingCase.images[0]}
                    tracer={teachingCase.tracer}
                    window={window}
                    colormap={ramp ?? undefined}
                    label={`Synthetisch beeld bij casus ${teachingCase.id}`}
                  />
                </div>
                <ScanChrome
                  label={teachingCase.modality}
                  meta={teachingCase.tracer.split(' ')[0]}
                />
                <div className="pointer-events-none absolute inset-0">
                  {revealed &&
                    teachingCase.images[0].hotspots
                      .filter((h) => h.label)
                      .map((h) => (
                        <div
                          key={h.label}
                          // Positioned from the same normalised coordinates the
                          // renderer uses (viewBox 100 × 116), so a label sits on
                          // its uptake instead of near it.
                          className="absolute -translate-x-1/2 -translate-y-full animate-fade-in"
                          style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}
                        >
                          <span className="whitespace-nowrap rounded border border-white/20 bg-black/70 px-1.5 py-0.5 font-mono text-3xs uppercase tracking-[0.1em] text-plate-text/90 backdrop-blur-sm">
                            {h.label}
                          </span>
                        </div>
                      ))}
                </div>
              </div>
              <div className="mt-2 grid gap-2 rounded-xl bg-white/[0.04] px-3 py-2.5 sm:grid-cols-2">
                <label className="flex items-center gap-2 font-mono text-3xs uppercase tracking-[0.1em] text-plate-text/60">
                  <span className="w-14 shrink-0">level</span>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={Math.round((window?.level ?? 0.42) * 100)}
                    onChange={(e) =>
                      setWindow({
                        level: Number(e.target.value) / 100,
                        width: window?.width ?? 1,
                      })
                    }
                    className="h-1 w-full accent-jade-400"
                    aria-label="Window level: het midden van het grijswaardenbereik"
                  />
                  <span className="w-8 shrink-0 text-right tabular-nums text-plate-text/80">
                    {Math.round((window?.level ?? 0.42) * 100)}
                  </span>
                </label>
                <label className="flex items-center gap-2 font-mono text-3xs uppercase tracking-[0.1em] text-plate-text/60">
                  <span className="w-14 shrink-0">width</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={Math.round((window?.width ?? 1) * 100)}
                    onChange={(e) =>
                      setWindow({
                        level: window?.level ?? 0.42,
                        width: Number(e.target.value) / 100,
                      })
                    }
                    className="h-1 w-full accent-jade-400"
                    aria-label="Window width: hoe breed het getoonde bereik is"
                  />
                  <span className="w-8 shrink-0 text-right tabular-nums text-plate-text/80">
                    {Math.round((window?.width ?? 1) * 100)}
                  </span>
                </label>
                <div className="flex items-center gap-1.5 sm:col-span-2">
                  <span className="w-14 shrink-0 font-mono text-3xs uppercase tracking-[0.1em] text-plate-text/60">
                    kleur
                  </span>
                  {(['hotmetal', 'bone', 'inverse', 'grey'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRamp(option)}
                      aria-pressed={(ramp ?? 'hotmetal') === option}
                      className={[
                        'rounded-full border px-2 py-0.5 font-mono text-3xs uppercase tracking-[0.08em] transition-colors',
                        (ramp ?? 'hotmetal') === option
                          ? 'border-white/60 bg-white/15 text-plate-text'
                          : 'border-white/15 text-plate-text/60 hover:border-white/35 hover:text-plate-text/80',
                      ].join(' ')}
                    >
                      {option === 'hotmetal'
                        ? 'pet'
                        : option === 'bone'
                          ? 'bot'
                          : option === 'inverse'
                            ? 'print'
                            : 'grijs'}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setWindow(teachingCase.images[0].window);
                      setRamp(null);
                    }}
                    className="ml-auto font-mono text-3xs uppercase tracking-[0.08em] text-plate-text/60 underline decoration-white/20 underline-offset-2 hover:text-plate-text/80"
                  >
                    reset
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2.5">
                <span className="font-mono text-3xs uppercase tracking-[0.12em] text-plate-text/70">
                  synthetisch · model
                </span>
                <button
                  onClick={() => setRevealed((v) => !v)}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-2xs text-plate-text/70 transition-colors hover:border-white/40 hover:text-plate-text"
                >
                  {revealed ? <EyeOff size={11} /> : <Eye size={11} />}
                  {revealed ? 'Labels verbergen' : 'Toon hot spots'}
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-soft sm:p-7">
              {!revealed && teachingCase.differential && (
                <fieldset>
                  <legend className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                    Wat is uw differentiaaldiagnose?
                  </legend>
                  <div className="mt-3 space-y-2">
                    {teachingCase.differential.options.map((option, index) => (
                      <label
                        key={option}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors',
                          choice === index
                            ? 'border-cobalt-400 bg-cobalt-50/60 text-ink-900'
                            : 'border-ink-150 text-ink-700 hover:border-ink-300 hover:bg-global-wash/60'
                        )}
                      >
                        <input
                          type="radio"
                          name={`differentiaal-${teachingCase.id}`}
                          value={index}
                          checked={choice === index}
                          onChange={() => setChoice(index)}
                          className="mt-0.5 h-4 w-4 accent-cobalt-600"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <button
                onClick={() => setRevealed(true)}
                className="btn-primary mt-5 w-full sm:w-auto"
                aria-expanded={revealed}
                disabled={!revealed && Boolean(teachingCase.differential) && choice === null}
              >
                {revealed ? 'Bevindingen zichtbaar' : 'Onthul bevindingen en diagnose'}
              </button>

              {!revealed && teachingCase.differential && choice === null && (
                <p className="mt-2 text-2xs text-ink-400">
                  Kies eerst een differentiaaldiagnose — dat maakt het onthullen zinvol.
                </p>
              )}

              {revealed ? (
                <div className="mt-6 animate-fade-up space-y-5">
                  <div>
                    <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                      Bevindingen
                    </h2>
                    <p className="prose-clinical mt-2">{teachingCase.findings}</p>
                  </div>
                  <div>
                    <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                      Impressie
                    </h2>
                    <p className="prose-clinical mt-2">{teachingCase.impression}</p>
                  </div>
                  <div className="rounded-2xl border border-jade-200 bg-jade-50/60 p-5">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-jade-900">
                      <Stethoscope size={15} /> Diagnose
                    </h2>
                    <p className="mt-1.5 text-base font-medium text-jade-900">
                      {teachingCase.diagnosis}
                    </p>
                    {teachingCase.differential && choice !== null && (
                      <p className="mt-3 flex items-start gap-2 border-t border-jade-200 pt-3 text-xs leading-relaxed text-jade-900">
                        {choice === teachingCase.differential.answer ? (
                          <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {choice === teachingCase.differential.answer
                            ? 'Uw differentiaaldiagnose klopte.'
                            : `U koos "${teachingCase.differential.options[choice]}". Het beste antwoord is "${teachingCase.differential.options[teachingCase.differential.answer]}".`}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-ink-200 bg-global-wash/40 p-6 text-center">
                  <EyeOff size={20} className="mx-auto text-ink-300" />
                  <p className="mt-2 text-sm font-medium text-ink-500">
                    Bevindingen zijn verborgen
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-ink-400">
                    Beschrijf eerst zelf wat u ziet: opnamepatroon, symmetrie, fysiologische
                    structuren en afwijkende foci.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-semibold tracking-tight text-ink-950">Leerpunten</h2>
              <ul className="mt-3 space-y-2">
                {teachingCase.teachingPoints.map((point) => (
                  <li
                    key={point}
                    className="flex gap-2.5 rounded-xl border border-ink-100 bg-white p-3.5"
                  >
                    <Lightbulb size={15} className="mt-0.5 shrink-0 text-sand-500" />
                    <span className="text-xs leading-relaxed text-ink-600">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-6">
              <ButtonLink
                to="/academie/casussen"
                variant="ghost"
                iconLeft={<ArrowLeft size={14} />}
              >
                Alle casussen
              </ButtonLink>
              <ButtonLink
                to={`/academie/casussen/${next.id}`}
                variant="outline"
                iconRight={<ArrowRight size={14} />}
              >
                Volgende: {next.title.split(' ').slice(0, 3).join(' ')}…
              </ButtonLink>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
              <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                Patiëntprofiel
              </h2>
              <dl className="mt-3 space-y-2 text-xs">
                {[
                  ['Leeftijd', `${teachingCase.patientAge} jaar`],
                  ['Geslacht', teachingCase.sex === 'M' ? 'man' : 'vrouw'],
                  ['Modaliteit', teachingCase.modality],
                  ['Tracer', teachingCase.tracer],
                  ['Niveau', teachingCase.difficulty],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-3 border-b border-ink-100 pb-2 last:border-0"
                  >
                    <dt className="text-ink-400">{k}</dt>
                    <dd className="text-right font-medium text-ink-800">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <button
              onClick={() => {
                const isCurrentlySaved = saved.includes(teachingCase.id);
                setSaved((prev) =>
                  prev.includes(teachingCase.id)
                    ? prev.filter((s) => s !== teachingCase.id)
                    : [...prev, teachingCase.id]
                );
                pushNotice(isCurrentlySaved ? 'Casus verwijderd uit bewaard.' : 'Casus bewaard.');
              }}
              className={cn('btn w-full', isSaved ? 'btn-jade' : 'btn-outline')}
            >
              {isSaved ? <CheckCircle2 size={15} /> : <Bookmark size={15} />}
              {isSaved ? 'Opgeslagen' : 'Casus bewaren'}
            </button>

            <div className="rounded-3xl border border-ink-100 bg-white p-5">
              <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                Andere casussen
              </h2>
              <ul className="mt-3 space-y-1">
                {CASES.filter((c) => c.id !== teachingCase.id).map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/academie/casussen/${c.id}`}
                      className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-xs text-ink-600 transition-colors hover:bg-global-wash hover:text-ink-950"
                    >
                      <span className="truncate">{c.title}</span>
                      <ChevronRight size={13} className="shrink-0 text-ink-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
