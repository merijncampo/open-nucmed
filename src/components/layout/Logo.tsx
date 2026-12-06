import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { PALETTE } from '../../lib/palette';

/**
 * Wordmark: a decay-orbit glyph (nucleus + electron shell) next to a serif
 * wordmark. Pure SVG so it stays crisp and costs no network request.
 */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      className={cn('group flex items-center gap-2.5', className)}
      aria-label="OpenNucMed — naar de homepage"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
        <svg viewBox="0 0 40 40" className="h-9 w-9 text-ink-950" aria-hidden="true">
          <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity="0.14" />
          <g className="origin-center transition-transform duration-700 ease-swift group-hover:rotate-[110deg]">
            <ellipse
              cx="20"
              cy="20"
              rx="12.5"
              ry="5.4"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.45"
              transform="rotate(-32 20 20)"
            />
            <ellipse
              cx="20"
              cy="20"
              rx="12.5"
              ry="5.4"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.28"
              transform="rotate(28 20 20)"
            />
            <circle cx="30.5" cy="12.5" r="1.9" fill={PALETTE.jade[500]} />
          </g>
          <circle cx="20" cy="20" r="3.1" fill="currentColor" />
          <circle cx="20" cy="20" r="1.2" fill={PALETTE.paper} />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.375rem] leading-none tracking-tight text-ink-950">
            OpenNucMed
          </span>
          <span className="mt-[3px] font-mono text-3xs uppercase tracking-[0.19em] text-ink-400">
            nucleaire geneeskunde
          </span>
        </span>
      )}
    </Link>
  );
}
