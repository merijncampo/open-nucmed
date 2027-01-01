import { ArrowRight, HeartPulse, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scintigram } from '../visual/Scintigram';

/** Three starting points, without restricting access to other content. */
const ACTIONS = [
  {
    to: '/onderzoeken',
    label: 'Ik zoek een onderzoek',
    detail: 'Uitleg en voorbereiding voor patiënten en naasten',
  },
  { to: '/academie', label: 'Ik studeer of wil oefenen', detail: 'Lessen, casussen en quiz' },
  { to: '/kennisbank', label: 'Ik werk in de zorg', detail: 'Kennisbank en verdieping' },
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
        className="pointer-events-none absolute -left-40 -top-40 h-[42rem] w-[42rem] rounded-full bg-jade-100/40 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-56 top-24 h-[34rem] w-[34rem] rounded-full bg-jade-50/70 blur-[100px]"
        aria-hidden="true"
      />

      <div className="wrap relative pb-20 pt-6 sm:pb-28 sm:pt-10">
        {/* The poster type. `break-words` + `hyphens: auto` on h1 in global.css keeps
            a 7rem Dutch compound inside the wrap at 390 px. */}
        <h1 className="mt-2 font-display text-[2.8rem] font-extrabold leading-[0.94] text-ink-900 tracking-tighter sm:text-[5.5rem] lg:text-7xl xl:text-8xl">
          <span className="block">Nucleaire</span>
          <span className="block">Geneeskunde</span>
          <span className="block">
            Informatie
            <span
              className="ml-2 inline-block h-3 w-3 shrink-0 animate-dot-pulse rounded-full bg-jade-500 sm:ml-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5"
              aria-hidden="true"
            />
          </span>
        </h1>

        <p className="mt-9 max-w-[42rem] text-lg font-medium leading-snug text-ink-600 sm:text-2xl sm:leading-tight">
          Informatie over onderzoeken en behandelingen met radioactieve stoffen. Voor patiënten,
          naasten, studenten en zorgprofessionals — zonder account.
        </p>

        <nav aria-label="Kies uw route" className="mt-8 grid max-w-4xl gap-3 sm:grid-cols-3">
          {ACTIONS.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="rounded-2xl border border-ink-150 bg-white p-4 text-left shadow-plate transition-colors duration-200 hover:border-jade-400 hover:bg-jade-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jade-600"
            >
              <span className="block text-base font-bold text-ink-950">{action.label}</span>
              <span className="mt-1 block text-sm text-ink-600">{action.detail}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          <Link className="text-jade-700 underline underline-offset-4" to="/voorbereiding">
            Bereid uw afspraak voor
          </Link>
          <Link className="text-jade-700 underline underline-offset-4" to="/therapie">
            Behandelingen
          </Link>
          <Link className="text-jade-700 underline underline-offset-4" to="/locaties">
            Zoek een afdeling
          </Link>
        </div>

        <form
          {...{
            toolname: 'search_site',
            tooldescription:
              'Zoek algemene informatie op deze website. Deel geen persoonlijke of patiëntgegevens.',
          }}
          data-testid="hero-search-form"
          action={`${import.meta.env.BASE_URL}zoeken`}
          method="get"
          onSubmit={(e) => {
            e.preventDefault();
            submit(query);
          }}
          className="mt-8 max-w-xl"
          role="search"
        >
          <label htmlFor="hero-search" className="sr-only">
            Zoek een onderzoek, therapie of vraag
          </label>
          <div className="group relative flex items-center gap-2 rounded-full border border-ink-150 bg-white py-2 pl-5 pr-2 shadow-plate transition-shadow focus-within:ring-2 focus-within:ring-jade-600 focus-within:ring-offset-2 focus-within:shadow-plate-hover">
            <Search size={19} className="shrink-0 text-ink-400" aria-hidden="true" />
            <input
              id="hero-search"
              name="q"
              data-testid="hero-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Waar zoekt u naar? Bijv. botscan of nuchter"
              className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink-900 placeholder:text-ink-400 focus:outline-none"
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

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-ink-600">
          <Link
            to="/over#bronnen"
            className="flex items-center gap-1.5 underline underline-offset-2"
          >
            <ShieldCheck size={14} className="text-jade-600" aria-hidden="true" /> Bronnen en uitleg
          </Link>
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
                <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 font-display text-3xs font-extrabold uppercase tracking-[0.16em] text-plate-text/70 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 animate-dot-pulse rounded-full bg-jade-400" /> live
                  render
                </div>
                <div className="absolute right-4 top-4 label-micro-sm text-plate-text/70">
                  99mTc-HDP
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2.5">
              <p className="font-display text-3xs font-extrabold uppercase tracking-[0.16em] text-plate-text/60">
                synthetisch · geen patiëntdata
              </p>
              <p className="label-micro-sm text-plate-text/60">whole-body · 20 min</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
