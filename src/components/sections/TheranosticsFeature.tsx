import { Activity, ArrowRight, Atom, Target } from 'lucide-react';
import { ButtonLink } from '../ui/Button';
import { Scintigram } from '../visual/Scintigram';
import { THERAPIES } from '../../content/therapies';

export function TheranosticsFeature() {
  const therapy = THERAPIES.find((item) => item.slug === 'lu-psma');

  return (
    <section className="relative overflow-hidden bg-plate py-20 text-plate-text sm:py-24">
      <div
        className="pointer-events-none absolute inset-0 bg-dots opacity-[0.15]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 top-1/3 h-[28rem] w-[28rem] rounded-full bg-jade-600/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="wrap relative grid grid-cols-1 gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-jade-400" aria-hidden="true" />
            <span className="kicker-on-dark">Theranostiek</span>
          </div>
          <h2 className="display text-[2.25rem] text-plate-text sm:text-5xl">
            Dezelfde target, <span className="text-jade-300">een andere lading.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-plate-text/70">
            Theranostiek verbindt beeldvorming en behandeling. Een scan kan informatie geven die het
            behandelteam gebruikt om een behandeling te beoordelen. Uw arts bespreekt wat in uw
            situatie passend is.
          </p>

          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Target,
                title: 'Diagnose',
                value: '68Ga-PSMA PET/CT',
                detail: 'Beeldvorming van het doelwit',
              },
              {
                icon: Activity,
                title: 'Therapie',
                value: '177Lu-PSMA-617',
                detail: 'Gerichte behandeling',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="flex items-center gap-2 text-jade-300">
                  <item.icon size={15} />
                  <span className="font-display text-3xs font-extrabold uppercase tracking-[0.16em]">
                    {item.title}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-plate-text">{item.value}</p>
                <p className="mt-0.5 text-xs text-plate-text/70">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink
              to={therapy ? `/therapie#therapy-${therapy.slug}` : '/therapie'}
              variant="jade"
              iconRight={<ArrowRight size={15} />}
            >
              Over PSMA-therapie
            </ButtonLink>
            <ButtonLink
              to="/therapie"
              variant="outline"
              className="border-white/20 bg-white/5 text-plate-text hover:border-white/40 hover:bg-white/10"
            >
              Alle behandelingen
            </ButtonLink>
          </div>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/40 p-3">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-3">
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
                    tracer="68Ga-PSMA-11"
                    label="Synthetische illustratie van diagnostiek"
                  />
                </div>
                <div className="px-3 py-2 label-micro-sm text-plate-text/70">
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
                    tracer="177Lu-PSMA-617"
                    label="Synthetische illustratie van therapie"
                  />
                </div>
                <div className="px-3 py-2 label-micro-sm text-plate-text/70">
                  therapeutisch · 177Lu
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
              <span className="label-micro-sm text-plate-text/70">
                zelfde doelwit · andere toepassing
                <br />
                synthetische illustraties · geen patiëntbeelden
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
