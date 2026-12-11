import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '../ui/Card';
import { ButtonLink } from '../ui/Button';
import { Reveal } from '../shared/Reveal';
import { Scintigram } from '../visual/Scintigram';
import { CATEGORY_META, PROCEDURES } from '../../content/procedures';
import { COUNTS } from '../../content/counts';
import { mSv } from '../../lib/format';
import { cn } from '../../lib/utils';

export function FeaturedProcedures() {
  const featured = PROCEDURES.filter((p) =>
    [
      'botscan',
      'psma-pet-ct',
      'fdg-pet-ct',
      'myocardperfusie',
      'longembolie-vq',
      'nierfunctie',
    ].includes(p.slug)
  );

  return (
    <section className="border-y border-ink-100 bg-global-wash/50 py-20 sm:py-24">
      <div className="wrap">
        <SectionHeading
          eyebrow="Onderzoeken"
          title="De meest uitgevoerde scans"
          description="Elke pagina legt uit waarom het onderzoek gebeurt, hoe lang het duurt, welke tracer gebruikt wordt en wat u zelf kunt doen."
          action={
            <ButtonLink to="/onderzoeken" variant="outline" iconRight={<ArrowRight size={15} />}>
              Alle {COUNTS.procedures} onderzoeken
            </ButtonLink>
          }
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((proc, i) => {
            const meta = CATEGORY_META[proc.category];
            return (
              <Reveal key={proc.slug} delay={i * 60}>
                <Link
                  to={`/onderzoeken/${proc.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft transition-all duration-300 ease-swift hover:-translate-y-1 hover:border-ink-200 hover:shadow-lift"
                >
                  <div className="relative h-36 overflow-hidden bg-plate">
                    <Scintigram
                      image={{
                        pattern:
                          proc.category === 'cardio'
                            ? 'cardiac'
                            : proc.category === 'long'
                              ? 'thorax'
                              : 'wholebody',
                        hotspots: [
                          { x: 0.5, y: 0.42, r: 0.16, intensity: 0.8 },
                          { x: 0.42, y: 0.6, r: 0.09, intensity: 0.65 },
                          { x: 0.58, y: 0.6, r: 0.09, intensity: 0.6 },
                        ],
                      }}
                      tracer={proc.category === 'cardio' ? '99mTc-tetrofosmine' : '99mTc-HDP'}
                      label=""
                      className="opacity-80 transition-transform duration-700 ease-swift group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-plate via-ink-950/20 to-transparent" />
                    <div className="absolute inset-x-4 bottom-3 flex items-center justify-between">
                      <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.1em] text-plate-text/80 backdrop-blur-sm">
                        {proc.modality}
                      </span>
                      <span className="font-display text-3xs font-extrabold uppercase tracking-[0.1em] text-plate-text/80">
                        {mSv(proc.dose.mSv)} mSv
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-1.5 w-1.5 rounded-full bg-current', meta.accent)} />
                      <span className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
                        {meta.label}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink-950 transition-colors group-hover:text-jade-800">
                      {proc.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-400">{proc.subtitle}</p>
                    <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-500">
                      {proc.purpose}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-xs text-ink-400">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {proc.duration}
                      </span>
                      <span className="flex items-center gap-1 font-medium text-ink-700">
                        Bekijken <ArrowRight size={11} />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Theranostics */
