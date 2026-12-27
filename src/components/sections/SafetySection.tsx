import { ArrowRight, Compass, HeartPulse, ShieldCheck } from 'lucide-react';
import { SectionHeading } from '../ui/Card';
import { ButtonLink } from '../ui/Button';
import { Reveal } from '../shared/Reveal';
import { DoseScale } from '../visual/DoseScale';

export function SafetySection() {
  return (
    <section className="wrap py-20 sm:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div>
          <SectionHeading
            eyebrow="Stralingsveiligheid"
            title={
              <>
                Straling is geen mysterie.
                <br />
                <span className="text-ink-400">Het is natuurkunde met regels.</span>
              </>
            }
            description="Elke dag krijgt u straling uit de kosmos, de bodem en uw eigen lichaam. Medische straling voegt daar een kleine, gecontroleerde hoeveelheid aan toe — met een duidelijk doel."
          />

          <div className="mt-8 space-y-3">
            {[
              {
                icon: ShieldCheck,
                title: 'ALARA',
                body: 'Dosis zo laag als redelijkerwijs mogelijk, zonder diagnostische kwaliteit te verliezen.',
              },
              {
                icon: Compass,
                title: 'Tijd, afstand, afscherming',
                body: 'De drie universele vuistregels voor iedereen die met straling werkt.',
              },
              {
                icon: HeartPulse,
                title: 'Praktische leefregels',
                body: 'Na een therapie krijgt u een persoonlijk schema dat haalbaar is in het dagelijks leven.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-3.5 rounded-2xl border border-ink-100 bg-white p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-jade-50 text-jade-700">
                  <item.icon size={16} />
                </span>
                <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <p className="text-sm font-semibold text-ink-900">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{item.body}</p>
                </div>
              </div>
            ))}
          </div>

          <ButtonLink
            to="/veiligheid"
            variant="outline"
            className="mt-6"
            iconRight={<ArrowRight size={15} />}
          >
            Alles over stralingsveiligheid
          </ButtonLink>
        </div>

        <Reveal>
          <DoseScale />
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Academy */
