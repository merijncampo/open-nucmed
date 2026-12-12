import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Syringe, XCircle } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { Alert } from '../components/ui/Feedback';
import {
  BENCH_MINUTES,
  ELUTION_EFFICIENCY,
  LABELLING_YIELD,
  UNIT_DOSE_MBq,
  runLabelling,
  type Finding,
  type FindingLevel,
} from '../lib/hotlab';
import { number } from '../lib/format';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';
import { ViewportGrid } from '../components/visual/ViewportGrid';

/**
 * The hotlab simulator: elute a 99Mo/99mTc generator, label, and see what the
 * syringe actually contains. The numbers come from `src/lib/hotlab.ts`, which is
 * unit-tested against the half-lives and the 24-hour equilibrium technologists
 * are taught. Nothing here is a protocol — the page says that twice, in the
 * places where a number could be mistaken for advice.
 */

const STEPS = [
  {
    id: 1,
    title: 'Generator',
    detail: 'Hoe lang is er niet geëlueerd, en hoeveel 99Mo staat er op de kolom?',
  },
  {
    id: 2,
    title: 'Elutie',
    detail: 'Hoeveel 99mTc-pertechnetaat komt er van de kolom?',
  },
  {
    id: 3,
    title: 'Labeling',
    detail: 'Hoeveel daarvan bindt aan de tracer, en hoe zuiver is het product?',
  },
  {
    id: 4,
    title: 'Toediening',
    detail: 'Wat zit er in de spuit wanneer de patiënt hem krijgt?',
  },
] as const;

const LEVEL_STYLE: Record<FindingLevel, { icon: typeof CheckCircle2; className: string }> = {
  ok: { icon: CheckCircle2, className: 'text-jade-700' },
  warn: { icon: AlertTriangle, className: 'text-ember-700' },
  fail: { icon: XCircle, className: 'text-ember-700' },
};

function FindingRow({ finding }: { finding: Finding }) {
  const { icon: Icon, className } = LEVEL_STYLE[finding.level];
  return (
    <li className="flex items-start gap-2.5">
      <Icon size={15} className={cn('mt-0.5 shrink-0', className)} aria-hidden="true" />
      <span className="text-sm leading-relaxed text-ink-700">{finding.text}</span>
    </li>
  );
}

/** A labelled slider that keeps its value readable without hovering. */
function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  display,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  hint?: string;
  onChange: (value: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="field-label mb-0">
          {label}
        </label>
        <span className="font-mono text-xs tabular-nums text-ink-700">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full"
        style={{ ['--fill' as string]: `${fill}%` }}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-relaxed text-ink-400">
          {hint}
        </p>
      )}
    </div>
  );
}

