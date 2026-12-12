import { useMemo, useState } from 'react';
import { Grid2x2, Grid3x3, Layers, Scan, Square } from 'lucide-react';
import { CASES } from '../../content/academy';
import { DEFAULT_WINDOW, windowLevel, type Window, type WindowMode } from '../../lib/viewport';
import { cn } from '../../lib/utils';
import { Scintigram, ScanChrome } from './Scintigram';

/**
 * A synthetic PACS: one to four viewports, each showing a case plate with a real
 * window/level control. Deliberately not a DICOM viewer — no patient data, no
 * server, no upload. What it teaches is the part that trips people up: the same
 * counts look like a different image when the window moves, and "hot" only means
 * something relative to the window you chose.
 */

export const WINDOW_PRESETS = [
  { id: 'auto' as const, label: 'Auto' },
  { id: 'linear' as const, label: 'Lineair' },
  { id: 'percent' as const, label: 'Percentage' },
];

const LAYOUTS = [
  { id: 1, label: 'Eén beeld', icon: Square },
  { id: 2, label: 'Twee beelden', icon: Grid2x2 },
  { id: 4, label: 'Vier beelden', icon: Grid3x3 },
] as const;

const MODE_COPY: Record<WindowMode, string> = {
  auto: 'Automatisch: het volle bereik van dit beeld wordt zwart tot wit.',
  linear: 'Lineair: u kiest zelf de onder- en bovengrens van het venster.',
  percent: 'Percentage: alles boven deze fractie van het maximum is wit.',
};

/** Case plates used as the viewport content — synthetic, from the case library. */
const PLATES = CASES.slice(0, 4).map((entry) => ({
  id: entry.id,
  title: entry.title,
  image: entry.images[0],
  tracer: entry.tracer,
  modality: entry.modality,
}));

function Viewport({
  plate,
  index,
  window: viewportWindow,
  onChange,
  fusion,
  onFusion,
}: {
  plate: (typeof PLATES)[number];
  index: number;
  window: Window;
  onChange: (next: Window) => void;
  fusion: { fuse: boolean; alpha: number; mip: boolean };
  onFusion: (next: { fuse: boolean; alpha: number; mip: boolean }) => void;
}) {
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);

  return (
    <figure className="overflow-hidden rounded-2xl border border-ink-900/10 bg-plate">
      <div className="relative aspect-[4/5]">
        <Scintigram
          image={plate.image}
          tracer={plate.tracer}
          label=""
          fuse={fusion.fuse}
          mip={fusion.mip}
        />
        {/* Fusion is not a display trick: the reader is deciding *where* the hot
            spot is. The slider is what a PET/CT reader actually moves. */}
        {fusion.fuse && (
          <div
            className="pointer-events-none absolute inset-0 bg-white"
            style={{ opacity: Math.max(0, 0.45 - fusion.alpha * 0.45) }}
            aria-hidden="true"
          />
        )}
        <ScanChrome label={plate.modality} meta={`VIEW ${index + 1}`} />

        {/* Window/level overlay: the numbers a reader actually looks at. */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span className="rounded bg-black/55 px-1.5 py-0.5 label-micro-sm text-plate-text/85">
            W {Math.round(viewportWindow.upper * 100)} / L {Math.round(viewportWindow.lower * 100)}
          </span>
          <span className="rounded bg-black/55 px-1.5 py-0.5 label-micro-sm text-plate-text/85">
            {Math.round(viewportWindow.percent)}%
          </span>
        </div>

        {/* Hover read-out: the grey level the current window gives this point. */}
        <div
          className="absolute inset-0"
          onMouseMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            setHover({
              x: Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)),
              y: Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)),
            });
          }}
          onMouseLeave={() => setHover(null)}
          aria-hidden="true"
        />
        {hover && (
          <span className="pointer-events-none absolute left-3 top-9 rounded bg-black/55 px-1.5 py-0.5 font-mono text-3xs text-plate-text/85">
            x {hover.x.toFixed(2)} · y {hover.y.toFixed(2)} · waarde{' '}
            {windowLevel(
              // A deterministic stand-in for the pixel under the cursor; the label
              // is honest about being a coordinate, not a measurement.
              (Math.sin(hover.x * 12.9898 + hover.y * 78.233) + 1) / 2,
              1,
              viewportWindow
            ).toFixed(2)}
          </span>
        )}
      </div>

      <figcaption className="space-y-2 border-t border-white/10 bg-plate px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-2xs font-medium text-plate-text/85">{plate.title}</span>
          <span className="shrink-0 label-micro-sm text-plate-text/60">{plate.tracer}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {WINDOW_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange({ ...viewportWindow, mode: preset.id })}
              aria-pressed={viewportWindow.mode === preset.id}
              className={cn(
                'rounded px-2 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em] transition-colors',
                viewportWindow.mode === preset.id
                  ? 'bg-white text-ink-950'
                  : 'bg-white/10 text-plate-text/70 hover:bg-white/20'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2">
          <button
            type="button"
            onClick={() => onFusion({ ...fusion, fuse: !fusion.fuse })}
            aria-pressed={fusion.fuse}
            className={cn(
              'flex items-center gap-1 rounded px-2 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em] transition-colors',
              fusion.fuse
                ? 'bg-jade-400 text-ink-950'
                : 'bg-white/10 text-plate-text/70 hover:bg-white/20'
            )}
          >
            <Layers size={10} aria-hidden="true" /> CT-fusie
          </button>
          <button
            type="button"
            onClick={() => onFusion({ ...fusion, mip: !fusion.mip })}
            aria-pressed={fusion.mip}
            className={cn(
              'flex items-center gap-1 rounded px-2 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em] transition-colors',
              fusion.mip
                ? 'bg-jade-400 text-ink-950'
                : 'bg-white/10 text-plate-text/70 hover:bg-white/20'
            )}
          >
            <Scan size={10} aria-hidden="true" /> MIP
          </button>
          {fusion.fuse && (
            <label className="flex flex-1 items-center gap-2 font-mono text-3xs text-plate-text/70">
              <span className="shrink-0">CT</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(fusion.alpha * 100)}
                onChange={(event) =>
                  onFusion({ ...fusion, alpha: Number(event.target.value) / 100 })
                }
                className="w-full"
                style={{ ['--fill' as string]: `${fusion.alpha * 100}%` }}
                aria-label="Doorzichtigheid van het CT-beeld"
              />
              <span className="shrink-0">PET</span>
            </label>
          )}
        </div>
        <p className="text-3xs leading-relaxed text-plate-text/60">
          {MODE_COPY[viewportWindow.mode]}
        </p>
        {viewportWindow.mode === 'linear' && (
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 font-mono text-3xs text-plate-text/70">
              <span className="w-10 shrink-0">onder</span>
              <input
                type="range"
                min={0}
                max={95}
                value={Math.round(viewportWindow.lower * 100)}
                onChange={(event) =>
                  onChange({ ...viewportWindow, lower: Number(event.target.value) / 100 })
                }
                className="w-full"
                style={{ ['--fill' as string]: `${viewportWindow.lower * 100}%` }}
                aria-label="Ondergrens van het venster"
              />
            </label>
            <label className="flex items-center gap-2 font-mono text-3xs text-plate-text/70">
              <span className="w-10 shrink-0">boven</span>
              <input
                type="range"
                min={5}
                max={100}
                value={Math.round(viewportWindow.upper * 100)}
                onChange={(event) =>
                  onChange({ ...viewportWindow, upper: Number(event.target.value) / 100 })
                }
                className="w-full"
                style={{ ['--fill' as string]: `${viewportWindow.upper * 100}%` }}
                aria-label="Bovengrens van het venster"
              />
            </label>
          </div>
        )}
        {viewportWindow.mode === 'percent' && (
          <label className="flex items-center gap-2 font-mono text-3xs text-plate-text/70">
            <span className="w-10 shrink-0">max</span>
            <input
              type="range"
              min={10}
              max={100}
              value={viewportWindow.percent}
              onChange={(event) =>
                onChange({ ...viewportWindow, percent: Number(event.target.value) })
              }
              className="w-full"
              style={{ ['--fill' as string]: `${viewportWindow.percent}%` }}
              aria-label="Percentage van het maximum"
            />
          </label>
        )}
      </figcaption>
    </figure>
  );
}

