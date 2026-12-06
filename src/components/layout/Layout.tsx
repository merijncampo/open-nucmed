import { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { CommandPalette } from './CommandPalette';
import { PageSkeleton } from '../ui/Feedback';
import { Toaster } from '../ui/Toaster';
import { cn } from '../../lib/utils';

export function Layout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const lastPath = useRef<string | null>(null);

  // On a real page change: move focus to <main> so keyboard and screen-reader
  // users continue from the new content (a client-side route change does not
  // move focus the way a document load does), then reset the scroll position.
  useEffect(() => {
    const changed = lastPath.current !== null && lastPath.current !== location.pathname;
    lastPath.current = location.pathname;
    if (changed && !location.hash) mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname, location.hash]);

  // Reset scroll to the top on route change (hash anchors keep native behaviour).
  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        // Respect the user's motion preference, but read it at scroll time: making
        // the preference a dependency would yank the page back to the top whenever
        // someone changes the OS setting mid-visit.
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className={cn(
          'sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full',
          'focus:bg-ink-900 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white'
        )}
      >
        Direct naar inhoud
      </a>

      <Header onOpenSearch={() => setSearchOpen(true)} />

      <main id="main" ref={mainRef} className="flex-1" tabIndex={-1}>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toaster />
    </div>
  );
}
