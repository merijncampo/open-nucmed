import { Building2, CalendarDays, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { VACANCIES } from '../content/library';
import { formatDate } from '../lib/hooks';
import { useSeo } from '../lib/seo';

export function VacanciesPage() {
  useSeo({
    title: 'Vacatures in de nucleaire geneeskunde',
    description:
      'Openstaande posities voor nucleair geneeskundigen, medisch nucleair werkers en AIOS bij Nederlandse ziekenhuizen.',
    path: '/vacatures',
  });

  return (
    <>
      <PageHeader
        eyebrow="Werken in de nucleaire geneeskunde"
        title="Vacatures"
        accent="& stages"
        breadcrumbs={[{ label: 'Vacatures' }]}
        description="Een selectie van openstaande posities bij Nederlandse afdelingen. Deze lijst is een voorbeeldweergave en niet uitputtend."
        meta={
          <>
            <span className="chip-jade">{VACANCIES.length} vacatures</span>
            <span className="chip">voorbeelddata</span>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <Alert tone="info" title="Dit zijn voorbeeldvacatures">
          De vacatures op deze pagina zijn illustratief voor de demo-opzet van het platform. Voor
          echte vacatures verwijzen we naar de websites van de ziekenhuizen en naar werk.nl.
        </Alert>

        <div className="mt-8 space-y-3">
          {VACANCIES.map((vacancy) => (
            <article
              key={vacancy.id}
              className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-lift sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-ink-950">
                    {vacancy.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-2xs text-ink-500">
                    <span className="flex items-center gap-1.5">
                      <Building2 size={12} /> {vacancy.hospital}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin size={12} /> {vacancy.city}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} /> {vacancy.hours}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={12} /> {formatDate(vacancy.posted)}
                    </span>
                  </div>
                </div>
                <span className="chip">{vacancy.contract}</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-600">{vacancy.summary}</p>

              <div className="mt-5">
                <h3 className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                  Wat wij vragen
                </h3>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {vacancy.requirements.map((req) => (
                    <li key={req} className="flex gap-2 text-xs text-ink-600">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-jade-600" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