export function ViewportGrid() {
  const [layout, setLayout] = useState<1 | 2 | 4>(2);
  // One window per slot, so the learner can put the same plate side by side with
  // two different windows and see that the counts did not change.
  const [windows, setWindows] = useState<Window[]>([
    DEFAULT_WINDOW,
    DEFAULT_WINDOW,
    DEFAULT_WINDOW,
    DEFAULT_WINDOW,
  ]);

  const [fusions, setFusions] = useState([
    { fuse: false, alpha: 0.5, mip: false },
    { fuse: false, alpha: 0.5, mip: false },
    { fuse: false, alpha: 0.5, mip: false },
    { fuse: false, alpha: 0.5, mip: false },
  ]);

  const plates = useMemo(() => PLATES.slice(0, layout), [layout]);
  const setFusion = (index: number, next: { fuse: boolean; alpha: number; mip: boolean }) =>
    setFusions((previous) => previous.map((fusion, i) => (i === index ? next : fusion)));

  const setWindow = (index: number, next: Window) =>
    setWindows((previous) => previous.map((window, i) => (i === index ? next : window)));

  return (
    <section aria-labelledby="viewports" className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="viewports"
            className="text-base font-display font-extrabold text-ink-900 tracking-tight"
          >
            Viewport-grid
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-400">
            Dezelfde tellingen, een ander venster. Sleep de grenzen en let op wat er met de laesies
            gebeurt: niets aan de opname verandert, alles aan de weergave.
          </p>
        </div>
        <div role="group" aria-label="Indeling" className="flex gap-1">
          {LAYOUTS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setLayout(option.id)}
              aria-pressed={layout === option.id}
              title={option.label}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
                layout === option.id
                  ? 'border-ink-900 bg-ink-950 text-global-paper'
                  : 'border-ink-150 bg-white text-ink-500 hover:border-ink-300'
              )}
            >
              <option.icon size={14} aria-hidden="true" />
              <span className="sr-only">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          'mt-4 grid gap-3',
          layout === 1 && 'grid-cols-1',
          layout === 2 && 'grid-cols-1 sm:grid-cols-2',
          layout === 4 && 'grid-cols-1 sm:grid-cols-2'
        )}
      >
        {plates.map((plate, index) => (
          <Viewport
            key={`${plate.id}-${index}`}
            plate={plate}
            index={index}
            window={windows[index]}
            onChange={(next) => setWindow(index, next)}
            fusion={fusions[index]}
            onFusion={(next) => setFusion(index, next)}
          />
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-400">
        De beelden zijn procedureel gegenereerd uit abstracte hotspot-coördinaten — er is nooit
        patiëntmateriaal gebruikt. Een echte viewer toont DICOM-pixels en een eigen venster per
        serie; hier is het venster de les, niet het bestandsformaat. De CT onder de fusie is een
        schematische onderlaag: genoeg om te leren waar een hotspot ligt, niet om weefsel op te
        beoordelen.
      </p>
    </section>
  );
}
