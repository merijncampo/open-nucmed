import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Kruimelpad" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-2xs text-ink-400">
        <li>
          <Link to="/" className="transition-colors hover:text-ink-800">
            Home
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
            <ChevronRight size={12} className="text-ink-250" aria-hidden="true" />
            {item.to ? (
              <Link to={item.to} className="transition-colors hover:text-ink-800">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink-700">
                {item.label}
              </span>
            )}
          </li>
        ))}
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
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  accent?: React.ReactNode;
  description?: React.ReactNode;
  breadcrumbs?: { label: string; to?: string }[];
  meta?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn('relative overflow-hidden border-b border-ink-100 bg-global-paper', className)}
    >
      <div
        className="pointer-events-none absolute -right-24 -top-32 h-[26rem] w-[26rem] rounded-full bg-jade-100/40 blur-3xl"
        aria-hidden="true"
      />
      <div className="wrap relative pb-12 pt-8 sm:pb-16 sm:pt-10">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-jade-500" />
                <span className="eyebrow text-ink-500">{eyebrow}</span>
              </div>
            )}
            <h1 className="display text-[2.4rem] text-ink-950 sm:text-6xl lg:text-[4.1rem]">
              {title}
              {accent && <span className="text-jade-600"> {accent}</span>}
            </h1>
            {description && <p className="lede mt-5">{description}</p>}
            {meta && <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">{meta}</div>}
          </div>
          {aside && <div className="lg:pb-1">{aside}</div>}
        </div>
      </div>
    </div>
  );
}