export function HotlabPage() {
  const [generatorMBq, setGeneratorMBq] = useState(25_000);
  const [grewHours, setGrewHours] = useState(24);
  const [elutionEfficiency, setElutionEfficiency] = useState<number>(ELUTION_EFFICIENCY.typical);
  const [labellingYield, setLabellingYield] = useState<number>(LABELLING_YIELD.typical);
  const [benchMinutes, setBenchMinutes] = useState<number>(BENCH_MINUTES.typical);

  useSeo({
    title: 'Hotlab-simulator — elutie, labeling en rendement',
    description:
      'Doorloop een 99mTc-labeling: laat de generator uitgroeien, elueer, label en zie rendement, radiochemische zuiverheid en de extra dosis van vrij pertechnetaat.',
    path: '/academie/hotlab',
  });

  const run = useMemo(
    () =>
      runLabelling({
        generatorMBq,
        grewHours,
        elutionEfficiency,
        labellingYield,
        benchMinutes,
      }),
    [generatorMBq, grewHours, elutionEfficiency, labellingYield, benchMinutes]
  );

  const worst: FindingLevel = run.findings.some((f) => f.level === 'fail')
    ? 'fail'
    : run.findings.some((f) => f.level === 'warn')
      ? 'warn'
      : 'ok';

  const reset = () => {
    setGeneratorMBq(25_000);
    setGrewHours(24);
    setElutionEfficiency(ELUTION_EFFICIENCY.typical);
    setLabellingYield(LABELLING_YIELD.typical);
    setBenchMinutes(BENCH_MINUTES.typical);
  };

  return (
    <>
      <PageHeader
        eyebrow="Academie · Radiopharmacy"
        title="Hotlab-simulator"
        accent="van elutie tot spuit"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Hotlab-simulator' }]}
        description="Vier stappen, dezelfde wiskunde als op de afdeling: laat de generator uitgroeien, elueer, label en bekijk wat er werkelijk in de spuit zit. Alle waarden zijn didactisch — uw eigen protocol is leidend."
        meta={
          <>
            <span className="chip-jade">99Mo → 99mTc</span>
            <span className="chip">gesloten vorm</span>
            <span className="chip">geen patiëntgegevens</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
          {/* Controls */}
          <div className="space-y-5">
            <section aria-labelledby="controls" className="card p-5">
              <h2
                id="controls"
                className="text-base font-display font-extrabold text-ink-900 tracking-tight"
              >
                Uw run
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-400">
                Sleep en kijk hoe het rendement meebeweegt. De beginwaarden zijn een typische
                ochtend op een afdeling.
              </p>

              <div className="mt-5 space-y-5">
                <Slider
                  id="generator"
                  label="Generatoractiviteit (99Mo)"
                  value={generatorMBq}
                  min={5_000}
                  max={50_000}
                  step={1_000}
                  display={`${number(generatorMBq / 1000, 1)} GBq`}
                  hint="Activiteit op de kolom bij kalibratie. Een nieuwe generator zit rond 25 GBq."
                  onChange={setGeneratorMBq}
                />
                <Slider
                  id="grew"
                  label="Uitgroei sinds vorige elutie"
                  value={grewHours}
                  min={1}
                  max={48}
                  display={`${grewHours} uur`}
                  hint="Na 24 uur is het evenwicht bereikt; later neemt de 99Mo zelf af."
                  onChange={setGrewHours}
                />
                <Slider
                  id="efficiency"
                  label="Elutierendement"
                  value={Math.round(elutionEfficiency * 100)}
                  min={ELUTION_EFFICIENCY.min * 100}
                  max={ELUTION_EFFICIENCY.max * 100}
                  display={`${Math.round(elutionEfficiency * 100)}%`}
                  hint="Hoeveel van het beschikbare 99mTc deze elutie meeneemt. 60–80% is gangbaar."
                  onChange={(value) => setElutionEfficiency(value / 100)}
                />
                <Slider
                  id="yield"
                  label="Labelingsrendement"
                  value={Math.round(labellingYield * 100)}
                  min={LABELLING_YIELD.min * 100}
                  max={LABELLING_YIELD.max * 100}
                  display={`${Math.round(labellingYield * 100)}%`}
                  hint="Het deel dat aan de tracer bindt. Onder 95% zuiverheid keurt u het product af."
                  onChange={(value) => setLabellingYield(value / 100)}
                />
                <Slider
                  id="bench"
                  label="Tijd op de bank"
                  value={benchMinutes}
                  min={BENCH_MINUTES.min}
                  max={BENCH_MINUTES.max}
                  step={5}
                  display={`${benchMinutes} min`}
                  hint="Elke 6 uur halveert de activiteit; na een uur is er nog 89% over."
                  onChange={setBenchMinutes}
                />
              </div>

              <button type="button" onClick={reset} className="btn-ghost btn-sm mt-5 w-full">
                Terug naar de standaardrun
              </button>
            </section>

            <section aria-labelledby="steps" className="card p-5">
              <h2
                id="steps"
                className="text-base font-display font-extrabold text-ink-900 tracking-tight"
              >
                De vier stappen
              </h2>
              <ol className="mt-3 space-y-3">
                {STEPS.map((step) => (
                  <li key={step.id} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-950 font-mono text-2xs text-white">
                      {step.id}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink-900">{step.title}</span>
                      <span className="block text-xs leading-relaxed text-ink-500">
                        {step.detail}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Result */}
          <div className="space-y-5">
            <section aria-labelledby="result" className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
                <h2
                  id="result"
                  className="text-base font-display font-extrabold text-ink-900 tracking-tight"
                >
                  Uw resultaat
                </h2>
                {/* One sentence for screen readers: a live region on the whole card
                    would re-read every number on each slider step. */}
                <p aria-live="polite" className="sr-only">
                  {`${number(run.purity * 100, 1)} procent zuiver, ${number(
                    run.patientMBq,
                    0
                  )} megabecquerel in de spuit, ${
                    worst === 'ok'
                      ? 'product bruikbaar'
                      : worst === 'warn'
                        ? 'aandachtspunt'
                        : 'afkeuren'
                  }.`}
                </p>
                <span
                  className={cn(
                    'chip',
                    worst === 'ok' && 'chip-jade',
                    worst === 'fail' && 'border-ember-200 bg-ember-50 text-ember-800'
                  )}
                >
                  {worst === 'ok'
                    ? 'product bruikbaar'
                    : worst === 'warn'
                      ? 'aandachtspunt'
                      : 'afkeuren'}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-px bg-ink-100 sm:grid-cols-4">
                {[
                  { label: 'Geëlueerd', value: number(run.elutedMBq / 1000, 2), unit: 'GBq' },
                  { label: 'Gebonden', value: number(run.boundMBq / 1000, 2), unit: 'GBq' },
                  {
                    label: 'Zuiverheid',
                    value: number(run.purity * 100, 1),
                    unit: '%',
                  },
                  { label: 'In de spuit', value: number(run.patientMBq, 0), unit: 'MBq' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white px-4 py-4">
                    <dt className="label-micro-sm text-ink-400">{stat.label}</dt>
                    <dd className="mt-1 font-display text-2xl leading-none text-ink-950 tracking-tighter">
                      {stat.value}
                      <span className="ml-1 font-sans text-xs font-medium text-ink-500">
                        {stat.unit}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="px-5 py-5">
                <ul className="space-y-3">
                  {run.findings.map((finding) => (
                    <FindingRow key={finding.id} finding={finding} />
                  ))}
                </ul>

                <div className="mt-5 rounded-2xl bg-global-wash p-4">
                  <div className="flex items-center gap-2">
                    <Syringe size={15} className="text-ink-500" aria-hidden="true" />
                    <p className="text-sm font-semibold text-ink-900">
                      Wat er meekomt in de patiëntdosis
                    </p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                    Een unitdosis van {UNIT_DOSE_MBq} MBq bevat{' '}
                    <strong className="font-semibold text-ink-900">
                      {number(run.freeInDoseMBq, 0)} MBq
                    </strong>{' '}
                    vrij pertechnetaat. Dat is goed voor ongeveer{' '}
                    <strong className="font-semibold text-ink-900">
                      {number(run.extraDoseMSv, 2)} mSv
                    </strong>{' '}
                    extra effectieve dosis, bovenop de dosis van de tracer zelf. Bij een goede
                    labeling is dat een fractie; bij 60% zuiverheid is het meer dan een derde van
                    een botscan.
                  </p>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-ink-400">
                  De {number(run.usedFraction * 100, 1)}% van de eluaat die niet in deze dosis gaat,
                  blijft in de vial en vervalt daar — of gaat naar de volgende patiënt. Eén elutie
                  bedient zo meerdere onderzoeken.
                </p>
              </div>
            </section>

            <ViewportGrid />

            <Alert tone="info" title="Didactisch model, geen protocol" className="mt-2">
              De halfwaardetijden en de evenwichtsformule zijn de echte; de aannames over rendement,
              labeling en dosis zijn representatief maar niet uw afdeling. Voor een keuze over een
              echte bereiding gelden altijd het protocol, de vergunning en de kwaliteitscontrole van
              uw eigen radiopharmacy.
            </Alert>

            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/academie/isotopen" variant="outline">
                Verder met het isotopenlab
              </ButtonLink>
              <ButtonLink to="/academie/casussen" variant="ghost">
                Oefen met een casus
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
