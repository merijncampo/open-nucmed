import {
  ArrowRight,
  BookOpen,
  CircleDot,
  Clock,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scintigram } from '../visual/Scintigram';

const HERO_SEARCH_SUGGESTIONS = ['Botscan', 'PSMA PET/CT', 'Nuchter', 'Leefregels'];

export function Hero() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const submit = (value: string) => {
    const term = value.trim();
    navigate(term ? `/zoeken?q=${encodeURIComponent(term)}` : '/zoeken');
  };

  return (
    <section className="relative overflow-hidden bg-global-paper pb-16 pt-10 sm:pb-20 sm:pt-14">
      <div
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35] mask-fade-b"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-40 top-10 h-[30rem] w-[30rem] rounded-full bg-jade-100/50 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 top-40 h-[26rem] w-[26rem] rounded-full bg-cobalt-100/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="wrap relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-jade-200 bg-white/80 py-1 pl-1 pr-3.5 shadow-soft backdrop-blur">
              <span className="flex h-6 items-center gap-1 rounded-full bg-jade-600 px-2 font-mono text-3xs font-semibold uppercase tracking-[0.14em] text-white">
                <Sparkles size={9} /> nieuw
              </span>
              <span className="text-2xs font-medium text-ink-600">
                Casusbibliotheek met synthetische scans
              </span>
            </div>

            <h1 className="display text-[2.75rem] text-ink-950 sm:text-[4rem] lg:text-[4.6rem]">
              Nucleaire geneeskunde,
              <br className="hidden sm:block" />{' '}
              <span className="italic text-jade-700">helder</span> uitgelegd.
            </h1>

            <p className="lede mt-6 max-w-xl">
              Van botscan tot 177Lu-PSMA: begrijp wat er in uw lichaam gebeurt, hoe straling werkt
              en wat u zelf kunt voorbereiden. Voor patiënten, studenten en klinische teams — open
              source en vendor-neutraal.
            </p>

            <form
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
              <div className="group relative flex items-center gap-2 rounded-2xl border border-ink-150 bg-white p-1.5 shadow-soft transition-shadow focus-within:shadow-lift">
                <Search size={18} className="ml-2.5 shrink-0 text-ink-350" aria-hidden="true" />
                <input
                  id="hero-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Waar zoekt u naar? Bijv. botscan of nuchter"
                  className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink-900 placeholder:text-ink-350 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-ink-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-ink-800"
                >
                  Zoek <ArrowRight size={14} />
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                Veelgezocht
              </span>
              {HERO_SEARCH_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => submit(s)}
                  className="rounded-full border border-ink-150 bg-white/70 px-2.5 py-1 text-2xs text-ink-600 transition-all hover:-translate-y-px hover:border-ink-300 hover:bg-white hover:text-ink-950"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-2xs text-ink-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-jade-600" /> Medisch gecontroleerd
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen size={13} className="text-jade-600" /> MIT-licentie
              </span>
              <span className="flex items-center gap-1.5">
                <Users size={13} className="text-jade-600" /> Zonder account
              </span>
            </div>
          </div>

          <HeroVisual />
        </div>
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* Orbit decoration */}
      <div
        className="pointer-events-none absolute -inset-10 flex items-center justify-center opacity-60"
        aria-hidden="true"
      >
        <div className="absolute h-[82%] w-[82%] rounded-full border border-ink-200/60" />
        <div className="absolute h-[64%] w-[64%] animate-orbit rounded-full border border-dashed border-jade-300/70">
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-jade-500" />
        </div>
      </div>

      <div className="grain relative overflow-hidden rounded-[2rem] border border-ink-900/10 bg-ink-950 p-3 shadow-lift">
        <div className="relative overflow-hidden rounded-[1.4rem] bg-black">
          <div className="aspect-[4/5]">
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
            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 font-mono text-3xs uppercase tracking-[0.16em] text-white/70 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-jade-400" /> live render
            </div>
            <div className="absolute right-4 top-4 font-mono text-3xs uppercase tracking-[0.14em] text-white/70">
              99mTc-HDP
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
              <div className="font-mono text-3xs uppercase leading-relaxed tracking-[0.12em] text-white/70">
                <div>Whole-body · 20 min</div>
                <div>Anterior · 512²</div>
              </div>
              <div className="flex items-end gap-[3px]">
                {[0.35, 0.5, 0.72, 1, 0.72, 0.5, 0.35].map((h, i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-sm bg-jade-400/80"
                    style={{ height: `${h * 22}px` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-3 py-3">
          <div>
            <p className="font-mono text-3xs uppercase tracking-[0.16em] text-white/70">
              specimencollectie
            </p>
            <p className="text-sm font-medium text-white/90">
              Synthetische beelden, geen patiëntdata
            </p>
          </div>
          <CircleDot size={16} className="text-jade-400" />
        </div>
      </div>

      {/* Floating fact cards */}
      <div className="absolute -left-4 bottom-24 hidden w-44 animate-drift rounded-2xl border border-ink-100 bg-white/95 p-3.5 shadow-lift backdrop-blur sm:block">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-jade-50 text-jade-700">
            <Clock size={13} />
          </span>
          <span className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
            halvering
          </span>
        </div>
        <p className="mt-2 font-display text-2xl leading-none tracking-tight text-ink-950">
          6,01 uur
        </p>
        <p className="mt-1 text-xs text-ink-500">Technetium-99m</p>
      </div>

      <div className="absolute -right-3 top-10 hidden w-40 animate-drift rounded-2xl border border-ink-100 bg-white/95 p-3.5 shadow-lift backdrop-blur sm:block [animation-delay:1.6s]">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600">
            <ShieldCheck size={13} />
          </span>
          <span className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">dosis</span>
        </div>
        <p className="mt-2 font-display text-2xl leading-none tracking-tight text-ink-950">
          4,2 mSv
        </p>
        <p className="mt-1 text-xs text-ink-500">botscan, indicatief</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Paths */
