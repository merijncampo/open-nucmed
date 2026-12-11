import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  ChevronRight,
  Command,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { HEADLINE_COUNTS, NAV_PRIMARY } from '../../content/nav';
import { FEATURED_PROCEDURES } from '../../content/featured';
import { useHotkey, usePersistentState } from '../../lib/hooks';
import { cn } from '../../lib/utils';
import { Sheet } from '../ui/Overlay';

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
 * the right — shield, contrast, search, menu — with the nav hidden. That row is
 * what makes the design feel like a product rather than a blog, so it is here:
 * shield (beveiliging), sliders (instellingen), search, menu. The contrast icon is
 * now the settings panel, because the contrast toggle it pointed at was the one
 * thing the design did not actually implement.
 *
 * Desktop keeps the text nav but gains the two icon buttons, so every page has the
 * same shield the screenshots show.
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
          <div className="wrap flex items-center justify-center gap-3 py-2 text-center text-2xs">
            <Sparkles size={13} className="shrink-0 text-jade-300" aria-hidden="true" />
            <p className="truncate">
              <span className="font-semibold">Nieuw:</span> landelijke richtlijn PSMA PET/CT is
              bijgewerkt —
              <Link
                to="/updates/update-psma-2026"
                className="ml-1 underline decoration-white/35 underline-offset-2 hover:decoration-white"
              >
                lees de toelichting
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

          <nav aria-label="Hoofdnavigatie" className="hidden items-center gap-0.5 lg:flex">
            {NAV_PRIMARY.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-full px-3.5 py-2 font-display text-xs font-bold transition-colors duration-200',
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

          <div className="flex items-center gap-1 sm:gap-1.5">
            <Link
              to="/beveiliging"
              aria-label="Beveiligingscentrum"
              title="Beveiligingscentrum"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-global-wash hover:text-jade-700"
            >
              <ShieldCheck size={19} aria-hidden="true" />
            </Link>

            <button
              onClick={onOpenSettings}
              aria-label="Instellingen"
              title="Instellingen (thema, tekstgrootte, PrivacyShield)"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-global-wash hover:text-jade-700"
            >
              <SlidersHorizontal size={19} aria-hidden="true" />
            </button>

            <button
              onClick={onOpenSearch}
              className="group flex h-9 w-9 items-center justify-center gap-2 rounded-full border border-ink-150 bg-white text-xs font-medium text-ink-400 shadow-plate transition-all duration-200 hover:-translate-y-px hover:border-ink-250 hover:text-ink-700 sm:w-auto sm:justify-start sm:pl-3 sm:pr-2.5"
              aria-label="Zoeken (Command of Control + K)"
            >
              <Search size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Zoeken</span>
              <kbd className="hidden items-center gap-0.5 rounded border border-ink-150 bg-global-wash px-1.5 py-0.5 font-mono text-2xs text-ink-400 sm:flex">
                <Command size={9} /> K
              </kbd>
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-150 bg-white text-ink-800 shadow-plate lg:hidden"
              aria-label="Menu openen"
              aria-expanded={mobileOpen}
            >
              <Menu size={17} />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={mobileOpen} onClose={closeSheet} title="Menu" side="right">
        <nav aria-label="Mobiele navigatie" className="space-y-7">
          <Link
            to="/voorbereiding"
            className="group flex items-center justify-between rounded-2xl border border-jade-200 bg-jade-50 px-4 py-3.5"
          >
            <span>
              <span className="block text-sm font-semibold text-jade-900">Ik heb een afspraak</span>
              <span className="block text-xs text-jade-700/80">Bereid uw onderzoek voor</span>
            </span>
            <CalendarClock size={20} className="text-jade-700" />
          </Link>

          {MOBILE_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-1 font-mono text-2xs uppercase tracking-[0.16em] text-ink-350">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between rounded-xl px-3 py-2.5 text-base transition-colors',
                          isActive
                            ? 'bg-white font-semibold text-ink-950 shadow-soft'
                            : 'text-ink-600 hover:bg-white/60'
                        )
                      }
                    >
                      {link.label}
                      <ChevronRight size={15} className="text-ink-300" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="rounded-2xl border border-ink-100 bg-white/70 p-4">
            <p className="mb-2 flex items-center gap-1.5 font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
              <Stethoscope size={12} /> Populaire onderzoeken
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FEATURED_PROCEDURES.map((p) => (
                <Link
                  key={p.slug}
                  to={`/onderzoeken/${p.slug}`}
                  className="rounded-full border border-ink-150 bg-white px-2.5 py-1 text-xs text-ink-600"
                >
                  {p.title}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-ink-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-base text-ink-700 transition-colors hover:bg-global-wash"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-jade-700" aria-hidden="true" />
                Instellingen
              </span>
              <ChevronRight size={15} className="text-ink-300" />
            </button>
            <Link
              to="/beveiliging"
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-base text-ink-700 transition-colors hover:bg-global-wash"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-jade-700" aria-hidden="true" />
                Beveiligingscentrum
              </span>
              <ChevronRight size={15} className="text-ink-300" />
            </Link>
          </div>

          <div className="flex items-center gap-4 border-t border-ink-100 pt-5 text-xs text-ink-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} /> Medisch gecontroleerd
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen size={13} /> MIT-licentie
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={13} /> {HEADLINE_COUNTS.hospitals} afdelingen
            </span>
          </div>
        </nav>
      </Sheet>
    </>
  );
}
