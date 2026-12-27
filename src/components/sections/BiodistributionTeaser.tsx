import { ArrowRight, MoveVertical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BiodistributionMap } from '../visual/BiodistributionMap';
import { RADIONUCLIDES } from '../../content/radionuclides';
import { TRACER_BY_ID, fieldAt, formatMinutes } from '../../lib/biodistribution';

/**
 * De sectie op de homepage die laat zien wat de site kan.
 *
 * Geen kaart met een pijl erop, maar het echte beeld: dezelfde component die
 * /biodistributie gebruikt, op twee tijdstippen naast elkaar. Twee frames uit
 * dezelfde opname vertellen de hele belofte — dit verandert met de tijd — zonder
 * dat de homepage zelf een scroll-film hoeft te zijn.
 *
 * De kaart wordt met `onSelect` weggelaten, dus het is hier een `role="img"` en
 * geen groep knoppen: op de homepage is het een voorbeeld, geen gereedschap.
 */

const NUCLEIDE = (id: string) => RADIONUCLIDES.find((n) => n.id === id)!;
const TRACER = TRACER_BY_ID.fdg;
const NUCLIDE = NUCLEIDE(TRACER.nuclide);

const FRAMES = [TRACER.acquisitionMinutes, 240] as const;

export function BiodistributionTeaser() {
  return (
    <section className="relative overflow-hidden border-y border-ink-100 bg-plate py-20 text-plate-text sm:py-24">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(55% 45% at 20% 30%, rgba(111,174,247,0.2), transparent 70%), radial-gradient(45% 40% at 85% 70%, rgba(111,174,247,0.1), transparent 70%)',
        }}
      />

      <div className="wrap relative grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-jade-400" aria-hidden="true" />
            <span className="kicker-on-dark">Fysiologie</span>
          </div>
          <h2 className="display text-3xl tracking-tighter text-plate-text sm:text-5xl">
            Een scan is geen foto.
            <br />
            <span className="text-jade-300">Het is een moment.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-plate-text/70">
            Waar een tracer zit, verandert met de minuut: hij komt op, verdeelt zich, en verdwijnt —
            deels omdat het weefsel hem kwijtraakt, deels omdat de nuclide vervalt. Scroll van
            injectie naar 24 uur en zie het gebeuren, voor vijf tracers.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/biodistributie"
              className="group inline-flex max-w-full items-center gap-2 rounded-full bg-jade-400 px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-jade-300"
            >
              Open de biodistributiekaart
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <span className="flex items-center gap-1.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-plate-text/60">
              <MoveVertical size={12} aria-hidden="true" /> scroll-gedreven
            </span>
          </div>

          <dl className="mt-9 grid max-w-lg grid-cols-[repeat(auto-fit,minmax(min(100%,4rem),1fr))] gap-6 border-t border-white/10 pt-6">
            {[
              { k: '5', v: 'tracers' },
              { k: '24', v: 'uur tijdlijn' },
              { k: '14', v: 'organen' },
            ].map((item) => (
              <div key={item.v}>
                <dt className="font-display text-2xl font-extrabold tracking-tighter text-plate-text">
                  {item.k}
                </dt>
                <dd className="mt-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-plate-text/60">
                  {item.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {FRAMES.map((minutes) => {
            const { field } = fieldAt(TRACER, NUCLIDE, minutes);
            return (
              <figure
                key={minutes}
                className="overflow-hidden rounded-2xl border border-white/10 bg-black"
              >
                <BiodistributionMap field={field} bloodPool={field.bloed} labels={false} />
                <figcaption className="flex flex-wrap items-center justify-between gap-x-2 border-t border-white/10 px-2.5 py-2 font-display text-3xs font-extrabold uppercase tracking-[0.1em]">
                  <span className="text-plate-text/60">{formatMinutes(minutes)}</span>
                  <span className="text-plate-text/50">
                    {Math.round((field.cortex ?? 0) * 100)}% cortex
                  </span>
                </figcaption>
              </figure>
            );
          })}
          <p className="col-span-2 font-display text-3xs font-extrabold uppercase leading-relaxed tracking-[0.14em] text-plate-text/60">
            [18F]FDG · synthetisch model · geen patiëntbeeld
          </p>
        </div>
      </div>
    </section>
  );
}
