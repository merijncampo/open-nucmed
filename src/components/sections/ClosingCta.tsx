import { ArrowRight, MapPin } from 'lucide-react';
import { ButtonLink } from '../ui/Button';
import { COUNTS } from '../../content/counts';

export function ClosingCta() {
  return (
    <section className="wrap pb-8">
      <div className="grain relative overflow-hidden rounded-[2.5rem] border border-ink-900/10 bg-plate px-[min(1.5rem,7.5vw)] py-14 text-center text-plate-text sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute inset-0 bg-dots opacity-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-jade-500/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-2xl">
          <span className="kicker inline-flex max-w-full flex-wrap justify-center items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-plate-text/70">
            <MapPin size={11} aria-hidden="true" /> {COUNTS.hospitals} afdelingen in Nederland
          </span>
          <h2 className="display mt-5 text-[2.25rem] text-plate-text sm:text-5xl">
            Vind uw afdeling en <span className="text-jade-300">bereid u voor.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-plate-text/70">
            Bekijk welke ziekenhuizen nucleaire diagnostiek en therapie aanbieden, en wat u per
            onderzoek nodig heeft.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/locaties" variant="heroOnPlate" iconRight={<ArrowRight size={16} />}>
              Afdelingen bekijken
            </ButtonLink>
            <ButtonLink to="/faq" variant="heroGhostOnPlate">
              Veelgestelde vragen
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
