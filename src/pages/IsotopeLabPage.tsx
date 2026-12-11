import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  Atom,
  Beaker,
  Clock,
  Percent,
  RotateCcw,
  TrendingDown,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { RADIONUCLIDES } from '../content/radionuclides';
import {
  decayFraction,
  formatActivity,
  formatDuration,
  halfLivesElapsed,
  TIME_PRESETS,
} from '../lib/decay';
import { number } from '../lib/format';
import { PALETTE } from '../lib/palette';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

export function IsotopeLabPage() {
  const [isotopeId, setIsotopeId] = useState('tc99m');
  const [a0, setA0] = useState(500);
  const [elapsed, setElapsed] = useState(TIME_PRESETS[1].seconds);

  useSeo({
    title: 'Isotopenlab — verval en activiteit berekenen',
    description:
      'Interactieve vervalcalculator: kies een radionuclide, stel activiteit en tijd in en zie de restactiviteit, halveringstijden en dosisrelevantie.',
    path: '/academie/isotopen',
  });

  const isotope = RADIONUCLIDES.find((r) => r.id === isotopeId)!;

  const result = useMemo(() => {
    const factor = decayFraction(isotope.halfLifeSeconds, elapsed);
    return {
      factor,
      remaining: a0 * factor,
      halfLives: halfLivesElapsed(isotope.halfLifeSeconds, elapsed),
      percent: factor * 100,
    };
  }, [isotope.halfLifeSeconds, a0, elapsed]);

  const maxTime = Math.max(elapsed, isotope.halfLifeSeconds * 0.5);
  const scaleMax = useMemo(() => {
    // Snap the x-axis to a "nice" time
    const candidates = [3600, 6 * 3600, 12 * 3600, 86400, 7 * 86400, 30 * 86400];
    return candidates.find((c) => c >= maxTime * 1.1) ?? maxTime * 1.2;
  }, [maxTime]);

  const path = useMemo(() => {
    const W = 640;
    const H = 220;
    const step = scaleMax / 60;
    const pts = Array.from({ length: 61 }, (_, i) => {
      const t = i * step;
      const v = decayFraction(isotope.halfLifeSeconds, t);
      return [(t / scaleMax) * W, H - v * (H - 16) - 8] as const;
    });
    return pts
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ');
  }, [a0, isotope.halfLifeSeconds, scaleMax]);

  const cursorX = (Math.min(elapsed, scaleMax) / scaleMax) * 640;

  return (
    <>
      <PageHeader
        eyebrow="Academie · Fysica"
        title="Isotopenlab"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Isotopenlab' }]}
        description="Elke radioactieve stof heeft een eigen halveringstijd. Stel een startsactiviteit en een tijdsverloop in en zie direct wat er overblijft — dezelfde wiskunde als in de hotlab."
        meta={
          <>
            <span className="chip-jade">
              <Atom size={11} /> {RADIONUCLIDES.length} nucliden
            </span>
            <span className="chip">A = A₀ · ½^(t/T½)</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[21rem_1fr] lg:items-start">
          {/* Controls */}
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
              <label htmlFor="isotope" className="field-label">
                Radionuclide
              </label>
              <select
                id="isotope"
                value={isotopeId}
                onChange={(e) => setIsotopeId(e.target.value)}
                className="field"
              >
                {RADIONUCLIDES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.symbol})
                  </option>
                ))}
              </select>

              <div className="mt-5">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="a0" className="field-label mb-0">
                    Startactiviteit
                  </label>
                  <span className="font-mono text-xs tabular-nums text-ink-700">{a0} MBq</span>
                </div>
                <input
                  id="a0"
                  type="range"
                  min={10}
                  max={8000}
                  step={10}
                  value={a0}
                  onChange={(e) => setA0(Number(e.target.value))}
                  className="mt-2 w-full"
                  style={{ ['--fill' as string]: `${((a0 - 10) / 7990) * 100}%` }}
                />
                <div className="mt-1 flex justify-between font-mono text-3xs text-ink-350">
                  <span>10 MBq</span>
                  <span>8 GBq</span>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="elapsed" className="field-label">
                  Verstreken tijd
                </label>
                <input
                  id="elapsed"
                  type="number"
                  min={0}
                  value={Math.round(elapsed / 60)}
                  onChange={(e) => setElapsed(Math.max(0, Number(e.target.value)) * 60)}
                  className="field"
                  aria-describedby="elapsed-help"
                />
                <p id="elapsed-help" className="mt-1 text-xs text-ink-400">
                  In minuten. U kunt ook een preset kiezen.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TIME_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => setElapsed(preset.seconds)}
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-xs transition-colors',
                        elapsed === preset.seconds
                          ? 'border-ink-900 bg-ink-950 text-global-paper'
                          : 'border-ink-150 bg-white text-ink-600 hover:border-ink-300'
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setElapsed(0);
                  setA0(500);
                }}
                className="btn-ghost btn-sm mt-4 -ml-2"
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>

            <div className="rounded-3xl border border-ink-100 bg-white p-5">
              <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                Nuclide-eigenschappen
              </h2>
              <dl className="mt-3 space-y-2 text-xs">
                {[
                  ['Halveringstijd', isotope.halfLifeLabel],
                  ['Emissie', isotope.emission],
                  ['Energie', isotope.energy],
                  ['Productie', isotope.production],
                  ['Type', isotope.category],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-3 border-b border-ink-100 pb-2 last:border-0 last:pb-0"
                  >
                    <dt className="text-ink-400">{k}</dt>
                    <dd className="text-right font-medium text-ink-800">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-2xs leading-relaxed text-ink-500">{isotope.clinicalUse}</p>
            </div>
          </div>

          {/* Results + chart */}
          <div className="min-w-0 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-jade-200 bg-jade-50/60 p-5">
                <div className="flex items-center gap-1.5 text-jade-700">
                  <Activity size={13} />
                  <span className="font-mono text-3xs uppercase tracking-[0.14em]">
                    restactiviteit
                  </span>
                </div>
                <p className="mt-2 font-display text-4xl leading-none tracking-tight text-jade-900">
                  {formatActivity(result.remaining).value}
                  <span className="ml-1 font-sans text-base font-semibold">
                    {formatActivity(result.remaining).unit}
                  </span>
                </p>
                <p className="mt-1.5 flex items-center gap-1 text-xs text-jade-800/60">
                  <ArrowDownRight size={11} /> van {formatActivity(a0 * 1e6).value}{' '}
                  {formatActivity(a0 * 1e6).unit}
                </p>
              </div>

              <div className="rounded-2xl border border-ink-100 bg-white p-5">
                <div className="flex items-center gap-1.5 text-ink-400">
                  <Percent size={13} />
                  <span className="font-mono text-3xs uppercase tracking-[0.14em]">
                    overgebleven
                  </span>
                </div>
                <p className="mt-2 font-display text-4xl leading-none tracking-tight text-ink-950">
                  {number(result.percent, result.percent < 1 ? 2 : 1)}
                  <span className="ml-0.5 text-base">%</span>
                </p>
              </div>

              <div className="rounded-2xl border border-ink-100 bg-white p-5">
                <div className="flex items-center gap-1.5 text-ink-400">
                  <Clock size={13} />
                  <span className="font-mono text-3xs uppercase tracking-[0.14em]">
                    halveringstijden
                  </span>
                </div>
                <p className="mt-2 font-display text-4xl leading-none tracking-tight text-ink-950">
                  {number(result.halfLives, 2)}
                  <span className="ml-1 font-sans text-base font-semibold text-ink-400">× T½</span>
                </p>
              </div>
            </div>

            {/* Chart */}
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-ink-900">Vervalcurve</h2>
                <span className="font-mono text-2xs uppercase tracking-[0.1em] text-ink-400">
                  0 – {formatDuration(scaleMax)}
                </span>
              </div>

              <svg
                viewBox="0 0 640 220"
                className="w-full"
                role="img"
                aria-label="Vervalcurve van de activiteit in de tijd"
              >
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PALETTE.jade[500]} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={PALETTE.jade[500]} stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <g key={f}>
                    <line
                      x1="0"
                      y1={8 + f * 196}
                      x2="640"
                      y2={8 + f * 196}
                      stroke={PALETTE.ink[100]}
                      strokeWidth="1"
                      strokeDasharray={f === 1 ? undefined : '3 4'}
                    />
                    <text
                      x="4"
                      y={4 + f * 196}
                      fill={PALETTE.ink[400]}
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      {Math.round(a0 * (1 - f))} MBq
                    </text>
                  </g>
                ))}

                <path d={`${path} L640,220 L0,220 Z`} fill="url(#area)" />
                <path
                  d={path}
                  fill="none"
                  stroke={PALETTE.jade[600]}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                {/* Half-life markers */}
                {Array.from({
                  length: Math.min(4, Math.floor(scaleMax / isotope.halfLifeSeconds)),
                }).map((_, i) => {
                  const t = (i + 1) * isotope.halfLifeSeconds;
                  const x = (t / scaleMax) * 640;
                  return (
                    <g key={i}>
                      <line
                        x1={x}
                        y1="8"
                        x2={x}
                        y2="204"
                        stroke={PALETTE.ink[200]}
                        strokeWidth="0.8"
                        strokeDasharray="2 3"
                      />
                      <text
                        x={x}
                        y="216"
                        fill={PALETTE.ink[400]}
                        fontSize="7.5"
                        fontFamily="monospace"
                        textAnchor="middle"
                      >
                        {i + 1}×T½
                      </text>
                    </g>
                  );
                })}

                {/* Current time cursor */}
                <line
                  x1={cursorX}
                  y1="8"
                  x2={cursorX}
                  y2="204"
                  stroke={PALETTE.ink[900]}
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={cursorX}
                  cy={204 - result.factor * 196}
                  r="4"
                  fill={PALETTE.ink[900]}
                  stroke={PALETTE.paper}
                  strokeWidth="2"
                />
              </svg>

              <p className="mt-2 text-xs leading-relaxed text-ink-500">
                Na <strong className="font-semibold text-ink-800">{formatDuration(elapsed)}</strong>{' '}
                is nog{' '}
                <strong className="font-semibold text-ink-800">
                  {number(result.percent, result.percent < 1 ? 2 : 1)}%
                </strong>{' '}
                van de activiteit over. Dat komt overeen met {number(result.halfLives, 2)}{' '}
                halveringstijden.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-100 bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <Beaker size={14} className="text-jade-600" /> Praktische betekenis
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-500">
                  {isotope.halfLifeSeconds < 3600
                    ? 'Deze halveringstijd is zo kort dat de tracer ter plaatse moet worden geproduceerd of uit een generator moet komen. Transport is praktisch onmogelijk.'
                    : isotope.halfLifeSeconds < 86400
                      ? 'Deze halveringstijd maakt transport binnen een regio mogelijk, maar een dag later is de activiteit al flink afgenomen. Planning in de hotlab is essentieel.'
                      : 'Deze halveringstijd is lang genoeg voor transport en opslag, maar vraagt om strikte stralingshygiëne en afvalbeheer.'}
                </p>
              </div>

              <div className="rounded-2xl border border-ink-100 bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <TrendingDown size={14} className="text-cobalt-600" /> Rekenregel
                </h3>
                <p className="mt-2 font-mono text-xs leading-relaxed text-ink-700">
                  A(t) = A₀ × ½<sup>(t / T½)</sup>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-500">
                  Na 10 halveringstijden is minder dan 0,1% over. In de praktijk beschouwen we een
                  nuclide dan als vervallen.
                </p>
              </div>
            </div>

            <Alert tone="info" title="Educatief model">
              Deze calculator gebruikt uitsluitend fysische halveringstijd. In de kliniek spelen ook
              biologische klaring, patiëntgewicht en dosimetrie een rol. Gebruik dit lab dus niet
              voor patiëntdosering.
            </Alert>

            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/academie/quiz" variant="primary">
                Test uw kennis
              </ButtonLink>
              <ButtonLink to="/academie/casussen" variant="outline">
                Naar casussen
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
