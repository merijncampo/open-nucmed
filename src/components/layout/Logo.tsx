import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { N_PATH, PLUS_PATH } from '../../../scripts/lib/wordmark.mjs';
import { PALETTE } from '../../lib/palette';

/**
 * Wordmark: the drawn `N` plus an azure `+`, next to a heavy wordmark set in the
 * display face.
 *
 * The `N` is geometry, not type — the same path data the favicon, the PNG icons,
 * the README logo and the social card are generated from
 * (`scripts/lib/wordmark.mjs`). That is why the tab icon and the header show the
 * same object; they used to be drawn twice and drifted.
 *
 * Two details:
 *  - the `+` is the only accent in the header, so it is also the only thing that
 *    moves on hover (a small lift, 200 ms);
 *  - `compact` drops the wordmark, for the mobile bar where space is the scarce
 *    resource.
 */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      className={cn('group flex items-center gap-2.5', className)}
      aria-label="OpenNucMed — naar de homepage"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
        <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
          <rect width="40" height="40" rx="9" className="fill-ink-900" />
          <path d={N_PATH} className="fill-white" />
          <path
            d={PLUS_PATH.join('')}
            fill={PALETTE.jade[500]}
            className="origin-[33.16px_8.6px] transition-transform duration-200 ease-pop group-hover:scale-110"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.4rem] font-extrabold leading-none tracking-tightest text-ink-900">
            OpenNucMed
          </span>
          <span className="mt-1 font-display text-3xs font-bold uppercase tracking-[0.16em] text-ink-400">
            nucleaire geneeskunde
          </span>
        </span>
      )}
    </Link>
  );
}
