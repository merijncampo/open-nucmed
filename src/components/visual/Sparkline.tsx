/**
 * Een klein lijndiagram zonder dependency.
 *
 * Waarom geen grafiekbibliotheek: dit is één sparkline van 96 punten per reeks. Een
 * chart-library is 40–120 kB, en de hele eerste lading van deze site is 104 kB. De
 * SVG hier is ~1 kB en doet precies wat nodig is: meerdere reeksen, één gemarkeerd
 * punt, een cursor die meebeweegt.
 *
 * Kleuren komen als strings binnen (hex), niet als Tailwind-klassen, omdat een
 * `<path stroke>` een echte kleur nodig heeft.
 */
export interface SparkSeries {
  id: string;
  points: { t: number; v: number }[];
  color: string;
  label: string;
  /** De gemarkeerde reeks krijgt een volle lijn en een punt; de rest is context. */
  emphasis?: boolean;
}

export function Sparkline({
  series,
  cursor,
  height = 120,
  className,
  ariaLabel,
}: {
  series: SparkSeries[];
  /** Huidige tijd, in dezelfde eenheid als `points[].t`. */
  cursor: number;
  height?: number;
  className?: string;
  ariaLabel: string;
}) {
  const width = 320;
  const padY = 8;
  const maxT = Math.max(...series.flatMap((s) => s.points.map((p) => p.t)), 1);
  const toX = (t: number) => (t / maxT) * width;
  const toY = (v: number) => height - padY - Math.min(1, Math.max(0, v)) * (height - padY * 2);

  const pathFor = (points: { t: number; v: number }[]) =>
    points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.t).toFixed(1)} ${toY(p.v).toFixed(1)}`)
      .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="none"
    >
      {/* The grid: four horizontal lines, nothing that draws attention. */}
      <g stroke="currentColor" strokeWidth="0.5" opacity="0.14">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="0" x2={width} y1={(height / 4) * i + 4} y2={(height / 4) * i + 4} />
        ))}
      </g>

      {series.map((s) => (
        <path
          key={s.id}
          d={pathFor(s.points)}
          fill="none"
          stroke={s.color}
          strokeWidth={s.emphasis ? 2 : 1.1}
          strokeLinecap="round"
          opacity={s.emphasis ? 1 : 0.42}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {/* The cursor: where the visitor is on the time axis right now. */}
      <line
        x1={toX(cursor)}
        x2={toX(cursor)}
        y1="0"
        y2={height}
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.55"
        strokeDasharray="2 3"
        vectorEffect="non-scaling-stroke"
      />

      {series
        .filter((s) => s.emphasis)
        .map((s) => {
          const nearest = s.points.reduce(
            (best, p) => (Math.abs(p.t - cursor) < Math.abs(best.t - cursor) ? p : best),
            s.points[0]
          );
          return (
            <circle
              key={`${s.id}-dot`}
              cx={toX(nearest.t)}
              cy={toY(nearest.v)}
              r="3.2"
              fill={s.color}
              stroke="#040807"
              strokeWidth="1.2"
            />
          );
        })}
    </svg>
  );
}
