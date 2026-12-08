import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Baby,
  CalendarDays,
  Droplets,
  Home,
  Info,
  Plane,
  Radiation,
  ShieldCheck,
  Timer,
  Users,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { DoseScale } from '../components/visual/DoseScale';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const RULES = [
  {
    icon: Droplets,
    title: 'Drink en plas',
    body: 'Veel water en frequent plassen verlaagt de dosis in blaas en nieren aanzienlijk. Dit is de belangrijkste maatregel na vrijwel elk onderzoek.',
  },
  {
    icon: Users,
    title: 'Afstand helpt',
    body: 'Stralingsintensiteit neemt kwadratisch af met de afstand. Twee meter afstand geeft vier keer minder dosis dan één meter.',
  },
  {
    icon: Timer,
    title: 'Beperk de tijd',
    body: 'Langdurig knuffelen of op schoot houden geeft meer dosis dan kort contact. Bij therapie krijgt u een concreet schema.',
  },
  {
    icon: Home,
    title: 'Hygiëne na therapie',
    body: 'Na therapeutische doses kunnen urine, zweet en ontlasting radioactief zijn. Apart bestek en dubbel doorspoelen is dan verstandig.',
  },
];

const SCENARIOS = [
  {
    id: 'diagnostisch',
    label: 'Diagnostisch onderzoek',
    detail: 'botscan, PET/CT, SPECT/CT, longscan',
    days: '0–1 dag',
    rules: [
      'Geen aparte slaapkamer nodig, tenzij uw afdeling dit adviseert.',
      'Drink de rest van de dag extra en plas frequent.',
      'Vermijd langdurig huid-op-huidcontact met baby’s in de eerste uren.',
      'U kunt gewoon werken, reizen en koken. Zwangeren hoeven niet te worden gemeden.',
    ],
  },
  {
    id: 'therapie-laag',
    label: 'Therapie, lage dosis',
    detail: '131I bij hyperthyreoïdie',
    days: '3–7 dagen',
    rules: [
      'Houd 1 meter afstand tot zwangeren en kinderen onder 12 jaar.',
      'Slaap de eerste nachten niet naast een partner als dat kan.',
      'Gebruik apart bestek en was na in een heet programma.',
      'Gebruik betrouwbare anticonceptie bij kinderwens uitstel.',
    ],
  },
  {
    id: 'therapie-hoog',
    label: 'Therapie, hoge dosis',
    detail: '131I-ablatie, 177Lu-PSMA, PRRT',
    days: '7–14 dagen',
    rules: [
      'Uw afdeling meet de straling bij ontslag en geeft een persoonlijk advies.',
      'Nauw contact met zwangeren en kinderen onder 12 jaar beperken tot 1–2 meter.',
      'Reizen met het openbaar vervoer kan, maar vermijd langdurig naast een kind zitten.',
      'Houd de eerste 48 uur afstand van huisdieren die op schoot liggen.',
    ],
  },
] as const;

