import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { TrailCrumb } from '../../lib/schema';

/**
 * A crumb is either a plain `{ label, to }` or a `TrailCrumb` step from
 * `src/routes.ts`. Passing the trail straight through means the JSON-LD and the
 * visible breadcrumb cannot disagree — they are the same list, rendered twice.
 */
export type Crumb = { label: string; to?: string } | TrailCrumb;

const crumbLabel = (crumb: Crumb) => ('label' in crumb ? crumb.label : crumb.name);
const crumbTarget = (crumb: Crumb) => ('label' in crumb ? crumb.to : (crumb.path ?? '/'));

function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: 'Home', to: '/' }, ...items];
  return (
    <nav aria-label="Kruimelpad" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-2xs text-ink-400">
        {all.map((item, i) => {
          const isLast = i === all.length - 1;
          // The last crumb is this page: never a link, and it links to the trail's
          // filter view when the page itself is a tab of a listing.
          const to = isLast ? undefined : crumbTarget(item);
          return (
            <li key={`${crumbLabel(item)}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight size={12} className="text-ink-250" aria-hidden="true" />}
              {to ? (
                <Link to={to} className="transition-colors hover:text-ink-800">
                  {crumbLabel(item)}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink-700">
                  {crumbLabel(item)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageHeader({
  eyebrow,
  title,
  accent,
  description,
  breadcrumbs,
  meta,
  aside,
  icon,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  accent?: React.ReactNode;
  description?: React.ReactNode;
  breadcrumbs?: Crumb[];
  meta?: React.ReactNode;
  aside?: React.ReactNode;
  /** The design's app tile, drawn beside the title (see the security centre). */
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn('relative overflow-hidden border-b border-ink-100 bg-global-paper', className)}
    >
      <div
        className="pointer-events-none absolute -right-24 -top-32 h-[26rem] w-[26rem] rounded-full bg-jade-100/70 blur-3xl"
        aria-hidden="true"
      />
      <div className="wrap relative pb-12 pt-8 sm:pb-16 sm:pt-10">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-jade-500" />
                <span className="kicker text-jade-700">{eyebrow}</span>
              </div>
            )}
            {/* `icon` is the design's app tile: a filled rounded square on the
                same baseline as the first line of the title. Only the pages that
                are a *product surface* rather than an article get one (the
                security centre), which is what makes it read as an app and not as
                decoration repeated on 129 pages. */}
            <div className={cn('flex items-start gap-4 sm:gap-5', Boolean(icon) && 'mt-1')}>
              {icon}
              <div className="min-w-0">
                {/* With a tile beside it the title gives up 64 px of a 320 px
                    line, so it steps down one size on a phone and returns to the
                    normal display size from `sm`. Without a tile the size is
                    unchanged, which is why this is a conditional and not a new
                    token. */}
                <h1
                  className={cn(
                    'display text-ink-900 sm:text-6xl lg:text-[4.4rem]',
                    icon ? 'text-[2.1rem]' : 'text-[2.5rem]'
                  )}
                >
                  {title}
                  {accent && <span className="text-jade-700"> {accent}</span>}
                </h1>
                {description && <p className="lede mt-5">{description}</p>}
              </div>
            </div>
            {meta && <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">{meta}</div>}
          </div>
          {aside && <div className="lg:pb-1">{aside}</div>}
        </div>
      </div>
    </div>
  );
}
