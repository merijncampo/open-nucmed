import React from 'react';
import { cn } from '../../lib/utils';

export function Card({
  as: Tag = 'div',
  hover,
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { as?: React.ElementType; hover?: boolean }) {
  return (
    <Tag className={cn('card bg-white', hover && 'card-hover', className)} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <div
            className={cn('mb-3 flex items-center gap-3', align === 'center' && 'justify-center')}
          >
            <span className="h-px w-8 shrink-0 bg-ink-300" />
            <span className="eyebrow min-w-0 break-words [overflow-wrap:anywhere]">{eyebrow}</span>
          </div>
        )}
        {/* The design has one heading voice: extra-bold, tight, `leading .94`.
            A section heading in semibold was the last place that still spoke in
            the old voice, and it sat right next to page titles that do not. */}
        <h2 className="display text-[1.9rem] text-ink-950 sm:text-4xl">{title}</h2>
        {description && (
          <p className="mt-3.5 text-base leading-relaxed text-ink-500">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Stat({ value, label, detail }: { value: string; label: string; detail?: string }) {
  return (
    <div className="group">
      <div className="display text-4xl leading-none text-ink-950 sm:text-5xl">{value}</div>
      <div className="mt-2.5 text-sm font-semibold text-ink-800">{label}</div>
      {detail && <div className="mt-0.5 text-xs leading-relaxed text-ink-400">{detail}</div>}
    </div>
  );
}

export function Panel({
  title,
  icon,
  children,
  tone = 'neutral',
  className,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  tone?: 'neutral' | 'jade' | 'ember' | 'cobalt';
  className?: string;
}) {
  const tones = {
    neutral: 'border-ink-100 bg-global-wash/60',
    jade: 'border-jade-200/70 bg-jade-50/70',
    ember: 'border-ember-200/70 bg-ember-50/60',
    cobalt: 'border-cobalt-200/70 bg-cobalt-50/60',
  } as const;

  const iconTones = {
    neutral: 'bg-white text-ink-500 border-ink-150',
    jade: 'bg-white text-jade-700 border-jade-200',
    ember: 'bg-white text-ember-600 border-ember-200',
    cobalt: 'bg-white text-cobalt-600 border-cobalt-200',
  } as const;

  return (
    <div className={cn('rounded-2xl border p-5 sm:p-6', tones[tone], className)}>
      <div className="mb-3.5 flex items-center gap-2.5">
        {icon && (
          <span
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg border',
              iconTones[tone]
            )}
          >
            {icon}
          </span>
        )}
        <h3 className="label-micro text-ink-600">{title}</h3>
      </div>
      <div className="prose-clinical">{children}</div>
    </div>
  );
}
