import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Clock,
  Gauge,
  Info,
  MoveVertical,
  Radio,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { BiodistributionMap } from '../components/visual/BiodistributionMap';
import { Sparkline, type SparkSeries } from '../components/visual/Sparkline';
import { RADIONUCLIDES } from '../content/radionuclides';
import { useSeo } from '../lib/seo';
import {
  ORGAN_BY_ID,
  type Organ,
  TRACERS,
  TRACER_BY_ID,
  bestAcquisition,
  curves,
  decayAt,
  detectability,
  fieldAt,
  formatMinutes,
  minutesFromProgress,
  ratio,
  targetToBackground,
  type OrganId,
} from '../lib/biodistribution';
import { drive, prefersReducedMotion } from '../lib/scroll';
import { cn } from '../lib/utils';

/**
 * De biodistributiekaart: de tijdas is de camera.
 *
 * De opbouw is bewust één moment, geen verzameling kaarten. De bezoeker scrollt
 * door een sectie van 320svh; binnen die sectie staat de kaart stil en schuift de
 * klok van injectie naar 24 uur. Wat er in die beweging gebeurt is de hele inhoud
 * van de pagina: de tracer komt op, verdeelt zich, en verdwijnt — deels doordat het
 * weefsel hem kwijtraakt, deels doordat de nuclide vervalt.
 *
 * Waarom dit geen "grafiekje met een schuif" is: de kaart, de tellers en de
 * sparkline lezen allemaal uit dezelfde functie op dezelfde minuut. Er is geen
 * tweede waarheid die uit de pas kan lopen.
 *
 * Eén waarschuwing die op de pagina staat en hier in de code: dit is een model. De
 * vormen en de volgorde zijn klinisch, de getallen zijn relatief, en niemand hoort
 * hier een dosis of een SUV uit te halen.
 */

const NUCLIDE = (id: string) => RADIONUCLIDES.find((n) => n.id === id)!;

const STAGE_VH = 320;

/** De kleur van een orgaan in de sparkline: hetzelfde groen als op de kaart. */
const LINE_COLORS: Partial<Record<OrganId, string>> = {
  tumor: '#a8f0d3',
  cortex: '#63d3ab',
  lever: '#1a8f70',
  nieren: '#0b5747',
  blaas: '#f2fff9',
  skelet: '#63d3ab',
  long: '#63d3ab',
  milt: '#0b8f74',
  speeksel: '#2bb896',
  myocard: '#13866c',
  darmen: '#0f6f5a',
  bloed: '#4a7a70',
};

export function BiodistributionPage() {
  useSeo({
    title: 'Biodistributie in de tijd — waar gaat een tracer naartoe?',
    description:
      'Scroll van injectie naar 24 uur en zie hoe vijf veelgebruikte tracers zich verdelen, stapelen en uitscheiden. Met de fysica van het verval en de valkuilen per orgaan.',
    path: '/biodistributie',
  });

  return (
    <>
      <PageHeader
        eyebrow="Academie · Fysiologie"
        title="Waar gaat de"
        accent="tracer?"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Biodistributie' }]}
        description="Een scan is geen foto van een orgaan. Het is een afdruk van waar een stof op dít moment is — en dat verandert met de minuut. Scroll door de tijd en zie het gebeuren."
        meta={
          <>
            <span className="chip-jade">{TRACERS.length} tracers</span>
            <span className="chip">5 organen uitgelicht</span>
            <span className="chip">geen patiëntbeeld</span>
          </>
        }
        aside={
          <div className="card p-5">
            <p className="kicker text-ink-400">Wat u hier ziet</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Vijf profielen, opgebouwd uit de biokinetiek zoals die in de literatuur beschreven
              staat. Relatieve gewichten, geen SUV's — bedoeld om te leren kijken, niet om een dosis
              af te lezen.
            </p>
          </div>
        }
      />

      <TimeStage />

      <TraceExplorer />

      <div className="wrap pb-20">
        <Alert tone="info" title="Een model, geen meting">
          De curven komen uit vier tijdconstanten per orgaan — opkomst, snelle klaring, langzame
          retentie en een relatief gewicht. Die zijn gekozen op basis van de beschreven biokinetiek,
          niet gekalibreerd op een camera of een patiënt. Wat klopt is de volgorde en de verhouding;
          wat niet klopt is de absolute waarde. Gebruik dit om een patroon te herkennen, niet om een
          protocol te bepalen.
        </Alert>
      </div>
    </>
  );
}

