import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  ChevronRight,
  Command,
  GraduationCap,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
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
      { to: '/over', label: 'Over OpenNucMed' },
      { to: '/contact', label: 'Contact' },
    ],
  },
];

export function Header({ onOpenSearch }: { onOpenSearch: () => void }) {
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
        <div className="no-print relative z-40 bg-ink-950 text-white">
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
              className="absolute right-4 rounded-full p-1 text-white/70 transition-colors hover:text-white"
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
            ? 'border-ink-100 bg-white/90 shadow-[0_1px_20px_-14px_rgba(17,24,39,0.35)] backdrop-blur-xl'
            : 'border-transparent bg-white/70 backdrop-blur-md'
        )}
      >
        <div className="wrap flex h-[var(--nav-h)] items-center justify-between gap-4">
          <Logo />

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

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={onOpenSearch}
              className="group flex h-9 items-center gap-2 rounded-full border border-ink-150 bg-white pl-3 pr-2 text-xs font-medium text-ink-400 shadow-plate transition-all duration-200 hover:-translate-y-px hover:border-ink-250 hover:text-ink-700 sm:pr-2.5"
              aria-label="Zoeken (Command of Control + K)"
            >
              <Search size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Zoeken</span>
              <kbd className="hidden items-center gap-0.5 rounded border border-ink-150 bg-global-wash px-1.5 py-0.5 font-mono text-2xs text-ink-400 sm:flex">
                <Command size={9} /> K
              </kbd>
            </button>

            <NavLink
              to="/academie"
              className={({ isActive }) =>
                cn(
                  'hidden h-9 items-center gap-1.5 rounded-full px-3.5 font-display text-xs font-bold transition-colors md:flex',
                  isActive
                    ? 'bg-ink-900 text-white'
                    : 'text-ink-600 hover:bg-global-wash hover:text-ink-900'
                )
              }
            >
              <GraduationCap size={15} aria-hidden="true" /> Academie
            </NavLink>

            <NavLink
              to="/voorbereiding"
              className="hidden h-9 items-center gap-1.5 rounded-full bg-ink-900 px-4 font-display text-xs font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(17,24,39,0.8)] transition-all duration-300 ease-swift hover:-translate-y-0.5 hover:bg-ink-800 hover:shadow-[0_14px_28px_-14px_rgba(17,24,39,0.75)] sm:flex"
            >
              Mijn afspraak <ArrowRight size={14} aria-hidden="true" />
            </NavLink>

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
