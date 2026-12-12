import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react';
import { SITE } from '../../content/site';
import { SEARCH_SUGGESTIONS } from '../../lib/search-suggestions';
import type { SearchFn, SearchResult } from '../../lib/search';
import { useDebounced, useDialogFocus, useEscape, useScrollLock } from '../../lib/hooks';
import { cn } from '../../lib/utils';

/**
 * ⌘K / Ctrl+K command palette. Keyboard-first, with full ARIA combobox
 * semantics and a graceful empty state.
 */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const debounced = useDebounced(query, 120);

  // The index is every procedure, therapy and department description: ~30 kB of
  // text that a visitor who never opens ⌘K should not download. The palette is on
  // screen before anyone has typed two characters, so the chunk arrives in time;
  // `pending` caches the promise so a slow import is not started twice.
  const pending = useRef<Promise<SearchFn> | null>(null);
  const search = useRef<SearchFn | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    if (!open || search.current) return;
    let cancelled = false;
    pending.current ??= import('../../lib/search').then((m) => m.searchAll);
    pending.current
      .then((fn) => {
        if (cancelled) return;
        search.current = fn;
        setResults(fn(debounced, 8));
      })
      .catch(() => {
        /* A failed chunk must not break the dialog: the page links still work. */
      });
    return () => {
      cancelled = true;
    };
  }, [open, debounced]);

  // Re-run the query as the (debounced) text changes, once the index has landed.
  useEffect(() => {
    if (search.current) setResults(search.current(debounced, 8));
  }, [debounced]);

  useScrollLock(open);
  useEscape(open, onClose);
  // Keep Tab inside the dialog and hand focus back to the trigger on close.
  useDialogFocus(open, dialogRef);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  useEffect(() => setActive(0), [debounced]);

  const go = useCallback(
    (href: string) => {
      onClose();
      navigate(href);
    },
    [navigate, onClose]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      // With results, Enter opens the active one; with none, it submits to the
      // search page — the form's own onSubmit does the same, so both paths agree.
      // This is handled first: before, an empty result list returned early and
      // Enter did nothing at all.
      e.preventDefault();
      if (results.length) go(results[active].href);
      else go(`/zoeken?q=${encodeURIComponent(query.trim())}`);
      return;
    }
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    // The panel is centred on the viewport, not hung from the top edge. The
    // design's search sits in the optical middle of the screen — that is what
    // makes it feel like a command surface rather than a dropdown — and at
    // `justify-center` it can never ride up under the sticky header. On a phone
    // it keeps a 1 rem gutter, so a 390 px screen still shows the whole border.
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6 sm:px-6">
      <button
        type="button"
        aria-label="Zoeken sluiten"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-scrim/50 backdrop-blur-[10px] animate-fade-in"
        tabIndex={-1}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Zoeken in ${SITE.name}`}
        className="relative z-10 flex max-h-[calc(100dvh-3rem)] w-full max-w-[46rem] animate-scale-in flex-col overflow-hidden rounded-[1.75rem] border border-ink-100 bg-global-paper p-4 shadow-lift sm:rounded-[2rem] sm:p-6"
      >
        {/* The design's search: one large rounded field, the input inside it, and
            the submit as a solid azure disc on the right. The form is the field —
            Enter submits, which is what the arrow promises. */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (results.length) go(results[active].href);
            else go(`/zoeken?q=${encodeURIComponent(query.trim())}`);
          }}
          role="search"
        >
          {/* The field. Two rules from the design: the input owns the full width
              between the glyph and the submit disc, so the placeholder is never
              clipped by the button; and the submit is a disc, not a rounded
              square, because it is the only filled accent in the panel.

              The old field put a 44 px button inside a 22 px padding box on a
              narrow panel — at 390 px the placeholder ended underneath it. The
              input now has `flex-1` with `min-w-0`, the disc is fixed, and the
              type steps down below `sm` instead of overflowing. */}
          <div className="flex items-center gap-2.5 rounded-[1.25rem] border border-ink-150 bg-global-wash/70 py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-jade-300 focus-within:bg-global-paper sm:gap-3">
            <Search size={20} className="shrink-0 text-ink-400" aria-hidden="true" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="cmd-results"
              aria-autocomplete="list"
              aria-activedescendant={results.length ? `cmd-item-${active}` : undefined}
              placeholder="Waar bent u naar op zoek?"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-base font-semibold text-ink-900 placeholder:font-medium placeholder:text-ink-350 focus:outline-none sm:text-lg"
            />
            <button
              type="submit"
              aria-label="Start zoekopdracht"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-jade-600 text-white shadow-plate transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-jade-700 active:translate-y-0 active:scale-95"
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </form>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto p-2">
          {debounced.length < 2 && (
            <div className="px-2 py-4">
              <p className="mb-3 text-center font-display text-2xs font-extrabold uppercase tracking-[0.16em] text-ink-350">
                Veelgezocht
              </p>
              <div className="flex flex-wrap justify-center gap-2 px-1">
                {SEARCH_SUGGESTIONS.slice(0, 5).map((s) => (
                  <button
                    key={s}
                    onClick={() => setQuery(s)}
                    className="rounded-full border border-ink-150 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-600 shadow-plate transition-colors hover:border-jade-300 hover:text-jade-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {debounced.length >= 2 && results.length === 0 && (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-semibold text-ink-800">
                Geen resultaten voor “{debounced}”
              </p>
              <p className="mt-1 text-xs text-ink-500">
                Probeer een andere spelling, of blader door de onderzoeken van A–Z.
              </p>
              <button onClick={() => go('/onderzoeken')} className="btn-outline btn-sm mt-4">
                Alle onderzoeken bekijken
              </button>
            </div>
          )}

          <ul id="cmd-results" role="listbox" aria-label="Zoekresultaten">
            {results.map((r, i) => (
              <li key={r.id} role="option" aria-selected={i === active} id={`cmd-item-${i}`}>
                <button
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r.href)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                    i === active ? 'bg-global-wash shadow-soft' : 'hover:bg-global-wash/60'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-display text-2xs font-extrabold uppercase',
                      i === active
                        ? 'border-jade-200 bg-jade-50 text-jade-700'
                        : 'border-ink-150 bg-global-wash text-ink-400'
                    )}
                  >
                    {r.section.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-900">
                      {r.title}
                    </span>
                    <span className="block truncate text-xs text-ink-400">{r.section}</span>
                  </span>
                  {i === active && (
                    <CornerDownLeft
                      size={14}
                      className="shrink-0 text-ink-350"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-ink-100 bg-global-paper px-3 pt-3 text-xs text-ink-400 sm:px-4">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-ink-150 px-1 py-0.5 font-mono">↑</kbd>
            <kbd className="rounded border border-ink-150 px-1 py-0.5 font-mono">↓</kbd>
            navigeren
          </span>
          <button
            onClick={() => go('/zoeken')}
            className="flex items-center gap-1 hover:text-ink-800"
          >
            Alle resultaten <ArrowRight size={11} />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
