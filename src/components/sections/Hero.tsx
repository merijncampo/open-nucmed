import { ArrowRight, ChevronRight, HeartPulse, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scintigram } from '../visual/Scintigram';

/**
 * The hero, rebuilt in the design's language.
 *
 * What makes the design work, and what is reproduced here:
 *
 *  - **The headline is the page.** Four lines at up to 7rem, 900 weight, `leading
 *    .9`, stacked as blocks so "Nucleaire / Geneeskunde / Informatie" reads as a
 *    poster. The azure dot after the last word is the only ornament, and it is the
 *    brand mark, not decoration.
 *  - **Two rows of asymmetric pills.** Not a navbar of equal buttons: a wide one
 *    and a narrow one, then reversed. It signals hierarchy without an arrow.
 *  - **Air.** The design leaves a full screen between the headline and the next
 *    block. That is why this section is `min-h-svh` and padded, rather than the
 *    compact hero it replaced.
 *
 * What is deliberately *not* reproduced: the design sets the copy at #6B7280 on
 * pure white, which is 4.83:1 — fine for large text, not for the 15 px body it is
 * also used for. Here the lede is ink-600 (7.87:1). Same look, measured contrast.
 */

/**
 * The four actions, in the design's own order and asymmetry: wide, narrow / narrow,
 * wide. Every pill is the same object — white, a hairline border, 800 weight —
 * because in the design the hierarchy is carried by *width*, not by fill. The
 * azure is reserved for the dot in the headline and the search arrow, so a filled
 * button here would be a second accent and flatten both.
 */
const ACTIONS = [
  { to: '/onderzoeken', label: 'Bekijk onderzoeken', span: 'flex-[1.6]' },
  { to: '/locaties', label: 'Zoek locatie', span: 'flex-[1]' },
  { to: '/therapie', label: 'Theranostics', span: 'flex-[1]' },
  { to: '/academie', label: 'Voor studenten', span: 'flex-[1.6]' },
];

