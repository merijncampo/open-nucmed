import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { N_PATH, PLUS_PATH } from '../../../scripts/lib/wordmark.mjs';
import { SITE } from '../../content/site';

/**
 * Wordmark: the drawn `N` with an azure `+` raised beside it.
 *
 * The design's header and footer show exactly this: a black `N`, an azure `+`
 * next to it at cap height, and — on desktop — the name in the display face with
 * a small grey subtitle underneath. No tile, no box: the mark sits on the page.
 *
 * The `N` is geometry, not type — the same path data the favicon, the PNG icons,
 * the README logo and the social card are generated from
 * (`scripts/lib/wordmark.mjs`). That is why the tab icon and the header show the
 * same object; they used to be drawn twice and drifted.
 *
 * Three details:
 *  - the `+` is the only accent in the header, so it is also the only thing that
 *    moves on hover (a small lift, 200 ms);
 *  - the letter takes its colour from the page (`currentColor`), so the same
 *    component is black on the light header, white in the dark footer and white
 *    in the dark theme, without a prop for it;
 *  - `compact` drops the wordmark, for the mobile bar where space is scarce.
 */
export function Logo({
  compact = false,
  tone = 'ink',
  className,
}: {
  compact?: boolean;
  /** `plate` is for the dark footer: the letter turns white, the subtitle mutes. */
  tone?: 'ink' | 'plate';
  className?: string;
}) {
  const onPlate = tone === 'plate';
  return (
    <Link
      to="/"
      className={cn(
        'group flex items-center gap-3',
        onPlate ? 'text-plate-text' : 'text-ink-900',
        className
      )}
      aria-label={`${SITE.name}${compact ? '' : ` ${SITE.subtitle}`} — naar de homepage`}
    >
      <span className="relative flex h-[40px] shrink-0 items-baseline">
        <svg
          viewBox="0 0 40 40"
          className="h-[36px] w-[36px] overflow-visible"
          aria-hidden="true"
          role="presentation"
        >
          <path d={N_PATH} fill="currentColor" />
          <path
            d={PLUS_PATH.join('')}
            className="origin-[33.16px_8.6px] fill-jade-500 transition-transform duration-200 ease-pop group-hover:scale-110"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex min-w-0 flex-col break-words leading-none">
          <span className="font-display text-[1.35rem] font-extrabold leading-none tracking-tightest">
            {SITE.name}{' '}
          </span>
          <span
            className={cn(
              'mt-1 font-display text-3xs font-bold uppercase tracking-[0.16em]',
              onPlate ? 'text-plate-text/55' : 'text-ink-400'
            )}
          >
            {SITE.subtitle}
          </span>
        </span>
      )}
    </Link>
  );
}
