import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CalendarClock,
  ChevronRight,
  Command,
  MapPin,
  Menu,
  Moon,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { HEADLINE_COUNTS, NAV_PRIMARY } from '../../content/nav';
import { FEATURED_PROCEDURES } from '../../content/featured';
import { useHotkey, usePersistentState } from '../../lib/hooks';
import { usePreferences } from '../../lib/preferences';
import { cn } from '../../lib/utils';
import { Sheet } from '../ui/Overlay';

/** The design's eight quick links, in its order. Two columns of four. */
const DIRECT_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/onderzoeken', label: 'Onderzoeken' },
  { to: '/therapie', label: 'Therapie' },
  { to: '/academie', label: 'Academie' },
  { to: '/kennisbank/isotopen', label: 'Fysica' },
  { to: '/locaties', label: 'Locaties' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
] as const;

const MOBILE_GROUPS = [
  {
    title: 'Patiëntinformatie',
    links: [
      { to: '/onderzoeken', label: 'Onderzoeken van A–Z' },
      { to: '/voorbereiding', label: 'Voorbereiding' },
      { to: '/therapie', label: 'Behandelingen' },
      { to: '/veiligheid', label: 'Stralingsveiligheid' },
      { to: '/praktisch', label: 'Praktische informatie' },
      { to: '/faq', label: 'Veelgestelde vragen' },
    ],
  },
  {
    title: 'Academie',
    links: [
      { to: '/academie', label: 'Leeromgeving' },
      { to: '/academie/casussen', label: 'Casusbibliotheek' },
      { to: '/academie/isotopen', label: 'Isotopenlab' },
      { to: '/academie/quiz', label: 'Kennisquiz' },
      // The daily question is the low-effort entry point: one question, no session.
      { to: '/dagvraag', label: 'Dagvraag' },
    ],
  },
  {
    title: 'Meer',
    links: [
      { to: '/kennisbank', label: 'Kennisbank' },
      { to: '/locaties', label: 'Afdelingen in Nederland' },
      { to: '/updates', label: 'Updates' },
      { to: '/vacatures', label: 'Vacatures' },
      { to: '/over', label: 'Over dit platform' },
      { to: '/contact', label: 'Contact' },
    ],
  },
];

/**
 * The header, on the design's terms.
 *
 * The design's phone header is a wordmark on the left and a row of icon buttons on
 * the right — shield, moon, search and menu — with the nav hidden on smaller
 * screens. The moon switches theme; the menu includes a visible settings entry.
 * On wide screens, text navigation and a separate settings button remain visible.
 */
