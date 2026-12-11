import React, { useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useEscape, useDialogFocus, useScrollLock } from '../../lib/hooks';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  hideHeader?: boolean;
  className?: string;
}

/** Accessible modal: portal, focus trap, escape close, scroll lock. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  hideHeader,
  className,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const escape = useCallback(() => onClose(), [onClose]);
  useScrollLock(open);
  useEscape(open, escape);
  useDialogFocus(open, panelRef);

  if (!open || typeof document === 'undefined') return null;

  const width = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }[size];

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Sluiten"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-scrim/35 backdrop-blur-[3px] animate-fade-in"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'relative z-10 w-full animate-scale-in overflow-hidden rounded-t-[2rem] bg-global-paper shadow-lift sm:rounded-3xl',
          width,
          className
        )}
      >
        {!hideHeader && (
          <div className="flex items-start justify-between gap-4 border-b border-ink-100 bg-global-wash/50 px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-ink-950">{title}</h2>
              {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Sluiten"
              className="-mr-1 rounded-full p-2 text-ink-400 transition-colors hover:bg-ink-50 hover:text-ink-800"
            >
              <X size={18} />
            </button>
          </div>
        )}
        <div className={cn('max-h-[74vh] overflow-y-auto px-6 py-6', hideHeader && 'pt-0')}>
          {children}
        </div>
        {footer && (
          <div className="border-t border-ink-100 bg-global-wash/50 px-6 py-4">{footer}</div>
        )}
      </div>
    </div>,
    document.body
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  side = 'right',
  tone = 'paper',
  header,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  side?: 'right' | 'bottom';
  /** `plate` is the design's dark menu: the footer's surface, with its own ink. */
  tone?: 'paper' | 'plate';
  /** Replaces the small title bar — the menu leads with the wordmark instead. */
  header?: React.ReactNode;
}) {
  const onPlate = tone === 'plate';
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useEscape(open, onClose);
  useDialogFocus(open, ref);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[95]">
      <button
        type="button"
        aria-label="Sluiten"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-scrim/40 backdrop-blur-[2px] animate-fade-in"
        tabIndex={-1}
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'absolute flex flex-col shadow-lift',
          onPlate ? 'bg-plate text-plate-text' : 'bg-global-paper',
          side === 'right'
            ? 'inset-y-0 right-0 w-full max-w-md animate-[sheet-in-right_0.4s_cubic-bezier(0.32,0.72,0,1)]'
            : 'inset-x-0 bottom-0 max-h-[85vh] rounded-t-[2rem] animate-[sheet-in-up_0.4s_cubic-bezier(0.32,0.72,0,1)]'
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-b px-6 py-4',
            onPlate ? 'border-white/10' : 'border-ink-100'
          )}
        >
          {header ?? (
            <h2
              className={cn(
                'font-mono text-2xs uppercase tracking-[0.16em]',
                onPlate ? 'text-plate-text/60' : 'text-ink-500'
              )}
            >
              {title}
            </h2>
          )}
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className={cn(
              'ml-auto rounded-full p-2 transition-colors',
              onPlate
                ? 'text-plate-text/60 hover:bg-white/10 hover:text-plate-text'
                : 'text-ink-400 hover:bg-ink-50 hover:text-ink-900'
            )}
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
  size = 'md',
  label = 'Filters',
}: {
  items: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
  size?: 'sm' | 'md';
  label?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1', className)}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'shrink-0 rounded-full border font-medium transition-all duration-200 ease-swift',
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
              active
                ? 'border-ink-900 bg-ink-950 text-global-paper shadow-sm'
                : 'border-ink-150 bg-white/70 text-ink-500 hover:border-ink-250 hover:text-ink-900'
            )}
          >
            {item.label}
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'ml-1.5 font-mono text-2xs',
                  active ? 'text-global-paper/70' : 'text-ink-400'
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
