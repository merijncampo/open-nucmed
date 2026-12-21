import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  Hourglass,
  Printer,
  Radio,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Syringe,
  Timer,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert, EmptyState } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { Panel } from '../components/ui/Card';
import { RelatedLinks } from '../components/shared/RelatedLinks';
import { ContactCta } from '../components/shared/ContactCta';
import { Scintigram } from '../components/visual/Scintigram';
import { CATEGORY_META, PROCEDURES } from '../content/procedures';
import { useSeo } from '../lib/seo';
import type { TrailCrumb } from '../lib/schema';
import { mSv } from '../lib/format';
import { dayPlan, formatRange, hasDayPlan } from '../lib/day-plan';
import { cn } from '../lib/utils';

/** Upper bound of the comparison bar for diagnostic doses: an abdominal CT (~10 mSv). */
const DOSE_SCALE_MAX = 10;

export function ProcedureDetailPage() {
  const { slug = '' } = useParams();
  const procedure = PROCEDURES.find((p) => p.slug === slug);

  if (!procedure) {
    return (
      <div className="wrap py-24">
        <EmptyState
          icon={<ScanLine size={22} />}
          title="Onderzoek niet gevonden"
          description="Dit onderzoek bestaat niet (meer) of de link is verouderd. Bekijk het volledige overzicht van onderzoeken."
          action={<ButtonLink to="/onderzoeken">Naar alle onderzoeken</ButtonLink>}
        />
      </div>
    );
  }

  return <ProcedureDetail key={procedure.slug} />;
}