export function Hero() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const submit = (value: string) => {
    const term = value.trim();
    navigate(term ? `/zoeken?q=${encodeURIComponent(term)}` : '/zoeken');
  };

  return (
    <section className="relative overflow-hidden bg-global-paper">
      {/* A faint azure wash behind the headline; the design's ground is white,
          and the wash is what keeps 7rem type from looking pasted on. */}
      <div
        className="pointer-events-none absolute -left-40 -top-40 h-[42rem] w-[42rem] rounded-full bg-jade-100/60 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-56 top-24 h-[34rem] w-[34rem] rounded-full bg-jade-50 blur-[100px]"
        aria-hidden="true"
      />

      <div className="wrap relative pb-20 pt-6 sm:pb-28 sm:pt-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="kicker flex items-center gap-1.5 text-jade-700">
            <Sparkles size={13} aria-hidden="true" /> Nieuw
          </span>
          <Link
            to="/biodistributie"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 transition-colors hover:text-ink-900"
          >
            Biodistributie in de tijd: scroll van injectie naar 24 uur
            <ChevronRight
              size={13}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* The poster type. `break-words` + `hyphens: auto` on h1 in global.css keeps
            a 7rem Dutch compound inside the wrap at 390 px. */}
        <h1 className="mt-8 font-display text-[3.25rem] font-extrabold leading-[0.9] tracking-tighter text-ink-900 sm:text-[5.5rem] lg:text-7xl xl:text-8xl">
          <span className="block">Nucleaire</span>
          <span className="block">Geneeskunde</span>
          <span className="flex items-baseline">
            Informatie
            <span
              className="ml-2 inline-block h-3 w-3 shrink-0 animate-dot-pulse rounded-full bg-jade-500 sm:ml-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5"
              aria-hidden="true"
            />
          </span>
        </h1>

        <p className="mt-9 max-w-[42rem] text-lg font-medium leading-snug text-ink-600 sm:text-2xl sm:leading-tight">
          Het platform voor nucleaire diagnostiek en theranostics. Heldere voorlichting voor
          patiënten, verdiepende educatie voor studenten en professionals — open source, zonder
          account.
        </p>

        <div className="mt-10 flex w-full max-w-[40rem] flex-col gap-4 sm:mt-14 sm:gap-5">
          <div className="flex gap-4 sm:gap-5">
            {ACTIONS.slice(0, 2).map((action) => (
              <HeroButton key={action.to} {...action} />
            ))}
          </div>
          <div className="flex gap-4 sm:gap-5">
            {ACTIONS.slice(2).map((action) => (
              <HeroButton key={action.to} {...action} />
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(query);
          }}
          className="mt-10 max-w-xl sm:mt-14"
          role="search"
        >
          <label htmlFor="hero-search" className="sr-only">
            Zoek een onderzoek, therapie of vraag
          </label>
          <div className="group relative flex items-center gap-2 rounded-full border border-ink-150 bg-white py-2 pl-5 pr-2 shadow-plate transition-shadow focus-within:shadow-plate-hover">
            <Search size={19} className="shrink-0 text-ink-400" aria-hidden="true" />
            <input
              id="hero-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Waar zoekt u naar? Bijv. botscan of nuchter"
              className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink-900 placeholder:text-ink-300 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Zoek"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-jade-600 text-white shadow-plate transition-colors duration-200 hover:bg-jade-700"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </form>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-2xs font-medium text-ink-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-jade-600" aria-hidden="true" /> Medisch
            gecontroleerd
          </span>
          <span className="flex items-center gap-1.5">
            <HeartPulse size={14} className="text-jade-600" aria-hidden="true" /> Geen
            patiëntgegevens
          </span>
          <span className="flex items-center gap-1.5">
            <Sparkles size={14} className="text-jade-600" aria-hidden="true" /> MIT-licentie
          </span>
        </div>
      </div>

      {/*
        The scan sits *under* the text, not beside it: the design gives the type the
        full width and lets the image be the second screen. On a wide display the
        plate is offset to the right so the two do not fight.
      */}
      <div className="wrap relative pb-16">
        <div className="relative mx-auto max-w-3xl lg:mr-0 lg:max-w-2xl">
          <div className="grain relative overflow-hidden rounded-hero border border-ink-900/10 bg-plate p-2.5 shadow-lift">
            <div className="relative overflow-hidden rounded-[1.5rem] bg-black">
              <div className="aspect-[16/10]">
                <Scintigram
                  image={{
                    pattern: 'wholebody',
                    hotspots: [
                      { x: 0.5, y: 0.2, r: 0.06, intensity: 0.9 },
                      { x: 0.37, y: 0.36, r: 0.05, intensity: 0.8 },
                      { x: 0.5, y: 0.55, r: 0.08, intensity: 0.95 },
                      { x: 0.42, y: 0.56, r: 0.08, intensity: 0.9 },
                      { x: 0.48, y: 0.66, r: 0.045, intensity: 0.8 },
                      { x: 0.46, y: 0.44, r: 0.03, intensity: 0.85 },
                      { x: 0.6, y: 0.62, r: 0.026, intensity: 0.85 },
                    ],
                  }}
                  label="Synthetisch whole-body scintigram"
                />
              </div>
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 font-mono text-3xs uppercase tracking-[0.16em] text-plate-text/70 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 animate-dot-pulse rounded-full bg-jade-400" /> live
                  render
                </div>
                <div className="absolute right-4 top-4 font-mono text-3xs uppercase tracking-[0.14em] text-plate-text/70">
                  99mTc-HDP
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-3 py-2.5">
              <p className="font-mono text-3xs uppercase tracking-[0.16em] text-plate-text/60">
                synthetisch · geen patiëntdata
              </p>
              <p className="font-mono text-3xs uppercase tracking-[0.14em] text-plate-text/60">
                whole-body · 20 min
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroButton({ to, label, span }: { to: string; label: string; span: string }) {
  return (
    <Link
      to={to}
      className={[
        // 58 px on a phone, 72 px from `sm` — the design's own `hero-button`
        // heights, with its 800 weight and its full-round radius.
        'group flex h-[3.625rem] items-center justify-center rounded-full px-[1.125rem] text-center',
        'font-display text-sm font-extrabold tracking-tight sm:h-[4.5rem] sm:px-10 sm:text-[1.0625rem]',
        'border border-ink-150 bg-white text-ink-900 shadow-plate',
        'transition-[transform,background-color,box-shadow,color,border-color] duration-300 ease-swift',
        'hover:-translate-y-[3px] hover:border-jade-200 hover:bg-global-paper hover:text-jade-700 hover:shadow-plate-hover',
        'active:translate-y-0 active:scale-[0.98]',
        span,
      ].join(' ')}
    >
      {label}
    </Link>
  );
}
