import { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CommandPalette } from './CommandPalette';
import { SettingsPanel } from './SettingsPanel';
import { PageSkeleton } from '../ui/Feedback';
import { Toaster } from '../ui/Toaster';
import { initPreferences, usePreferences } from '../../lib/preferences';
import { useHotkey } from '../../lib/hooks';
import { cn } from '../../lib/utils';

/**
 * The shell.
 *
 * Three things live here beyond the chrome: the preferences boot (so every page
 * inherits the theme before it paints), the PrivacyShield (which has to see
 * visibilitychange, and that is a document-level event), and the skip link.
 */
export function Layout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preferences] = usePreferences();
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const lastPath = useRef<string | null>(null);

  useEffect(() => initPreferences(), []);

  useHotkey({ key: '?', shift: true }, () => setSettingsOpen(true));

  /**
   * PrivacyShield. The design blurred on `visibilitychange` but never remembered
   * the choice; here the choice is a stored preference and the blur is a data
   * attribute on <html>, so the CSS decides what is hidden (`[data-shield-hide]`)
   * and the shield bar stays readable.
   */
  useEffect(() => {
    if (!preferences.privacyShield) {
      document.documentElement.removeAttribute('data-shield');
      return;
    }
    const sync = () => {
      if (document.hidden) document.documentElement.dataset.shield = 'on';
      else document.documentElement.removeAttribute('data-shield');
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('blur', sync);
    window.addEventListener('focus', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('blur', sync);
      window.removeEventListener('focus', sync);
      document.documentElement.removeAttribute('data-shield');
    };
  }, [preferences.privacyShield]);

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
    <div className="flex min-h-dvh flex-col bg-global-paper text-ink-900">
      <a
        href="#main"
        className={cn(
          'sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full',
          'focus:bg-plate focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-plate-text'
        )}
      >
        Direct naar inhoud
      </a>

      <Header
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Everything behind the shield lives in this node, so blurring it cannot
          catch the shield bar itself. */}
      <div data-shield-hide className="flex flex-1 flex-col">
        <CoverScreen visible={preferences.privacyShield} />

        <main id="main" ref={mainRef} className="flex-1" tabIndex={-1}>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>

        <Footer />
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <Toaster />
    </div>
  );
}

/**
 * Sits on top of the blurred page while the tab is in the background. It is
 * `fixed` and invisible until the shield is on, so it does not intercept a click
 * in normal use; when the reader comes back, the shield comes off and the page is
 * exactly where they left it.
 */
function CoverScreen({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-global-paper/20"
      aria-hidden="true"
    >
      <div className="rounded-2xl border border-ink-100 bg-white/90 px-5 py-4 text-center shadow-plate backdrop-blur-sm">
        <Eye size={20} className="mx-auto text-jade-700" aria-hidden="true" />
        <p className="mt-2 font-display text-sm font-extrabold text-ink-950">
          PrivacyShield actief
        </p>
        <p className="mt-0.5 text-xs text-ink-500">De inhoud verschijnt zodra u terugkomt.</p>
      </div>
    </div>
  );
}