function ProcedureDetail() {
  const { slug = '' } = useParams();
  const procedure = PROCEDURES.find((p) => p.slug === slug)!;
  const meta = CATEGORY_META[procedure.category];
  const isTherapeutic = procedure.modality === 'Therapie';

  const related = useMemo(
    () =>
      PROCEDURES.filter(
        (p) => p.category === procedure.category && p.slug !== procedure.slug
      ).slice(0, 3),
    [procedure.category, procedure.slug]
  );

  // One list for the visible breadcrumb and the JSON-LD (see PageHeader). The
  // category crumb is a filter view of /onderzoeken — there is no per-category URL.
  const trail: TrailCrumb[] = [{ name: 'Onderzoeken', path: '/onderzoeken' }];

  useSeo({
    title: `${procedure.title} — wat u kunt verwachten`,
    description: procedure.purpose,
    path: `/onderzoeken/${procedure.slug}`,
    schema: {
      procedure: {
        title: procedure.title,
        purpose: procedure.purpose,
        category: { name: meta.label, path: '/onderzoeken' },
      },
    },
  });

  // "Hoe lang duurt het?" is not the camera time: a PSMA PET/CT with 60–120
  // minutes of uptake and a 20–30 minute scan is a two-and-a-half-hour visit.
  // Both raw strings stay visible; this only answers the question they leave
  // open, and only when both can be parsed (see src/lib/day-plan.ts).
  const plan = hasDayPlan(procedure)
    ? dayPlan(procedure.uptake, procedure.duration, procedure.visit)
    : null;

  return (
    <>
      <PageHeader
        eyebrow={`Onderzoek · ${meta.label}`}
        title={procedure.title}
        breadcrumbs={[...trail, { name: procedure.title }]}
        description={procedure.purpose}
        meta={
          <>
            {!isTherapeutic && (
              <span className="chip">
                <Clock size={11} /> Scanduur: {procedure.duration}
              </span>
            )}
            {plan && !plan.partial && !plan.multiVisit && (
              <span className="chip-cobalt">
                <Hourglass size={11} /> reken op {formatRange(plan.total)} ter plekke
              </span>
            )}
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        {/* Print-only header: a clean one-pager for the fridge or the ward folder */}
        <div className="hidden print:block">
          <p className="text-2xl font-bold text-black">{procedure.title}</p>
          <p className="mt-1 text-sm">
            {procedure.subtitle} · {procedure.modality} · {procedure.tracer}
          </p>
          <p className="mt-1 text-xs">
            Wachttijd {procedure.uptake} · scanduur {procedure.duration} · indicatief{' '}
            {mSv(procedure.dose.mSv)} mSv
          </p>
          <hr className="my-4 border-black/20" />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 [overflow-wrap:anywhere] print:block lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          {/* Main column */}
          <div className="min-w-0">
            <section
              className="rounded-3xl border border-cobalt-200 bg-cobalt-50 p-5 sm:p-6"
              aria-labelledby="afspraak-informatie"
            >
              <h2
                id="afspraak-informatie"
                className="text-lg font-display font-extrabold text-ink-950"
              >
                Uw afspraakbrief gaat voor
              </h2>
              <p className="mt-2 text-base leading-relaxed text-ink-800">
                Deze uitleg is algemeen. Uw eigen afdeling kan andere instructies geven. Volg uw
                afspraakbrief en neem bij vragen contact op met uw afdeling of behandelend arts.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">
                Specifieke bronnen voor dit onderzoek:{' '}
                {procedure.editorial?.sources?.length ? 'vastgelegd' : 'niet vastgelegd'}.{' '}
                Deskundige beoordeling:{' '}
                {procedure.editorial?.review ? 'vastgelegd' : 'niet vastgelegd'}.{' '}
                <a
                  href="#bron-en-beoordeling"
                  className="font-semibold text-jade-700 underline underline-offset-4"
                >
                  Bekijk de toelichting
                </a>
                .
              </p>
              {plan?.note && (
                <p className="mt-3 text-base leading-relaxed text-ink-800">{plan.note}</p>
              )}
              <nav
                aria-label="Op deze onderzoekspagina"
                className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold"
              >
                <a className="text-jade-700 underline underline-offset-4" href="#voorbereiding">
                  Voorbereiding
                </a>
                <a className="text-jade-700 underline underline-offset-4" href="#tijdens">
                  Tijdens het onderzoek
                </a>
                <a className="text-jade-700 underline underline-offset-4" href="#na">
                  Na het onderzoek
                </a>
                <a
                  className="text-jade-700 underline underline-offset-4"
                  href="#technische-gegevens"
                >
                  Technische informatie
                </a>
              </nav>
            </section>

            <section
              className="mt-8 rounded-2xl border border-ink-150 bg-white p-5"
              aria-labelledby="bron-en-beoordeling"
            >
              <h2
                id="bron-en-beoordeling"
                className="scroll-mt-28 text-lg font-display font-extrabold text-ink-950"
              >
                Bron en beoordeling
              </h2>
              {procedure.editorial?.sources?.length ? (
                <ul className="mt-2 list-disc pl-5 text-sm leading-relaxed text-ink-700">
                  {procedure.editorial.sources.map((source) => (
                    <li key={source.url}>
                      <a className="text-jade-700 underline" href={source.url}>
                        {source.title}
                      </a>{' '}
                      · {source.version}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  Specifieke bronnen voor dit onderzoek zijn niet vastgelegd. De{' '}
                  <Link to="/over#bronnen" className="text-jade-700 underline">
                    algemene bronnen
                  </Link>{' '}
                  zijn geen bronvermelding per onderzoek.
                </p>
              )}
              {procedure.editorial?.review ? (
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  Beoordeling vastgelegd: {procedure.editorial.review.name},{' '}
                  {procedure.editorial.review.role}, {procedure.editorial.review.date}.
                </p>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  Een deskundige beoordeling, beoordelaar en datum zijn niet vastgelegd. Dit zegt
                  niet of eerder een beoordeling heeft plaatsgevonden.
                </p>
              )}
            </section>

            <section className="mt-10" aria-labelledby="voorbereiding">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2
                  id="voorbereiding"
                  className="scroll-mt-28 min-w-0 max-w-full text-xl font-display font-extrabold text-ink-950 [overflow-wrap:anywhere]"
                >
                  Voorbereiding
                </h2>
                <button
                  onClick={() => window.print()}
                  className="btn-ghost btn-sm no-print"
                  aria-label="Deze pagina afdrukken"
                >
                  <Printer size={14} /> Afdrukken
                </button>
              </div>
              <div className="mt-4">
                <StepList steps={procedure.preparation} />
              </div>
              <Link
                className="mt-5 inline-flex text-sm font-semibold text-jade-700 underline underline-offset-4 print:hidden"
                to={`/voorbereiding?onderzoek=${encodeURIComponent(procedure.slug)}`}
              >
                Open de checklist voor {procedure.title}
              </Link>
            </section>
            <section className="mt-10" aria-labelledby="tijdens">
              <h2
                id="tijdens"
                className="scroll-mt-28 text-xl font-display font-extrabold text-ink-950"
              >
                Tijdens het onderzoek
              </h2>
              <div className="mt-4">
                <StepList steps={procedure.during} />
              </div>
            </section>
            <section className="mt-10" aria-labelledby="na">
              <h2 id="na" className="scroll-mt-28 text-xl font-display font-extrabold text-ink-950">
                Na het onderzoek
              </h2>
              <div className="mt-4">
                <StepList steps={procedure.after} />
              </div>
            </section>

            {/* Indications */}
            <section className="mt-10" aria-labelledby="indicaties">
              <h2
                id="indicaties"
                className="text-xl font-display font-extrabold text-ink-950 tracking-tight"
              >
                Wanneer wordt dit onderzoek gedaan?
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {procedure.indications.map((ind) => (
                  <li
                    key={ind}
                    className="flex items-start gap-2 rounded-xl border border-ink-100 bg-white p-3"
                  >
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-jade-600"
                      aria-hidden="true"
                    />
                    <span className="text-base leading-relaxed text-ink-700">{ind}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Patient notes */}
            {procedure.patientNotes && (
              <section className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                <Panel title="Goed om te weten" icon={<Sparkles size={14} />} tone="jade">
                  <ul className="space-y-2.5">
                    {procedure.patientNotes.map((note) => (
                      <li key={note} className="flex gap-2 text-xs">
                        <Droplets
                          size={14}
                          className="mt-0.5 shrink-0 text-jade-600"
                          aria-hidden="true"
                        />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </Panel>
              </section>
            )}

            <section className="mt-10" aria-labelledby="technische-gegevens">
              <h2
                id="technische-gegevens"
                className="scroll-mt-28 text-xl font-display font-extrabold text-ink-950"
              >
                Medische en technische informatie
              </h2>
              <p className="mb-4 mt-2 text-base leading-relaxed text-ink-700">
                Deze gegevens zijn bedoeld als algemene achtergrond en kunnen per ziekenhuis en
                persoon verschillen.
              </p>
              {/* Facts strip */}
              <div
                className={cn(
                  'grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-100 bg-ink-100',
                  plan && !plan.partial ? 'sm:grid-cols-5' : 'sm:grid-cols-4'
                )}
              >
                {[
                  { icon: Radio, label: 'Tracer', value: procedure.tracer.split(' ')[0] },
                  { icon: Syringe, label: 'Activiteit', value: procedure.activity },
                  { icon: Timer, label: 'Wachttijd', value: procedure.uptake },
                  { icon: ShieldCheck, label: 'Dosis', value: `${mSv(procedure.dose.mSv)} mSv` },
                  // The sum, not another input: this is the number a patient plans
                  // the day around ("reken op 2 tot 3 uur").
                  ...(plan && !plan.partial
                    ? [{ icon: Hourglass, label: 'Ter plekke', value: formatRange(plan.total) }]
                    : []),
                ].map((fact) => (
                  <div key={fact.label} className="bg-white p-4">
                    <fact.icon size={14} className="text-ink-350" aria-hidden="true" />
                    <p className="mt-2.5 label-micro-sm text-ink-400">{fact.label}</p>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-ink-900">
                      {fact.value}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-600">
                Bekijk de{' '}
                <Link to="/over#bronnen" className="font-semibold text-jade-700 underline">
                  algemene bronnen en hun beperkingen
                </Link>
                . Bekijk ook de bronstatus hierboven.
              </p>
            </section>

            <div className="mt-6">
              <Panel title="Let op" icon={<AlertTriangle size={14} />} tone="ember">
                <p className="text-base leading-relaxed">{procedure.caveat}</p>
              </Panel>
            </div>

            {/* Dose context */}
            <section className="mt-10 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8">
              <div className="flex flex-col items-start gap-4 sm:flex-row">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-600">
                  <Activity size={19} />
                </div>
                <div className="min-w-0 max-w-full">
                  <h2 className="text-base font-display font-extrabold text-ink-950 tracking-tight">
                    Wat betekent {mSv(procedure.dose.mSv)} mSv?
                  </h2>
                  {isTherapeutic ? (
                    <>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">
                        Dit is een{' '}
                        <strong className="font-semibold text-ink-900">therapeutische dosis</strong>
                        : het stralingsdoel is hier het behandelen van weefsel, niet het maken van
                        een afbeelding. Vergelijken met een röntgenfoto zegt daarom niets — de dosis
                        wordt bewust hoog gekozen en vooraf per patiënt berekend
                        {procedure.dose.note ? ` (${procedure.dose.note})` : ''}.
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">
                        Uw afdeling bespreekt de verwachte effectieve dosis en de leefregels vooraf
                        met u.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">
                        Ter vergelijking: de jaarlijkse achtergrondstraling in Nederland is ongeveer
                        2,5 mSv en een CT van het abdomen ongeveer 10 mSv. De{' '}
                        {mSv(procedure.dose.mSv)} mSv hierboven is een indicatieve schatting
                        {procedure.dose.note ? ` (${procedure.dose.note})` : ''} en kan per protocol
                        afwijken.
                      </p>
                      <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-global-mist">
                        <div
                          className="h-full bg-gradient-to-r from-jade-400 to-jade-600"
                          style={{
                            width: `${Math.min(100, (procedure.dose.mSv / DOSE_SCALE_MAX) * 100)}%`,
                          }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between label-micro-sm">
                        <span>0 mSv</span>
                        <span>{DOSE_SCALE_MAX} mSv · CT abdomen</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            <div className="mt-10">
              <ContactCta
                subject={`Correctie: ${procedure.title}`}
                page={procedure.title}
                issuePath={`/onderzoeken/${procedure.slug}`}
              />
            </div>

            {related.length > 0 && (
              <section className="mt-10">
                <h2 className="text-lg font-display font-extrabold text-ink-950 tracking-tight">
                  Vergelijkbare onderzoeken
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link
                      key={r.slug}
                      to={`/onderzoeken/${r.slug}`}
                      className="group rounded-2xl border border-ink-100 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-plate"
                    >
                      <p className="text-sm font-semibold text-ink-900 group-hover:text-jade-800">
                        {r.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-400">
                        {r.purpose}
                      </p>
                      <span className="mt-3 flex items-center gap-1 text-xs font-medium text-ink-600">
                        Bekijken{' '}
                        <ArrowRight
                          size={11}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sticky sidebar (hidden when printing) */}
          <aside className="space-y-4 print:hidden lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-3xl border border-ink-900/10 bg-plate">
              <div className="aspect-[4/3]">
                <Scintigram
                  image={{
                    pattern:
                      procedure.category === 'cardio'
                        ? 'cardiac'
                        : procedure.category === 'long'
                          ? 'thorax'
                          : procedure.category === 'neuro'
                            ? 'brain'
                            : procedure.category === 'nier' || procedure.category === 'maag-darm'
                              ? 'abdomen'
                              : 'wholebody',
                    hotspots: [
                      { x: 0.5, y: 0.4, r: 0.16, intensity: 0.9 },
                      { x: 0.4, y: 0.58, r: 0.09, intensity: 0.7 },
                      { x: 0.6, y: 0.55, r: 0.075, intensity: 0.65 },
                    ],
                  }}
                  tracer={procedure.tracer}
                  label={`Synthetische impressie van een ${procedure.title}`}
                />
              </div>
              <div className="px-4 py-3">
                <p className="label-micro-sm text-white/70">synthetische impressie</p>
                <p className="mt-0.5 text-xs text-white/70">
                  Geen patiëntbeeld — illustratief voor onderwijs en uitleg.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-plate">
              <h2 className="label-micro">Samenvatting</h2>
              <dl className="mt-3 divide-y divide-ink-100 text-xs">
                {[
                  ['Radionuclide', procedure.radionuclide],
                  ['Tracer', procedure.tracer],
                  ['Modaliteit', procedure.modality],
                  ['Duur scan', procedure.duration],
                  ['Wachttijd', procedure.uptake],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-ink-400">{label}</dt>
                    <dd className="text-right font-medium text-ink-800">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <Alert tone="info" title="Twijfelt u over iets?">
              <p className="text-xs">
                Bel altijd de afdeling nucleaire geneeskunde of uw behandelend arts. Bij
                zwangerschap of borstvoeding: meld dit vóór de injectie.
              </p>
            </Alert>

            <RelatedLinks
              title="Handig bij dit onderzoek"
              links={[
                {
                  to: `/voorbereiding?onderzoek=${encodeURIComponent(procedure.slug)}`,
                  label: 'Voorbereiding per onderzoek',
                  description: 'Nuchter, medicatie en kleding',
                },
                {
                  to: '/veiligheid',
                  label: 'Stralingsveiligheid thuis',
                  description: 'Leefregels en afstand',
                },
                { to: '/faq', label: 'Veelgestelde vragen', description: 'Korte antwoorden' },
              ]}
            />

            <ButtonLink
              to="/onderzoeken"
              variant="ghost"
              className="-ml-3"
              iconLeft={<ArrowLeft size={14} />}
            >
              Terug naar overzicht
            </ButtonLink>
          </aside>
        </div>
      </div>
    </>
  );
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-0">
      {steps.map((step, i) => (
        <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
          {i < steps.length - 1 && (
            <span
              className="absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-px bg-ink-150"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink-150 bg-white font-mono text-2xs text-ink-500">
            {String(i + 1).padStart(2, '0')}
          </span>
          <p className="pt-0.5 text-base leading-relaxed text-ink-700">{step}</p>
        </li>
      ))}
    </ol>
  );
}
