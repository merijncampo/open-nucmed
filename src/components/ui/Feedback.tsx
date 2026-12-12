import React from 'react';
import { AlertTriangle, CheckCircle2, Info, SearchX } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Route-level suspense fallback that mirrors the page layout instead of a blank screen. */
export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="wrap min-h-[70vh] py-28" aria-busy="true" aria-live="polite">
      <div className="mb-10 max-w-2xl space-y-4">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton h-10 w-full max-w-md" />
        <div className="skeleton h-4 w-full max-w-lg" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows * 3 }).map((_, i) => (
          <div key={i} className="card p-6">
            <div className="skeleton mb-4 h-9 w-9 rounded-xl" />
            <div className="skeleton mb-2.5 h-4 w-3/4" />
            <div className="skeleton mb-1.5 h-3 w-full" />
            <div className="skeleton h-3 w-2/3" />
          </div>
        ))}
      </div>
      <span className="sr-only">Pagina wordt geladen</span>
    </div>
  );
}

const ALERT_TONES = {
  info: { icon: Info, ring: 'border-cobalt-200 bg-cobalt-50/70', iconColor: 'text-cobalt-700' },
  success: {
    icon: CheckCircle2,
    ring: 'border-jade-200 bg-jade-50/80',
    iconColor: 'text-jade-700',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'border-sand-300 bg-sand-100/80',
    iconColor: 'text-sand-700',
  },
  error: {
    icon: AlertTriangle,
    ring: 'border-ember-200 bg-ember-50/80',
    iconColor: 'text-ember-700',
  },
} as const;

export function Alert({
  tone = 'info',
  title,
  children,
  action,
  className,
}: {
  tone?: keyof typeof ALERT_TONES;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const config = ALERT_TONES[tone];
  const Icon = config.icon;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-2xl border p-4 sm:p-5', config.ring, className)}
    >
      <Icon size={18} className={cn('mt-0.5 shrink-0', config.iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink-900">{title}</p>
        {children && <div className="mt-1 text-sm leading-relaxed text-ink-600">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-white/60 px-6 py-16 text-center',
        className
      )}
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-ink-150 bg-global-wash text-ink-400">
        {icon ?? <SearchX size={22} />}
      </div>
      <h3 className="text-lg font-display font-extrabold text-ink-900 tracking-tight">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-500">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
