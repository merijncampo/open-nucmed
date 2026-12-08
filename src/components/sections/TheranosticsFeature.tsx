import { Activity, ArrowRight, Atom, Target } from 'lucide-react';
import { ButtonLink } from '../ui/Button';
import { Scintigram } from '../visual/Scintigram';
import { THERAPIES } from '../../content/therapies';

export function TheranosticsFeature() {
  const therapy = THERAPIES[1]; // 177Lu-PSMA

  return (
    <section className="relative overflow-hidden bg-ink-950 py-20 text-white sm:py-24">
      <div
        className="pointer-events-none absolute inset-0 bg-dots opacity-[0.15]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 top-1/3 h-[28rem] w-[28rem] rounded-full bg-jade-600/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="wrap relative grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-jade-400" />
            <span className="font-mono text-2xs uppercase tracking-[0.2em] text-jade-300">
              theranostiek
            </span>
          </div>
          <h2 className="display text-[2.25rem] text-white sm:text-5xl">
            Dezelfde target, <span className="italic text-jade-300">een andere lading.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70">
            Theranostiek koppelt diagnostiek aan therapie. Eerst laat een PET-scan zien of de tumor
            de receptor draagt; daarna kan een radionuclide met bètastraling precies dát weefsel
            behandelen.
          </p>

          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Target,
                title: 'Diagnose',
                value: '68Ga-PSMA PET/CT',
                detail: 'Licht het target eiwit op',
              },
              {
                icon: Activity,
                title: 'Therapie',
                value: '177Lu-PSMA-617',
                detail: 'Bestraalt dezelfde cellen',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="flex items-center gap-2 text-jade-300">
                  <item.icon size={15} />
                  <span className="font-mono text-3xs uppercase tracking-[0.16em]">
                    {item.title}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">{item.value}</p>
                <p className="mt-0.5 text-xs text-white/70">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink
              to={`/therapie#therapy-${therapy.slug}`}
              variant="jade"
              iconRight={<ArrowRight size={15} />}
            >
              Over PSMA-therapie
            </ButtonLink>
            <ButtonLink
              to="/therapie"
              variant="outline"
              className="border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
            >
              Alle behandelingen
            </ButtonLink>
          </div>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/40 p-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="overflow-hidden rounded-2xl bg-black">
                <div className="aspect-square">
                  <Scintigram
                    image={{
                      pattern: 'abdomen',
                      hotspots: [
                        { x: 0.4, y: 0.48, r: 0.09, intensity: 0.9 },
                        { x: 0.58, y: 0.52, r: 0.075, intensity: 0.85 },
                        { x: 0.5, y: 0.66, r: 0.06, intensity: 0.7 },
                      ],
                    }}
                    tracer="18F-PSMA"
                    label="Synthetische PSMA PET-opname"
                  />
                </div>
                <div className="px-3 py-2 font-mono text-3xs uppercase tracking-[0.14em] text-white/70">
                  diagnostisch · 68Ga
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl bg-black">
                <div className="aspect-square">
                  <Scintigram
                    image={{
                      pattern: 'abdomen',
                      hotspots: [
                        { x: 0.4, y: 0.48, r: 0.14, intensity: 0.95 },
                        { x: 0.58, y: 0.52, r: 0.12, intensity: 0.9 },
                        { x: 0.5, y: 0.66, r: 0.09, intensity: 0.75 },
                      ],
                    }}
                    tracer="177Lu-DOTATATE"
                    label="Synthetische therapeutische dosisverdeling"
                  />
                </div>
                <div className="px-3 py-2 font-mono text-3xs uppercase tracking-[0.14em] text-white/70">
                  therapeutisch · 177Lu
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
              <span className="font-mono text-3xs uppercase tracking-[0.12em] text-white/70">
                zelfde molecuul · andere straling
              </span>
              <Atom size={14} className="text-jade-300" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Safety */
