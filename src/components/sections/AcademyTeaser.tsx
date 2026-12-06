import {
  ArrowRight,
  Atom,
  FlaskConical,
  Microscope,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeading } from '../ui/Card';
import { ButtonLink } from '../ui/Button';
import { Reveal } from '../shared/Reveal';
import { ACADEMY_MODULES } from '../../content/academy';

export function AcademyTeaser() {
  return (
    <section className="border-y border-ink-100 bg-global-wash/50 py-20 sm:py-24">
      <div className="wrap">
        <SectionHeading
          eyebrow="Academie"
          title="Oefenen zonder patiëntgegevens"
          description="Synthetische casussen, een interactief isotopenlab en toetsvragen met uitleg. Gratis, en bruikbaar in elk curriculum."
          action={
            <ButtonLink to="/academie" variant="primary" iconRight={<ArrowRight size={15} />}>
              Open academie
            </ButtonLink>
          }
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACADEMY_MODULES.slice(0, 3).map((mod, i) => (
            <Reveal key={mod.id} delay={i * 70}>
              <Link
                to="/academie"
                className="group flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-all duration-300 ease-swift hover:-translate-y-1 hover:border-jade-200 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-150 bg-global-wash text-ink-600 transition-colors group-hover:border-jade-200 group-hover:bg-jade-50 group-hover:text-jade-700">
                    {i === 0 ? <Atom size={16} /> : i === 1 ? <FlaskConical size={16} /> : <Microscope size={16} />}
                  </span>
                  <span className="chip">{mod.level}</span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-ink-950">{mod.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-ink-500">
                  {mod.description}
                </p>
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                    <span>
                      {mod.lessons} lessen · {mod.minutes} min
                    </span>
                    <span>{mod.progress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-global-mist">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-jade-400 to-jade-600 transition-[width] duration-700"
                      style={{ width: `${mod.progress}%` }}
                    />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Updates */
