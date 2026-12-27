import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { cn, nlNumber } from '../../lib/utils';

/**
 * Puts medical radiation exposure in perspective.
 * All values are population-level educational estimates (mSv), not patient advice.
 */
const REFERENCE_DOSES = [
  { label: 'Röntgenfoto thorax', mSv: 0.02, group: 'dagelijks' },
  { label: 'Vliegreis Amsterdam–New York', mSv: 0.1, group: 'dagelijks' },
  { label: 'Natuurlijke achtergrond per jaar', mSv: 2.5, group: 'jaar' },
  { label: 'Mammografie', mSv: 0.4, group: 'dagelijks' },
  { label: 'CT abdomen', mSv: 7.5, group: 'jaar' },
  { label: 'Botscan (99mTc-HDP)', mSv: 4.2, group: 'scan', highlight: true },
  { label: 'V/Q-SPECT longembolie', mSv: 1.8, group: 'scan', highlight: true },
  { label: 'FDG PET/CT', mSv: 6.0, group: 'scan', highlight: true },
  { label: 'PSMA PET/CT', mSv: 5.5, group: 'scan', highlight: true },
  { label: 'Coronair angiografie', mSv: 7, group: 'jaar' },
];

const MAX = 10;

export function DoseScale({ className }: { className?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const sorted = useMemo(() => [...REFERENCE_DOSES].sort((a, b) => a.mSv - b.mSv), []);

  return (
    <div
      className={cn(
        'rounded-3xl border border-ink-100 bg-white p-[min(1.5rem,7.5vw)] shadow-plate sm:p-8',
        className
      )}
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <h3 className="text-lg font-display font-extrabold text-ink-950 tracking-tight">
            Stralingsdosis in perspectief
          </h3>
          <p className="mt-1 text-sm text-ink-500">
            Effectieve dosis in millisievert (mSv). Hoe lager, hoe minder stralingsbelasting.
          </p>
        </div>
        <span className="chip max-w-full flex-wrap [overflow-wrap:anywhere]">
          <Info size={11} /> educatieve schatting
        </span>
      </div>

      <ul className="space-y-2.5">
        {sorted.map((dose) => {
          const pct = Math.max(2, (dose.mSv / MAX) * 100);
          const isActive = hover === dose.label;
          return (
            <li
              key={dose.label}
              onMouseEnter={() => setHover(dose.label)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(dose.label)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              className={cn(
                'group/reference grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-xl px-3 py-2 transition-colors duration-200 sm:grid-cols-[13rem_1fr_4.5rem]',
                isActive ? 'bg-global-wash' : 'hover:bg-global-wash/60'
              )}
            >
              <span
                className={cn(
                  'truncate text-xs transition-colors',
                  dose.highlight ? 'font-semibold text-ink-900' : 'text-ink-600'
                )}
              >
                {dose.label}
              </span>
              <span className="col-span-2 row-start-2 h-2 overflow-hidden rounded-full bg-global-mist sm:col-span-1 sm:row-start-1">
                <span
                  className={cn(
                    'block h-full rounded-full transition-all duration-700 ease-swift',
                    dose.highlight
                      ? 'bg-gradient-to-r from-jade-400 to-jade-600'
                      : 'bg-gradient-to-r from-ink-200 to-ink-300'
                  )}
                  style={{ width: `${(pct * (isActive ? 1 : 0.94)).toFixed(1)}%` }}
                />
              </span>
              <span className="col-span-2 row-start-1 text-right font-mono text-2xs tabular-nums text-ink-700 sm:col-span-1 sm:row-start-1">
                <span className="sm:hidden">{dose.label.includes('scan') ? '' : ''}</span>
                {nlNumber(dose.mSv, 2)} <span className="text-ink-400">mSv</span>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 border-t border-ink-100 pt-4 text-xs leading-relaxed text-ink-400 [overflow-wrap:anywhere]">
        Bij een therapeutische behandeling liggen de doses bewust veel hoger (tientallen tot
        honderden mSv), omdat het doel bestraling van tumorweefsel is. Uw arts weegt bij elke
        aanvraag nut en stralingsbelasting af volgens het ALARA-principe.
      </p>
    </div>
  );
}
