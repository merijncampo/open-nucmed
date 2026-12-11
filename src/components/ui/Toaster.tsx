import { CheckCircle2, Info } from 'lucide-react';
import { useNotices } from '../../lib/notices';
import { cn } from '../../lib/utils';

/**
 * Bottom-centred notice stack ("toast") for confirmations such as a saved case
 * or a completed checklist. The live region stays mounted so assistive tech
 * announces notices as they are appended.
 */
export function Toaster() {
  const notices = useNotices();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[120] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      {notices.map((notice) => (
        <div
          key={notice.id}
          className={cn(
            'pointer-events-auto flex max-w-full animate-fade-up items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lift',
            notice.tone === 'success'
              ? 'bg-ink-950 text-global-paper'
              : 'bg-cobalt-700 text-plate-text'
          )}
        >
          {notice.tone === 'success' ? (
            <CheckCircle2 size={15} className="shrink-0 text-jade-300" aria-hidden="true" />
          ) : (
            <Info size={15} className="shrink-0 text-plate-text" aria-hidden="true" />
          )}
          <span className="min-w-0">{notice.message}</span>
        </div>
      ))}
    </div>
  );
}
