import { ArrowRight, GraduationCap, ScanLine, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '../ui/Card';
import { Reveal } from '../shared/Reveal';
import { cn } from '../../lib/utils';
import { COUNTS } from '../../content/counts';

const PATHS = [
  {
    to: '/voorbereiding',
    icon: Stethoscope,
    eyebrow: 'Ik heb een afspraak',
    title: 'Bereid uw onderzoek voor',
    description:
      'Nuchter, medicatie, kleding en wat u kunt verwachten. Per onderzoek stap voor stap uitgelegd in gewone taal.',
    cta: 'Naar voorbereiding',
    tone: 'jade' as const,
    tags: ['Nuchter', 'Medicatie', 'Duur'],
  },
  {
    to: '/onderzoeken',
    icon: ScanLine,
    eyebrow: 'Ik wil begrijpen',
    title: 'Zoek uw onderzoek op',
    description: `${COUNTS.procedures} onderzoeken van A–Z met tracer, tijdsduur, stralingsdosis en praktische tips.`,
    cta: 'Alle onderzoeken',
    tone: 'cobalt' as const,
    tags: ['Botscan', 'PET/CT', 'SPECT'],
  },
  {
    to: '/academie',
    icon: GraduationCap,
    eyebrow: 'Ik studeer',
    title: 'Oefen in de academie',
    description:
      'Synthetische casussen, isotopenlab, fysica en toetsvragen — voor MBRT-studenten en AIOS.',
    cta: 'Naar academie',
    tone: 'ink' as const,
    tags: ['Casus', 'Isotopen', 'Quiz'],
  },
];

export function Paths() {
  return (
    <section className="wrap py-20 sm:py-24">
      <SectionHeading
        eyebrow="Kies uw route"
        title="Drie ingangen, één kennisbasis"
        description="Of u nu patiënt, student of zorgprofessional bent: u komt direct bij de informatie die voor u relevant is."
      />

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        {PATHS.map((path, i) => {
          const Icon = path.icon;
          const tones = {
            jade: 'group-hover:border-jade-300 group-hover:bg-jade-50/40',
            cobalt: 'group-hover:border-cobalt-300 group-hover:bg-cobalt-50/40',
            ink: 'group-hover:border-ink-300 group-hover:bg-global-wash',
          } as const;
          const iconTone = {
            jade: 'bg-jade-50 text-jade-700 border-jade-200',
            cobalt: 'bg-cobalt-50 text-cobalt-600 border-cobalt-200',
            ink: 'bg-white text-ink-800 border-ink-200',
          } as const;

          return (
            <Reveal key={path.to} delay={i * 80}>
              <Link
                to={path.to}
                className={cn(
                  'group relative flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-6 shadow-plate transition-all duration-300 ease-swift hover:shadow-plate-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jade-600 motion-safe:hover:-translate-y-1 sm:p-7',
                  tones[path.tone]
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105',
                      iconTone[path.tone]
                    )}
                  >
                    <Icon size={20} />
                  </span>
                  <span className="font-display text-3xs font-extrabold uppercase tracking-[0.16em] text-ink-300">
                    0{i + 1}
                  </span>
                </div>

                <p className="mt-6 label-micro">{path.eyebrow}</p>
                <h3 className="mt-2 text-xl font-display font-extrabold text-ink-950 tracking-tight">
                  {path.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-600">
                  {path.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {path.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-global-wash px-1.5 py-0.5 label-micro-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="flex items-center gap-1 text-xs font-semibold text-ink-800">
                    {path.cta}
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Featured cards */
