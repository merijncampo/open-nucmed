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

export function UpdatesSection() {
  return (
    <section className="wrap py-20 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading
            eyebrow="Redactioneel"
            title="Wat er verandert in de nucleaire geneeskunde"
            description="Richtlijnen, veiligheidsadviezen en platformreleases — met bron en datum, zodat u weet waar u op afgaat."
          />
          <ButtonLink
            to="/updates"
            variant="ghost"
            className="mt-6 -ml-3"
            iconRight={<ArrowRight size={15} />}
          >
            Alle updates
          </ButtonLink>
        </div>

        <ul className="divide-y divide-ink-100">
          {UPDATES.slice(0, 4).map((update) => (
            <li key={update.id}>
              <Link
                to={`/updates/${update.id}`}
                className="group flex flex-col gap-2 py-5 transition-colors hover:bg-white/60 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <div className="flex shrink-0 items-center gap-3 sm:w-40">
                  <span className="font-display text-2xs font-extrabold tracking-wide text-ink-400">
                    {formatDate(update.date)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'rounded-md px-2 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.12em]',
                        CATEGORY_STYLE[update.category] ?? CATEGORY_STYLE.Platform
                      )}
                    >
                      {update.category}
                    </span>
                    <h3 className="text-base font-semibold tracking-tight text-ink-950 transition-colors group-hover:text-jade-800">
                      {update.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">
                    {update.summary}
                  </p>
                </div>
                <ArrowRight
                  size={15}
                  className="hidden shrink-0 text-ink-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-ink-700 sm:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Closing CTA */
