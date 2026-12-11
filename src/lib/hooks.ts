import { useCallback, useEffect, useRef, useState } from 'react';
import { pushNotice } from './notices';

/** Tailwind-friendly breakpoint listener. */
function useMediaQuery(query: string) {
  // Always start at `false` so the server-rendered markup and the first client
  // render agree; the effect corrects the value immediately after hydration.
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Reveal-on-scroll helper, degrades gracefully without IntersectionObserver. */
export function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '-40px 0px -10% 0px', threshold: 0.05, ...options }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [options]);

  return { ref, inView };
}

/**
 * Persisted state (localStorage).
 *
 * Renders `initial` first and hydrates from storage in an effect, so server
 * prerender and client hydration produce identical markup. Storage access is
 * wrapped because it can throw in private mode or when cookies are blocked.
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore unreadable or malformed entries */
    } finally {
      hydrated.current = true;
    }
  }, [key]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage may be unavailable (private mode) — silently ignore */
    }
  }, [key, value]);

  return [value, setValue] as const;
}

/** Debounced value for search inputs. */
export function useDebounced<T>(value: T, delay = 180) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Lock body scroll while an overlay is open, and restore on close. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [active]);
}

/** Escape-to-close for dialogs and sheets. */
export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active, onEscape]);
}

/** Simple focus trap + initial focus for modal dialogs. */
export function useDialogFocus(active: boolean, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active || !ref.current) return;
    const node = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    // Skip `tabindex="-1"` controls: dialogs put their click-catching backdrop
    // first in the DOM, and focusing that invisible button loses the user.
    const focusable = node.querySelectorAll<HTMLElement>(
      [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]',
      ]
        .map((selector) => `${selector}:not([tabindex="-1"])`)
        .join(', ')
    );
    (focusable[0] ?? node).focus();

    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    node.addEventListener('keydown', trap);
    return () => {
      node.removeEventListener('keydown', trap);
      previous?.focus?.();
    };
  }, [active, ref]);
}

/** Copy-to-clipboard with a transient "copied" flag. */
export function useCopy(timeout = 1800) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), timeout);
      } catch {
        setCopied(false);
        pushNotice('Kopiëren lukte niet — selecteer het adres handmatig.', 'info');
      }
    },
    [timeout]
  );
  return { copied, copy };
}

/** Keyboard shortcut listener, e.g. ⌘K / Ctrl+K. */
export function useHotkey(
  combo: { key: string; meta?: boolean; shift?: boolean },
  handler: () => void
) {
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      const metaOk = combo.meta ? e.metaKey || e.ctrlKey : true;
      const shiftOk = combo.shift === undefined ? true : combo.shift === e.shiftKey;
      if (!metaOk || !shiftOk) return;
      if (e.key.toLowerCase() === combo.key.toLowerCase()) {
        e.preventDefault();
        handler();
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [combo.key, combo.meta, combo.shift, handler]);
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso)
  );