/**
 * De plakkende sectie. Buiten React om: de scroll schrijft direct naar de DOM, en
 * React rendert alleen de regel tekst die op dat moment klopt.
 */
function TimeStage() {
  const [tracerId, setTracerId] = useState('fdg');
  const [minute, setMinute] = useState(0);
  const [selected, setSelected] = useState<OrganId | null>('tumor');
  const [reduced, setReduced] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const tracer = TRACER_BY_ID[tracerId];
  const nuclide = NUCLIDE(tracer.nuclide);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    const stage = stageRef.current;
    if (!stage) return;

    // Under reduced motion the section is not a scroll film: it renders one
    // sensible state (the acquisition time) and stays there. The stage collapses
    // to a single screen so there is no dead scroll to sit through.
    if (prefersReducedMotion()) {
      setMinute(tracer.acquisitionMinutes);
      return;
    }

    return drive(stage, (progress) => {
      // 8% at the start and 8% at the end is scroll the visitor uses to arrive and
      // leave; without it the first and last frame are only visible for an instant.
      const p = Math.min(1, Math.max(0, (progress - 0.06) / 0.86));
      const minutes = minutesFromProgress(p, 1440);
      setMinute(minutes);
    });
  }, [tracer.acquisitionMinutes]);

  // Choosing another tracer restarts the frame at the acquisition time, where the
  // scan is actually made. Otherwise the visitor compares a 60-minute FDG scan
  // with a 3-hour bone scan without noticing.
  const chooseTracer = (id: string) => {
    setTracerId(id);
    if (reduced) setMinute(TRACER_BY_ID[id].acquisitionMinutes);
  };

  const { field } = useMemo(
    () => fieldAt(tracer, nuclide, minute),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tracer, minute]
  );

  const decay = decayAt(nuclide, minute);
  const tbr = targetToBackground(tracer, nuclide, minute);
  const best = useMemo(() => bestAcquisition(tracer, nuclide), [tracer, nuclide]);
  const bestDetect = useMemo(
    () => detectability(tracer, nuclide, best.minutes),
    [tracer, nuclide, best.minutes]
  );
  const nowDetect = detectability(tracer, nuclide, minute);

  const series = useMemo<SparkSeries[]>(() => {
    const all = curves(tracer, nuclide, 1440, 96);
    return all
      .filter((s) => {
        const value = field[s.id] ?? 0;
        return value > 0.08 || s.id === selected;
      })
      .sort((a, b) => (field[b.id] ?? 0) - (field[a.id] ?? 0))
      .map((s) => ({
        id: s.id,
        points: s.points,
        color: LINE_COLORS[s.id] ?? '#63d3ab',
        label: ORGAN_BY_ID[s.id].label,
        emphasis: s.id === selected,
      }));
    // `field` is derived from tracer+minute, so those two are the real inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracer, nuclide, selected, Math.round(minute / 5)]);

  const organ = selected ? ORGAN_BY_ID[selected] : null;
  const organValue = selected ? (field[selected] ?? 0) : 0;
  const kinetics = selected ? tracer.kinetics[selected] : undefined;

  return (
    <section
      ref={stageRef}
      className={cn('relative bg-ink-950', !reduced && 'motion-reduce:!h-auto')}
      style={reduced ? undefined : { height: `${STAGE_VH}svh` }}
      aria-label="Biodistributie in de tijd"
    >
      <div className="sticky top-0 flex min-h-[100svh] flex-col overflow-hidden">
        {/* A faint field of the detector, not a decorative gradient. */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(60% 50% at 30% 40%, rgba(111,174,247,0.16), transparent 70%), radial-gradient(50% 40% at 75% 20%, rgba(111,174,247,0.08), transparent 70%)',
          }}
        />

        <div className="relative mx-auto flex w-full max-w-[88rem] flex-1 flex-col px-4 py-4 sm:px-6 sm:py-6">
          {/* ── The instrument bar ────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/10 pb-3">
            <span className="flex items-center gap-2 kicker-on-dark">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-jade-400 opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-jade-400" />
              </span>
              Live model
            </span>
            <span className="font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-plate-text/60">
              synthetisch · geen patiëntbeeld
            </span>
            <div className="ml-auto flex items-center gap-1">
              {TRACERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => chooseTracer(option.id)}
                  aria-pressed={option.id === tracerId}
                  className={cn(
                    'rounded-full px-2.5 py-1 font-mono text-3xs uppercase tracking-[0.12em] transition-colors duration-200',
                    option.id === tracerId
                      ? 'bg-jade-400 text-ink-950'
                      : 'text-plate-text/60 hover:bg-white/10 hover:text-plate-text/90'
                  )}
                >
                  {option.short}
                </button>
              ))}
            </div>
          </div>

          {/* ── The readout: time, activity, contrast ─────────────────────── */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 py-3 sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-10">
            <Readout
              label="Tijd na injectie"
              value={minute < 1 ? '0' : formatMinutes(minute)}
              hint={minute < 1 ? 'net na injectie' : 'de camera staat open'}
              big
            />
            <Readout
              label="Restactiviteit"
              value={`${Math.round(decay * 100)}%`}
              hint={`${nuclide.halfLifeLabel} halveringstijd`}
            />
            <Readout
              label="Doel: achtergrond"
              value={tracer.background?.length ? ratio(tbr) : '—'}
              hint={
                tracer.background?.length
                  ? 'voorbeeldlaesie vs. lever en bloed'
                  : 'geen laesie bij een perfusiescan'
              }
            />
            <Readout
              label="Detecteerbaarheid"
              value={`${Math.round((nowDetect / Math.max(bestDetect, 1e-9)) * 100)}%`}
              hint={`optimum rond ${formatMinutes(best.minutes)}`}
              tone={nowDetect / bestDetect > 0.85 ? 'good' : undefined}
            />
          </div>

          {/* ── The scan, the organ panel, the curves ─────────────────────── */}
          <div className="grid flex-1 gap-4 pb-2 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="relative mx-auto flex w-full max-w-sm items-center lg:max-w-none">
              <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
                <BiodistributionMap
                  field={field}
                  selected={selected}
                  onSelect={setSelected}
                  className="h-full w-full"
                />
                <ScanOverlay tracer={tracer.name} minute={minute} modality={tracer.modality} />
              </div>
              {/* The time axis, as a rail beside the scan. On a phone it sits under
                  the image, still tied to the same scroll. */}
              <div className="pointer-events-none absolute inset-y-6 right-1 flex w-1 flex-col justify-between">
                <span className="h-full w-px bg-gradient-to-b from-jade-400/70 via-jade-400/25 to-transparent" />
              </div>
            </div>

            <OrganPanel
              organId={selected}
              organ={organ}
              value={organValue}
              kinetics={kinetics}
              tracer={tracer}
              field={field}
              onSelect={setSelected}
            />

            <div className="flex min-h-0 flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-3xs font-extrabold uppercase tracking-[0.16em] text-plate-text/60">
                  Opname per orgaan · 24 uur
                </h2>
                <span className="font-mono text-3xs text-plate-text/60">% van max</span>
              </div>
              <Sparkline
                series={series}
                cursor={minute}
                className="mt-2 w-full flex-1 text-plate-text/60"
                ariaLabel={`Verloop van de opname per orgaan over 24 uur, met de cursor op ${formatMinutes(minute)}.`}
              />
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {series.slice(0, 5).map((s) => (
                  <span
                    key={s.id}
                    className="flex items-center gap-1.5 font-mono text-3xs text-plate-text/60"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.label}
                  </span>
                ))}
              </div>
              <p className="mt-3 border-t border-white/10 pt-2 text-2xs leading-relaxed text-plate-text/60">
                {tracer.mechanism}
              </p>
            </div>
          </div>

          {/* ── The hint that this is scrollable ─────────────────────────── */}
          <div className="flex items-center justify-center gap-2 pt-1 text-plate-text/60">
            <MoveVertical size={12} aria-hidden="true" />
            <span className="font-display text-3xs font-extrabold uppercase tracking-[0.2em]">
              {minute < 1439 ? 'scroll om de tijd te laten lopen' : 'einde van het venster'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Readout({
  label,
  value,
  hint,
  big,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  big?: boolean;
  tone?: 'good';
}) {
  return (
    <div className="min-w-0">
      <p className="font-display text-3xs font-extrabold uppercase tracking-[0.16em] text-plate-text/60">
        {label}
      </p>
      <p
        className={cn(
          'font-mono tabular-nums tracking-tight',
          big ? 'text-2xl text-plate-text sm:text-3xl' : 'text-lg text-plate-text/90',
          tone === 'good' && 'text-jade-300'
        )}
      >
        {value}
      </p>
      {hint && <p className="truncate font-mono text-3xs text-plate-text/60">{hint}</p>}
    </div>
  );
}

/** De tekst in de hoek van het beeld: zoals een workstation hem toont. */
function ScanOverlay({
  tracer,
  minute,
  modality,
}: {
  tracer: string;
  minute: number;
  modality: string;
}) {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between font-mono text-3xs uppercase tracking-[0.12em] text-plate-text/60">
        <span>{tracer}</span>
        <span>{modality}</span>
      </div>
      <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-end justify-between font-mono text-3xs uppercase tracking-[0.12em] text-plate-text/60">
        <span className="tabular-nums">T+{minute < 1 ? '0' : Math.round(minute)} min</span>
        <span className="text-plate-text/60">MIP · window auto</span>
      </div>
    </>
  );
}

/** Het detailpaneel: dit is de plek waar de klinische inhoud zit. */
function OrganPanel({
  organId,
  organ,
  value,
  kinetics,
  tracer,
  field,
  onSelect,
}: {
  organId: OrganId | null;
  organ: Organ | null;
  value: number;
  kinetics?: { onsetMinutes: number; fastMinutes: number; slowMinutes: number; weight: number };
  tracer: (typeof TRACERS)[number];
  field: Record<string, number>;
  onSelect: (id: OrganId | null) => void;
}) {
  const hot = Object.entries(field)
    .filter(([, v]) => v > 0.3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="flex min-h-0 flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
      {organ ? (
        <>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="kicker-on-dark">{organ.region}</p>
              <h2 className="mt-0.5 text-lg font-semibold leading-tight tracking-tight text-plate-text">
                {organ.label}
              </h2>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl tabular-nums text-plate-text">
                {Math.round(value * 100)}%
              </p>
              <p className="font-display text-3xs font-extrabold uppercase tracking-[0.1em] text-plate-text/60">
                van maximum
              </p>
            </div>
          </div>

          {/* The uptake bar: proportional, so "60%" looks like 60%. */}
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-jade-600 to-jade-300 transition-[width] duration-100"
              style={{ width: `${Math.max(2, value * 100)}%` }}
            />
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-plate-text/65">{organ.note}</p>

          <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-2">
            <Kine
              label="Opkomst"
              value={`T½ ${kinetics ? Math.round(kinetics.onsetMinutes) : '—'} min`}
            />
            <Kine
              label="Klaring"
              value={`T½ ${kinetics ? Math.round(kinetics.fastMinutes) : '—'} min`}
            />
            <Kine
              label="Retentie"
              value={`T½ ${kinetics ? Math.round(kinetics.slowMinutes / 60) : '—'} u`}
            />
          </div>

          <div className="mt-2.5 border-t border-white/10 pt-2">
            <p className="text-2xs leading-relaxed text-plate-text/60">
              <span className="font-semibold text-plate-text/80">Valkuil. </span>
              {tracer.pitfalls.find((p) => p.toLowerCase().includes(organ.label.toLowerCase())) ??
                tracer.physiologic}
            </p>
          </div>

          <p className="mt-auto pt-2 font-mono text-3xs uppercase tracking-[0.12em] text-plate-text/25">
            klik een orgaan om te wisselen
          </p>
        </>
      ) : (
        <>
          <h2 className="font-display text-3xs font-extrabold uppercase tracking-[0.16em] text-plate-text/60">
            Nu het heetst
          </h2>
          <ul className="mt-2 space-y-1.5">
            {hot.map(([id, v]) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelect(id as OrganId)}
                  className="flex w-full items-center gap-2 text-left text-xs text-plate-text/70 transition-colors hover:text-plate-text"
                >
                  <span className="w-24 shrink-0 truncate">{ORGAN_BY_ID[id as OrganId].label}</span>
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span
                      className="block h-full rounded-full bg-jade-400"
                      style={{ width: `${v * 100}%` }}
                    />
                  </span>
                  <span className="w-8 shrink-0 text-right font-mono tabular-nums text-plate-text/60">
                    {Math.round(v * 100)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-3 font-mono text-3xs uppercase tracking-[0.12em] text-plate-text/25">
            klik een orgaan in het beeld
          </p>
        </>
      )}
      <input type="hidden" value={organId ?? ''} />
    </div>
  );
}

function Kine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-plate-text/30">
        {label}
      </p>
      <p className="font-mono text-3xs tabular-nums text-plate-text/70">{value}</p>
    </div>
  );
}

/**
 * De sectie onder de film: alles wat niet in beweging past.
 *
 * Per tracer: waarom op dat tijdstip, wat je normaal ziet, waar het misgaat, en de
 * link naar het echte onderzoek. De inhoud komt uit `biodistribution.ts`, zodat de
 * tekst en het model niet uit elkaar kunnen lopen.
 */
function TraceExplorer() {
  const [open, setOpen] = useState<string | null>('fdg');

  return (
    <div className="wrap py-16 sm:py-20">
      <div className="max-w-3xl">
        <div className="mb-3 flex items-center gap-3">
          <span className="h-px w-8 bg-jade-500" />
          <span className="eyebrow text-ink-500">Vijf tracers, vijf gedragingen</span>
        </div>
        <h2 className="display text-3xl tracking-tighter text-ink-950 sm:text-4xl">
          Dezelfde camera, een heel ander beeld
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-500">
          Glucose, receptor, botombouw, capillaire trapping. Vier mechanismen die samen bijna alles
          afdekken wat een afdeling per dag doet — en elk met een eigen tijdstip waarop de opname
          leesbaar is.
        </p>
      </div>

      <div className="mt-10 space-y-3">
        {TRACERS.map((tracer) => {
          const nuclide = NUCLIDE(tracer.nuclide);
          const isOpen = open === tracer.id;
          const best = bestAcquisition(tracer, nuclide);
          return (
            <div
              key={tracer.id}
              className={cn(
                'overflow-hidden rounded-2xl border bg-white transition-colors duration-300',
                isOpen ? 'border-ink-900/15 shadow-soft' : 'border-ink-100'
              )}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : tracer.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 p-4 text-left sm:gap-5 sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-950 font-mono text-3xs text-jade-300">
                  {tracer.short.slice(0, 3)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold tracking-tight text-ink-950">
                    {tracer.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-ink-500">
                    {tracer.modality} · opname op {formatMinutes(tracer.acquisitionMinutes)} ·{' '}
                    {nuclide.halfLifeLabel} halveringstijd
                  </span>
                </span>
                <span className="hidden shrink-0 text-right sm:block">
                  <span className="block font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                    beste contrast
                  </span>
                  <span className="block font-mono text-xs tabular-nums text-ink-700">
                    {formatMinutes(best.minutes)}
                  </span>
                </span>
                <ArrowRight
                  size={16}
                  className={cn(
                    'shrink-0 text-ink-400 transition-transform duration-300',
                    isOpen && 'rotate-90'
                  )}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="border-t border-ink-100 px-4 pb-5 pt-4 sm:px-5">
                  <div className="grid gap-5 lg:grid-cols-3">
                    <div>
                      <h3 className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                        <Clock size={12} aria-hidden="true" /> Waarom dit tijdstip
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">
                        {tracer.acquisitionReason}
                      </p>
                    </div>
                    <div>
                      <h3 className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                        <ScanLine size={12} aria-hidden="true" /> Normaal patroon
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">
                        {tracer.normalPattern}
                      </p>
                    </div>
                    <div>
                      <h3 className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                        <Gauge size={12} aria-hidden="true" /> Mechanisme
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">
                        {tracer.mechanism}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
                    <div>
                      <h3 className="text-2xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                        Waar het misgaat
                      </h3>
                      <ul className="mt-2 space-y-1.5">
                        {tracer.pitfalls.map((pitfall) => (
                          <li
                            key={pitfall}
                            className="flex gap-2 text-sm leading-relaxed text-ink-600"
                          >
                            <span
                              className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-ember-500"
                              aria-hidden="true"
                            />
                            {pitfall}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <div className="rounded-xl bg-jade-50 p-3">
                        <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-jade-800">
                          <Sparkles size={11} aria-hidden="true" /> Fysiologisch, dus geen afwijking
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-jade-900/80">
                          {tracer.physiologic}
                        </p>
                      </div>
                      <Link
                        to={`/onderzoeken/${tracer.procedure}`}
                        className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2.5 text-sm font-medium text-ink-800 transition-colors hover:border-ink-200 hover:bg-ink-50"
                      >
                        Naar het onderzoek
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* The three numbers that make the whole page understandable. */}
      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        <Fact
          icon={<Radio size={16} />}
          title="Twee klokken, niet één"
          body="De biologie ruimt op (klaring) en de nuclide vervalt (fysica). Bij 99mTc lijken die op elkaar; bij 68Ga is het verval zo snel dat de biologie het amper haalt. Daarom is een 68Ga-scan geen langzame 18F-scan."
        />
        <Fact
          icon={<Gauge size={16} />}
          title="Contrast is niet genoeg"
          body="Later scannen geeft meer contrast en minder fotonen. De bruikbare tijd is het punt waar die twee elkaar kruisen: contrast × √counts. Daar zit het protocoltijdstip, niet op het contrastmaximum."
        />
        <Fact
          icon={<ShieldCheck size={16} />}
          title="De blaas is geen laesie"
          body="Wat de nier uitscheidt verzamelt zich in de blaas. Op een botscan is dat na een paar uur het heetste punt van het hele beeld — en de meest voorkomende reden dat iemand een pseudolaesie ziet."
        />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <ButtonLink to="/academie/hotlab">
          <Activity size={14} aria-hidden="true" /> Naar de hotlab-simulator
        </ButtonLink>
        <ButtonLink to="/onderzoeken" variant="outline">
          Alle onderzoeken <ArrowRight size={14} aria-hidden="true" />
        </ButtonLink>
        <span className="flex items-center gap-1.5 text-xs text-ink-400">
          <Info size={12} aria-hidden="true" /> relatieve waarden, geen klinisch protocol
        </span>
      </div>
    </div>
  );
}

function Fact({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="card p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-950 text-jade-300">
        {icon}
      </div>
      <h3 className="mt-3 text-base font-semibold tracking-tight text-ink-950">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{body}</p>
    </div>
  );
}