export function SafetyPage() {
  const [scenario, setScenario] = useState<(typeof SCENARIOS)[number]['id']>('diagnostisch');
  const active = useMemo(() => SCENARIOS.find((s) => s.id === scenario)!, [scenario]);

  useSeo({
    title: 'Stralingsveiligheid na een onderzoek',
    description:
      'Hoeveel straling is normaal, wat betekenen ALARA, tijd-afstand-afscherming en welke leefregels gelden na een diagnostisch onderzoek of therapie?',
    path: '/veiligheid',
  });

  return (
    <>
      <PageHeader
        eyebrow="Patiëntinformatie"
        title="Straling is"
        accent="natuurkunde"
        breadcrumbs={[{ label: 'Stralingsveiligheid' }]}
        description="Röntgen, mammografie, PET en radionuclidetherapie gebruiken allemaal ioniserende straling. Met een paar eenvoudige regels blijft de belasting voor uzelf en uw omgeving klein."
        meta={
          <>
            <span className="chip-jade">ALARA</span>
            <span className="chip">tijd · afstand · afscherming</span>
            <span className="chip">praktische leefregels</span>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-950">
              Wat is ioniserende straling?
            </h2>
            <p className="prose-clinical mt-3">
              Een radioactieve stof zendt deeltjes of golven uit met genoeg energie om elektronen
              uit atomen te stoten. In de medische diagnostiek gebruiken we vooral gammastraling
              (bij SPECT) en annihilatiestraling bij PET. Die straling verlaat het lichaam en maakt
              zo een beeld mogelijk.
            </p>
            <p className="prose-clinical mt-3">
              Bij therapie gebruiken we juist deeltjes die in weefsel worden geabsorbeerd, zoals
              bèta- en alfastraling. Die dracht is beperkt tot enkele millimeters tot centimeters.
              Dat maakt gerichte behandeling mogelijk, maar vraagt wel om tijdelijke leefregels.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Radiation,
                  label: 'Gamma',
                  detail:
                    'doordringend, doet niet mee aan bestraling van buitenaf in kleine hoeveelheden',
                  tone: 'jade',
                },
                {
                  icon: Radiation,
                  label: 'Bèta',
                  detail: 'dracht van millimeters tot enkele cm; gebruikt bij therapie',
                  tone: 'ember',
                },
                {
                  icon: Radiation,
                  label: 'Alfa',
                  detail: 'dracht van micrometers, extreem lokaal effect',
                  tone: 'cobalt',
                },
                {
                  icon: CalendarDays,
                  label: 'Halveringstijd',
                  detail: 'de straling neemt vanzelf af: na één periode de helft',
                  tone: 'ink',
                },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-ink-100 bg-white p-4">
                  <div className="flex items-center gap-2">
                    <item.icon size={14} className="text-ink-400" />
                    <p className="text-sm font-semibold text-ink-900">{item.label}</p>
                  </div>
                  <p className="mt-1.5 text-2xs leading-relaxed text-ink-500">{item.detail}</p>
                </div>
              ))}
            </div>

            <Alert tone="info" title="U bent geen gevaar voor anderen" className="mt-8">
              Na een diagnostisch onderzoek is de straling zo laag dat u gewoon met mensen, kinderen
              en dieren kunt omgaan. De leefregels hieronder zijn vooral relevant na therapeutische
              doses.
            </Alert>
          </div>

          <DoseScale />
        </div>

        {/* Leefregels per scenario */}
        <section className="mt-16" aria-labelledby="leefregels">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Interactief</span>
              <h2
                id="leefregels"
                className="mt-2 text-2xl font-semibold tracking-tight text-ink-950"
              >
                Leefregels per situatie
              </h2>
            </div>
            <span className="chip">
              <Info size={11} /> altijd het advies van uw afdeling volgen
            </span>
          </div>

          <div role="tablist" aria-label="Soort onderzoek" className="flex flex-wrap gap-2">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={scenario === s.id}
                onClick={() => setScenario(s.id)}
                className={cn(
                  'rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200',
                  scenario === s.id
                    ? 'border-ink-900 bg-ink-900 text-white'
                    : 'border-ink-150 bg-white text-ink-600 hover:border-ink-300'
                )}
              >
                <span className="block text-xs font-semibold">{s.label}</span>
                <span
                  className={cn(
                    'mt-0.5 block text-xs',
                    scenario === s.id ? 'text-white/70' : 'text-ink-400'
                  )}
                >
                  {s.detail}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-soft sm:p-8 lg:grid-cols-[1fr_15rem]">
            <ul className="space-y-3.5">
              {active.rules.map((rule, i) => (
                <li key={rule} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-jade-50 font-mono text-2xs text-jade-700">
                    {i + 1}
                  </span>
                  <p className="text-base leading-relaxed text-ink-700">{rule}</p>
                </li>
              ))}
            </ul>

            <div className="rounded-2xl border border-ink-100 bg-global-wash/60 p-5">
              <p className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                Aandachtspunt
              </p>
              <p className="mt-2 font-display text-3xl leading-none text-ink-950">{active.days}</p>
              <p className="mt-1.5 text-2xs leading-relaxed text-ink-500">
                Typische periode waarin extra maatregelen gelden. Uw persoonlijke advies kan
                afwijken op basis van activiteit en dosimetrie.
              </p>
            </div>
          </div>
        </section>

        {/* Universele regels */}
        <section className="mt-16">
          <h2 className="text-2xl font-semibold tracking-tight text-ink-950">
            Vier regels die altijd gelden
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-2xl border border-ink-100 bg-white p-5 transition-shadow hover:shadow-soft"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-jade-50 text-jade-700">
                  <rule.icon size={16} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink-950">{rule.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{rule.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Special groups */}
        <section className="mt-16 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Baby,
              title: 'Kinderen',
              body: 'Kinderen krijgen een gewichts- en leeftijdsgebonden dosis. Beeldvorming wordt zo kort en gericht mogelijk gedaan, met afleiding en soms lichte sedatie.',
            },
            {
              icon: Users,
              title: 'Zwangerschap',
              body: 'Meld zwangerschap altijd vooraf. Soms wordt de scan uitgesteld, aangepast of vervangen door een modaliteit zonder straling.',
            },
            {
              icon: Plane,
              title: 'Reizen',
              body: 'Reizigers met een therapeutische dosis kunnen in zeldzame gevallen een detectiealarm triggeren. Vraag een schriftelijke verklaring mee.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-global-wash text-ink-600">
                <card.icon size={18} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-ink-950">{card.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-500">{card.body}</p>
            </div>
          ))}
        </section>

        <div className="mt-12 rounded-3xl border border-jade-200 bg-jade-50/60 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-jade-900">
                <ShieldCheck size={18} /> Vraagt u zich iets af over uw eigen situatie?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-jade-900/70">
                Bespreek het met de afdeling nucleaire geneeskunde of uw behandelend arts. Zij
                kennen uw dosis, tracer en medische context.
              </p>
            </div>
            <div className="flex gap-2">
              <Link to="/faq" className="btn-outline">
                Lees de FAQ
              </Link>
              <Link to="/contact" className="btn-primary">
                Contact <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