export function Header({
  onOpenSearch,
  onOpenSettings,
}: {
  onOpenSearch: () => void;
  onOpenSettings: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [announcement, setAnnouncement] = usePersistentState('onm-announcement-dismissed', false);
  const location = useLocation();

  useHotkey({ key: 'k', meta: true }, onOpenSearch);

  /**
   * The moon toggles between light and dark and writes an explicit preference —
   * it does not flip `auto` into the opposite of what the screen shows, because a
   * reader who has never chosen has no `auto` they remember. `auto` stays the
   * default until the first press; after that the choice is theirs and persisted.
   */
  const [preferences, setPreferences] = usePreferences();
  const isDark = preferences.theme === 'dark';
  const toggleTheme = () => setPreferences({ theme: isDark ? 'light' : 'dark' });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const closeSheet = useCallback(() => setMobileOpen(false), []);

  return (
    <>
      {!announcement && (
        <div className="no-print relative z-40 bg-plate text-plate-text">
          <div className="wrap flex items-center justify-center gap-3 py-2 pr-12 text-center text-xs">
            <Sparkles size={13} className="shrink-0 text-jade-300" aria-hidden="true" />
            <p>
              <span className="font-semibold">Voor uw afspraak:</span> volg altijd de instructies
              van uw eigen afdeling —
              <Link
                to="/voorbereiding"
                className="ml-1 underline decoration-white/35 underline-offset-2 hover:decoration-white"
              >
                bekijk de voorbereiding
              </Link>
            </p>
            <button
              onClick={() => setAnnouncement(true)}
              aria-label="Melding sluiten"
              className="absolute right-4 rounded-full p-1 text-plate-text/70 transition-colors hover:text-plate-text"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      <header
        className={cn(
          'no-print sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300',
          scrolled
            ? 'border-ink-100 bg-global-paper/90 shadow-[0_1px_20px_-14px_rgba(17,24,39,0.35)] backdrop-blur-xl'
            : 'border-transparent bg-global-paper/70 backdrop-blur-md'
        )}
      >
        <div className="wrap flex h-[var(--nav-h)] items-center justify-between gap-4">
          {/* On a phone the design shows the naked mark, not the name: the icon row
              needs the width, and a two-line wordmark next to four buttons reads as
              a browser tab, not a header. From `sm` the name comes back. */}
          <Logo compact className="sm:hidden" />
          <span className="hidden sm:flex">
            <Logo />
          </span>

          <nav
            aria-label="Hoofdnavigatie"
            className="hidden items-center gap-0.5 min-[1360px]:flex"
          >
            {NAV_PRIMARY.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-full px-2 py-2 font-display text-xs font-bold transition-colors duration-200',
                    isActive ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      className={cn(
                        'absolute inset-x-3.5 -bottom-0.5 h-[2px] origin-left rounded-full bg-jade-500 transition-transform duration-300 ease-swift',
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* The design's icon row: four circles on one baseline, 40 px, a 20 px
              glyph and no box around the inactive ones. The states are the part
              that matters: the design brightens the *ink* of the icon that owns
              the current screen. It does not repaint it green and it does not
              scale it — that was our own addition, and it read as a second brand
              colour in a header that has exactly one accent. So "active" is now a
              filled wash behind a near-black glyph, with `aria-current` to say so
              out loud. */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <Link
              to="/beveiliging"
              aria-label="Beveiligingscentrum"
              title="Beveiligingscentrum"
              aria-current={location.pathname === '/beveiliging' ? 'page' : undefined}
              className={cn(
                'circle-btn',
                location.pathname === '/beveiliging' && 'circle-btn-active'
              )}
            >
              <ShieldCheck size={20} aria-hidden="true" />
            </Link>

            {/* The design's moon, not our sliders.
                The icon is the second thing a reader looks for in this header, and
                a sliders glyph does not say "theme" to anyone who has not opened
                it. So the moon is the shortcut the design intended: one press flips
                light/dark. Settings are also available in the menu or through the
                visible desktop button; a context menu is only an extra shortcut.
                `aria-pressed` carries the theme state. */}
            <button
              onClick={toggleTheme}
              onContextMenu={(event) => {
                event.preventDefault();
                onOpenSettings();
              }}
              aria-pressed={isDark}
              aria-label={`Thema: nu ${preferences.theme === 'auto' ? 'automatisch' : isDark ? 'donker' : 'licht'}. Klik om te wisselen, of open de instellingen voor tekstgrootte en meer.`}
              title={`Thema: ${preferences.theme === 'auto' ? 'auto' : isDark ? 'donker' : 'licht'} — klik om te wisselen`}
              className="circle-btn"
            >
              {isDark ? (
                <Sun size={20} aria-hidden="true" />
              ) : (
                <Moon size={20} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="hidden min-h-10 rounded-full px-2 text-xs font-semibold text-ink-700 hover:bg-global-wash min-[1360px]:inline-flex min-[1360px]:items-center"
              aria-label="Weergave en toegankelijkheid"
            >
              Weergave
            </button>

            <button
              onClick={onOpenSearch}
              className="group flex h-[40px] w-[40px] shrink-0 items-center justify-center gap-2 rounded-full text-ink-600 transition-[transform,background-color,color] duration-300 ease-swift hover:-translate-y-px hover:bg-global-wash hover:text-ink-900 md:w-auto md:justify-start md:pl-3 md:pr-2.5"
              aria-label="Zoeken K (Command of Control + K)"
            >
              <Search size={20} aria-hidden="true" />
              {/* Named from `md` up, not from `sm`: at 640 px the four icon
                  buttons plus a labelled search field plus a "Zoeken" label
                  overflowed the bar. Below `md` the magnifier and the ⌘K key are
                  the whole button, which is exactly the design's phone header. */}
              <span className="hidden text-xs font-semibold md:inline">Zoeken</span>
              <kbd className="hidden items-center gap-0.5 rounded-md border border-ink-150 bg-white px-1.5 py-0.5 font-mono text-2xs text-ink-400 md:flex">
                <Command size={9} /> K
              </kbd>
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              className="circle-btn min-[1360px]:hidden"
              aria-label="Menu openen"
              aria-expanded={mobileOpen}
            >
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>

      {/* The design's phone menu is a dark plate, not a white drawer: the mark and
          the name at the top, "Direct naar" in two columns with the chevrons on
          one line, and the source row (NVNG / EANM / privacy) at the bottom. It
          is the same surface as the footer, so the two ends of every page rhyme.

          The groups below "Direct naar" are the part the design did not draw and
          this site needs: 38 lessons and 35 procedures do not fit in eight links,
          so each audience keeps its own list — flat, one line each, no nested
          accordions to tab through. */}
      <Sheet
        open={mobileOpen}
        onClose={closeSheet}
        title="Menu"
        side="right"
        tone="plate"
        header={
          <span className="flex items-center gap-3">
            <Logo tone="plate" />
          </span>
        }
      >
        <nav aria-label="Mobiele navigatie" className="space-y-8">
          <Link
            to="/voorbereiding"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 transition-colors hover:border-white/25 hover:bg-white/10"
          >
            <span>
              <span className="block text-sm font-semibold text-plate-text">
                Ik heb een afspraak
              </span>
              <span className="block text-xs text-plate-text/60">Bereid uw onderzoek voor</span>
            </span>
            <CalendarClock size={20} className="text-jade-300" aria-hidden="true" />
          </Link>

          <div>
            <h2 className="mb-3 font-display text-3xs font-extrabold uppercase tracking-[0.18em] text-plate-text/50">
              Direct naar
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
              {DIRECT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group flex items-center gap-2 rounded-lg py-2 text-sm font-semibold text-plate-text/70 transition-colors hover:text-plate-text"
                  >
                    <ChevronRight
                      size={13}
                      className="shrink-0 text-plate-text/25 transition-colors group-hover:text-jade-300"
                      aria-hidden="true"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {MOBILE_GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="mb-2 font-display text-3xs font-extrabold uppercase tracking-[0.18em] text-plate-text/50">
                {group.title}
              </h2>
              <ul className="space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between rounded-xl px-3 py-2.5 text-base transition-colors',
                          isActive
                            ? 'bg-white/10 font-semibold text-plate-text'
                            : 'text-plate-text/65 hover:bg-white/[0.06] hover:text-plate-text'
                        )
                      }
                    >
                      {link.label}
                      <ChevronRight size={15} className="text-plate-text/25" aria-hidden="true" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="mb-2.5 flex items-center gap-1.5 font-display text-3xs font-extrabold uppercase tracking-[0.18em] text-plate-text/50">
              <Stethoscope size={12} aria-hidden="true" /> Populaire onderzoeken
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FEATURED_PROCEDURES.map((procedure) => (
                <Link
                  key={procedure.slug}
                  to={`/onderzoeken/${procedure.slug}`}
                  className="rounded-full border border-white/15 px-2.5 py-1 text-xs text-plate-text/70 transition-colors hover:border-white/30 hover:text-plate-text"
                >
                  {procedure.title}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-1 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-base text-plate-text/75 transition-colors hover:bg-white/[0.06] hover:text-plate-text"
            >
              <span className="flex items-center gap-2">
                <Settings2 size={16} className="text-plate-text/70" aria-hidden="true" />
                Weergave en toegankelijkheid
              </span>
              <ChevronRight size={15} className="text-plate-text/25" aria-hidden="true" />
            </button>
            <Link
              to="/beveiliging"
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-base text-plate-text/75 transition-colors hover:bg-white/[0.06] hover:text-plate-text"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-plate-text/70" aria-hidden="true" />
                Beveiligingscentrum
              </span>
              <ChevronRight size={15} className="text-plate-text/25" aria-hidden="true" />
            </Link>
          </div>

          {/* The design's meta row: the two professional associations and the
              privacy page, in one line of small type. It is the only place the
              site names an external body, and it names only the two whose
              standards the content follows. */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-2xs">
            <a
              href="https://www.nvng.nl/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-plate-text/55 transition-colors hover:text-plate-text"
            >
              NVNG
              <span className="sr-only"> (opent in een nieuw venster)</span>
            </a>
            <a
              href="https://www.eanm.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-plate-text/55 transition-colors hover:text-plate-text"
            >
              EANM
              <span className="sr-only"> (opent in een nieuw venster)</span>
            </a>
            <Link
              to="/privacy"
              className="font-semibold text-plate-text/55 transition-colors hover:text-plate-text"
            >
              Privacy
            </Link>
            <span className="ml-auto inline-flex items-center gap-1.5 text-plate-text/60">
              <MapPin size={11} aria-hidden="true" /> {HEADLINE_COUNTS.hospitals} afdelingen
            </span>
          </div>
        </nav>
      </Sheet>
    </>
  );
}
