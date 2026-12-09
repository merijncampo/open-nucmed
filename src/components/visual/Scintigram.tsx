import { useId, useMemo } from 'react';
import type { CaseImage } from '../../lib/types';
import { SCINTIGRAM_RAMPS, type ScintigramRamp } from '../../lib/palette';
import { cn } from '../../lib/utils';

const BODY_PATHS: Record<CaseImage['pattern'], { body: string; detail?: string }> = {
  wholebody: {
    body: 'M50 4 C56 4 60 8 60 14 C60 19 57 22 54 24 L62 28 C67 31 69 37 69 44 L67 74 C66 79 62 80 61 75 L61 62 L63 96 C64 101 60 102 59 97 L57 78 L59 100 L58 120 C58 125 54 126 53 121 L51 100 L49 100 L47 121 C46 126 42 125 42 120 L41 100 L43 78 L41 97 C40 102 36 101 37 96 L39 62 L39 75 C38 80 34 79 33 74 L31 44 C31 37 33 31 38 28 L46 24 C43 22 40 19 40 14 C40 8 44 4 50 4 Z',
    detail: 'M46 30 L54 30 M46 40 L54 40 M45 52 L55 52 M46 64 L54 64 M47 76 L53 76',
  },
  brain: {
    body: 'M50 8 C66 8 78 18 78 33 C78 44 72 51 70 58 C68 64 64 68 60 70 L60 78 C60 82 56 84 52 82 L48 84 C44 86 40 82 40 78 L40 70 C36 68 32 64 30 58 C28 51 22 44 22 33 C22 18 34 8 50 8 Z',
    detail:
      'M50 12 L50 78 M36 30 C42 26 48 26 50 30 M50 30 C53 26 60 26 64 30 M34 46 C41 42 47 44 50 48 M50 48 C54 44 60 44 66 48 M38 60 C43 57 48 58 50 61 M50 61 C54 58 58 58 62 60',
  },
  thorax: {
    body: 'M50 6 C58 6 64 10 64 16 L70 18 C78 20 84 28 85 40 L85 62 C85 70 80 74 76 72 L74 58 L72 88 C71 94 66 96 63 92 L61 70 L61 92 C60 96 56 97 54 93 L52 74 L48 74 L46 93 C44 97 40 96 39 92 L39 70 L37 92 C34 96 29 94 28 88 L26 58 L24 72 C20 74 15 70 15 62 L15 40 C16 28 22 20 30 18 L36 16 C36 10 42 6 50 6 Z',
    detail:
      'M36 22 C30 34 30 52 36 64 M64 22 C70 34 70 52 64 64 M42 20 L42 68 M58 20 L58 68 M50 14 L50 66',
  },
  abdomen: {
    body: 'M50 4 C58 4 64 8 64 14 L72 20 C78 26 80 38 79 52 C78 68 74 82 70 94 C66 104 60 108 50 108 C40 108 34 104 30 94 C26 82 22 68 21 52 C20 38 22 26 28 20 L36 14 C36 8 42 4 50 4 Z',
    detail:
      'M38 32 C34 42 34 52 38 60 M62 32 C66 42 66 52 62 60 M42 70 C46 76 54 76 58 70 M50 22 L50 44',
  },
  cardiac: {
    body: 'M50 10 C64 10 76 20 78 34 C80 48 74 62 64 72 C56 80 52 86 50 90 C48 86 44 80 36 72 C26 62 20 48 22 34 C24 20 36 10 50 10 Z',
    detail:
      'M50 30 C60 26 70 34 70 46 C70 58 62 66 54 70 M50 30 C40 26 30 34 30 46 C30 58 38 66 46 70',
  },
  kidney: {
    // Posterior view: two bean shapes either side of the spine, ureters implied.
    body: 'M50 6 C58 6 64 10 64 16 L72 22 C78 28 80 40 79 54 C78 70 74 84 70 96 C66 106 60 110 50 110 C40 110 34 106 30 96 C26 84 22 70 21 54 C20 40 22 28 28 22 L36 16 C36 10 42 6 50 6 Z',
    detail:
      'M34 40 C40 34 47 36 48 44 C49 54 44 62 38 62 C32 62 29 52 34 40 M66 40 C60 34 53 36 52 44 C51 54 56 62 62 62 C68 62 71 52 66 40 M50 66 L50 92',
  },
  lungs: {
    // Anterior view with two lobes and the mediastinum between them.
    body: 'M50 6 C58 8 64 14 66 22 L78 30 C86 38 88 52 86 66 C84 80 78 92 70 96 C62 100 56 96 55 88 L54 70 L46 70 L45 88 C44 96 38 100 30 96 C22 92 16 80 14 66 C12 52 14 38 22 30 L34 22 C36 14 42 8 50 6 Z',
    detail:
      'M50 10 L50 66 M40 26 C34 38 33 54 36 68 M60 26 C66 38 67 54 64 68 M46 80 L46 96 M54 80 L54 96',
  },
  thyroid: {
    // Neck: two lobes joined by the isthmus, with the trachea as a cold column.
    body: 'M50 4 C60 4 66 10 66 18 L66 34 C74 36 80 42 80 52 C80 64 74 72 66 74 L62 92 C60 102 54 108 50 108 C46 108 40 102 38 92 L34 74 C26 72 20 64 20 52 C20 42 26 36 34 34 L34 18 C34 10 40 4 50 4 Z',
    detail:
      'M46 10 L46 70 M54 10 L54 70 M30 46 C38 42 44 44 46 52 M70 46 C62 42 56 44 54 52 M50 66 L50 84',
  },
  skeleton: {
    body: 'M50 6 C56 6 60 10 60 16 C60 21 57 24 54 26 L60 30 C66 34 68 40 68 48 L66 74 C65 79 60 80 59 75 L58 56 L58 82 L57 104 C57 109 52 109 51 104 L50 84 L49 104 C48 109 43 109 43 104 L42 82 L42 56 L41 75 C40 80 35 79 34 74 L32 48 C32 40 34 34 40 30 L46 26 C43 24 40 21 40 16 C40 10 44 6 50 6 Z',
    detail:
      'M42 34 L58 34 M41 40 L59 40 M41 46 L59 46 M42 52 L58 52 M43 58 L57 58 M44 64 L56 64 M45 70 L55 70 M46 76 L54 76 M50 26 L50 80',
  },
};

