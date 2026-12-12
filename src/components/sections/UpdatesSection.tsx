import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '../ui/Card';
import { ButtonLink } from '../ui/Button';
import { UPDATES } from '../../content/library';
import { formatDate } from '../../lib/hooks';
import { cn } from '../../lib/utils';

/**
 * The category chip, one definition for the home page and `/updates`.
 *
 * The design puts white cards on a wash with a small blue label in the corner;
 * ours are the same card with a *dated* label, because the point of the block is
 * that a reader can tell when something changed. The palette is fixed per
 * category so the same word never appears in two colours.
 */
const CATEGORY_STYLE: Record<string, string> = {
  Klinisch: 'bg-cobalt-50 text-cobalt-700',
  Veiligheid: 'bg-jade-50 text-jade-700',
  Platform: 'bg-ink-100 text-ink-700',
  Onderwijs: 'bg-sand-100 text-sand-800',
};

/** Exported so `/updates` uses the same map instead of a copy that can drift. */
export { CATEGORY_STYLE };

/** Newest first: the block says "nieuwste eerst", so it cannot rely on the order
 * a content file happens to have. A copy, because `.sort()` mutates. */
const LATEST = [...UPDATES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

export function UpdatesSection() {
  return (
    <section className="wrap py-20 sm:py-24">
      <SectionHeading
        eyebrow="Redactioneel"
        title="Actueel & innovatie"
        description="Richtlijnen, veiligheidsadviezen en platformreleases — nieuwste eerst, met bron en datum, zodat u weet waar u op afgaat."
        action={
          <ButtonLink to="/updates" variant="outline" iconRight={<ArrowRight size={15} />}>
            Alle updates
          </ButtonLink>
        }
      />
      {/* The design's band: four white cards in a row, each a teaser. Ours keeps
          the date in the corner instead of a bookmark icon, because the date is
          the one thing a reader of a medical update needs to judge. */}
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {LATEST.map((update) => (
          <li key={update.id} className="min-w-0">
            <Link
              to={`/updates/${update.id}`}
              className="card card-hover group flex h-full flex-col p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    'rounded-md px-2 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.12em]',
                    CATEGORY_STYLE[update.category] ?? CATEGORY_STYLE.Platform
                  )}
                >
                  {update.category}
                </span>
                <time
                  dateTime={update.date}
                  className="shrink-0 font-display text-3xs font-extrabold uppercase tracking-[0.12em] text-ink-400"
                >
                  {formatDate(update.date)}
                </time>
              </div>

              <h3 className="mt-4 font-display text-base font-extrabold leading-snug tracking-tight text-ink-950 transition-colors group-hover:text-jade-800">
                {update.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-500">
                {update.summary}
              </p>

              <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                <span className="inline-flex items-center gap-1.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-jade-700">
                  Lees verder
                  <ArrowRight
                    size={12}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </span>
                <span className="truncate text-3xs font-medium text-ink-400">{update.author}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------ Closing CTA */