interface ScintigramProps {
  image: CaseImage;
  colormap?: ScintigramRamp;
  className?: string;
  /** Show anatomical CT-like underlay. */
  anatomy?: boolean;
  noise?: boolean;
  label?: string;
  /** Tracer string used to pick a sensible colour ramp when none is given. */
  tracer?: string;
}

/**
 * Procedural, fully synthetic scintigraphy renderer.
 * No patient data is ever used — every pixel is generated from abstract
 * hotspot coordinates, which keeps the teaching library free of PHI.
 */
/** Inferred colour ramp from tracer metadata: metabolic tracers read "hot", receptor tracers "cool". */
function rampForTracer(tracer: string): ScintigramRamp {
  return /FDG|PSMA|NaF|DOTATOC/.test(tracer) ? 'inferno' : 'jade';
}

export function Scintigram({
  image,
  colormap,
  className,
  anatomy = true,
  noise = false,
  label,
  tracer,
}: ScintigramProps) {
  const uid = useId().replace(/[:]/g, '');
  const ramp = colormap ?? (tracer ? rampForTracer(tracer) : 'inferno');
  const colors = SCINTIGRAM_RAMPS[ramp];
  const shapes = BODY_PATHS[image.pattern];

  const gradientStops = useMemo(
    () =>
      colors.map((c, i) => ({
        color: c,
        offset: `${(i / (colors.length - 1)) * 100}%`,
      })),
    [colors]
  );

  // `label=""` means decorative: the card's heading already says what this is, so
  // announcing "synthetic scintigram" again is noise. `role="img"` with an empty
  // label is an axe violation (svg-img-alt); the fix is to hide it from the
  // accessibility tree instead.
  const decorative = label === '';
  const accessibleName = label || 'Synthetisch scintigram voor onderwijsdoeleinden';

  return (
    <svg
      viewBox="0 0 100 116"
      className={cn('h-full w-full', className)}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      focusable={decorative ? 'false' : undefined}
      aria-label={decorative ? undefined : accessibleName}
    >
      <defs>
        <radialGradient id={`hot-${uid}`} cx="50%" cy="50%" r="50%">
          {gradientStops.map((s) => (
            <stop
              key={s.offset}
              offset={s.offset}
              stopColor={s.color}
              stopOpacity={s.offset === '100%' ? 0 : 1}
            />
          ))}
        </radialGradient>

        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>

        <filter id={`blur-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>

        <filter id={`soft-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>

        <filter id={`grain-${uid}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>

        <radialGradient id={`vignette-${uid}`} cx="50%" cy="45%" r="62%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.65" />
        </radialGradient>

        <clipPath id={`clip-${uid}`}>
          <path d={shapes.body} />
        </clipPath>
      </defs>

      <rect width="100" height="116" fill={`url(#bg-${uid})`} />

      <g clipPath={`url(#clip-${uid})`}>
        {anatomy && (
          <>
            <path d={shapes.body} fill={colors[2]} fillOpacity="0.55" />
            {shapes.detail && (
              <path
                d={shapes.detail}
                fill="none"
                stroke={colors[4]}
                strokeOpacity="0.28"
                strokeWidth="0.45"
                strokeLinecap="round"
              />
            )}
          </>
        )}

        <g filter={`url(#blur-${uid})`} opacity="0.95">
          {image.hotspots.map((h, i) => (
            <circle
              key={`h-${i}`}
              cx={h.x * 100}
              cy={h.y * 116}
              r={Math.max(1.5, h.r * 116)}
              fill={`url(#hot-${uid})`}
              opacity={Math.min(1, 0.35 + h.intensity * 0.75)}
            />
          ))}
        </g>

        <g filter={`url(#soft-${uid})`}>
          {image.hotspots.map((h, i) => (
            <circle
              key={`core-${i}`}
              cx={h.x * 100}
              cy={h.y * 116}
              r={Math.max(0.5, h.r * 116 * 0.34)}
              fill={colors[colors.length - 1]}
              opacity={0.55 + h.intensity * 0.45}
            />
          ))}
        </g>

        {image.defects?.map((d, i) => (
          <circle
            key={`d-${i}`}
            cx={d.x * 100}
            cy={d.y * 116}
            r={Math.max(1, d.r * 116)}
            fill={colors[0]}
            opacity="0.8"
            filter={`url(#blur-${uid})`}
          />
        ))}

        {noise && (
          <path
            d={shapes.body}
            fill="#fff"
            filter={`url(#grain-${uid})`}
            opacity="0.14"
            style={{ mixBlendMode: 'overlay' }}
          />
        )}
      </g>

      <rect width="100" height="116" fill={`url(#vignette-${uid})`} pointerEvents="none" />
    </svg>
  );
}

/** Crosshair + scale-bar overlay used in the case viewer. */
export function ScanChrome({ label, meta }: { label?: string; meta?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      <div className="absolute left-3 top-3 flex items-center gap-2 font-mono text-3xs uppercase tracking-[0.14em] text-white/70">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-jade-400" />
        {label ?? 'SYNTHETISCH'}
      </div>
      {meta && (
        <div className="absolute right-3 top-3 font-mono text-3xs uppercase tracking-[0.14em] text-white/70">
          {meta}
        </div>
      )}
      <div className="absolute bottom-3 left-3 flex items-end gap-2 font-mono text-3xs uppercase tracking-[0.1em] text-white/70">
        <span className="flex flex-col gap-[2px]">
          <span className="block h-2 w-px bg-white/50" />
          <span className="block h-px w-8 bg-white/50" />
        </span>
        10 cm
      </div>
      <div className="absolute bottom-3 right-3 font-mono text-3xs uppercase tracking-[0.1em] text-white/70">
        512 × 512
      </div>
      <span className="absolute left-1/2 top-2 h-3 w-px -translate-x-1/2 bg-white/20" />
      <span className="absolute bottom-2 left-1/2 h-3 w-px -translate-x-1/2 bg-white/20" />
      <span className="absolute left-2 top-1/2 h-px w-3 -translate-y-1/2 bg-white/20" />
      <span className="absolute right-2 top-1/2 h-px w-3 -translate-y-1/2 bg-white/20" />
    </div>
  );
}
