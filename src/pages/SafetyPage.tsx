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
import {
  RULE_SCENARIOS,
  remainingLabel,
  ruleWindow,
  scenarioForTherapy,
  stricterAdvice,
  therapyOptions,
} from '../lib/household';
import { THERAPIES } from '../content/therapies';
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

export function SafetyPage() {
  const [scenario, setScenario] = useState<(typeof RULE_SCENARIOS)[number]['id']>('diagnostisch');
  const active = useMemo(() => RULE_SCENARIOS.find((s) => s.id === scenario)!, [scenario]);

  /** Today in the visitor's own timezone; the countdown is about their calendar. */
  const today = useMemo(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60_000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  }, []);
  const [treatmentDate, setTreatmentDate] = useState(today);
  const [therapySlug, setTherapySlug] = useState(THERAPIES[0].slug);
  const [situations, setSituations] = useState<string[]>([]);

  const therapies = useMemo(() => therapyOptions(), []);
  const chosenTherapy = THERAPIES.find((therapy) => therapy.slug === therapySlug) ?? THERAPIES[0];
  const window = useMemo(
    () => ruleWindow(scenarioForTherapy(chosenTherapy), treatmentDate, today),
    [chosenTherapy, treatmentDate, today]
  );
  const advice = useMemo(
    () => stricterAdvice(window.scenario.id, situations),
    [window.scenario.id, situations]
  );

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
            <h2 className="text-2xl font-display font-extrabold text-ink-950 tracking-tight">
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
                className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight"
              >
                Leefregels per situatie
              </h2>
            </div>
            <span className="chip">
              <Info size={11} /> altijd het advies van uw afdeling volgen
            </span>
          </div>

          <div role="tablist" aria-label="Soort onderzoek" className="flex flex-wrap gap-2">
            {RULE_SCENARIOS.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={scenario === s.id}
                onClick={() => setScenario(s.id)}
                className={cn(
                  'rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200',
                  scenario === s.id
                    ? 'border-ink-900 bg-ink-950 text-global-paper'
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

          <div className="mt-6 grid gap-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8 lg:grid-cols-[1fr_15rem]">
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
              <p className="label-micro">Aandachtspunt</p>
              <p className="mt-2 font-display text-3xl leading-none text-ink-950">
                {active.days.max === 0
                  ? 'enkele uren'
                  : active.days.min === active.days.max
                    ? `${active.days.max} dagen`
                    : `${active.days.min}–${active.days.max} dagen`}
              </p>
              <p className="mt-1.5 text-2xs leading-relaxed text-ink-500">
                Typische periode waarin extra maatregelen gelden. Uw persoonlijke advies kan
                afwijken op basis van activiteit en dosimetrie.
              </p>
            </div>
          </div>
        </section>

        {/* Leefregels als kalender ---------------------------------------- */}
        <section className="mt-16" aria-labelledby="leefregelkalender">
          <div className="mb-5">
            <span className="eyebrow">Uw situatie</span>
            <h2
              id="leefregelkalender"
              className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight"
            >
              Tot wanneer gelden de leefregels?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-500">
              Vul de datum van uw behandeling in. U ziet tot welke dag de extra maatregelen
              gebruikelijk zijn — en wat er strenger wordt als er kinderen of een zwangere
              huisgenoot in huis zijn.
            </p>
          </div>

          <div className="grid gap-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8 lg:grid-cols-[1fr_1.1fr]">
            <div className="space-y-4">
              <div>
                <label htmlFor="therapy-picker" className="field-label">
                  Behandeling
                </label>
                <select
                  id="therapy-picker"
                  className="field"
                  value={therapySlug}
                  onChange={(event) => setTherapySlug(event.target.value)}
                >
                  {therapies.map((therapy) => (
                    <option key={therapy.slug} value={therapy.slug}>
                      {therapy.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="treatment-date" className="field-label">
                  Datum van de toediening
                </label>
                <input
                  id="treatment-date"
                  type="date"
                  className="field"
                  value={treatmentDate}
                  max={today}
                  onChange={(event) => setTreatmentDate(event.target.value || today)}
                />
                <p className="mt-1 text-2xs text-ink-400">
                  In de toekomst plannen? Dat mag; de telling begint dan later.
                </p>
              </div>

              <fieldset>
                <legend className="field-label">In uw huishouden</legend>
                <div className="mt-1 space-y-1.5">
                  {[
                    { id: 'kinderen onder 12 in huis', label: 'Kinderen onder 12 jaar' },
                    { id: 'zwangere huisgenoot', label: 'Een zwangere huisgenoot' },
                    { id: 'borstvoeding', label: 'Borstvoeding' },
                    { id: 'openbaar vervoer naar het werk', label: 'Openbaar vervoer naar werk' },
                  ].map((option) => (
                    <label
                      key={option.id}
                      className="flex items-start gap-2.5 text-sm text-ink-700"
                    >
                      <input
                        type="checkbox"
                        checked={situations.includes(option.id)}
                        onChange={(event) =>
                          setSituations((prev) =>
                            event.target.checked
                              ? [...prev, option.id]
                              : prev.filter((item) => item !== option.id)
                          )
                        }
                        className="mt-0.5 h-4 w-4 rounded border-ink-300 text-jade-600"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
                <p className="mt-1.5 text-2xs text-ink-400">
                  Deze keuzes blijven in dit venster; er wordt niets verstuurd of opgeslagen.
                </p>
              </fieldset>
            </div>

            <div className="rounded-2xl border border-ink-100 bg-global-wash/50 p-5">
              <p className="label-micro">{window.scenario.label}</p>
              <p className="mt-2 font-display text-3xl leading-tight text-ink-950">
                {window.active
                  ? remainingLabel(window)
                  : window.started
                    ? 'De periode is voorbij'
                    : 'Nog niet begonnen'}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {window.scenario.days.max === 0
                  ? 'Na een diagnostisch onderzoek gelden geen leefregels meer; de eerste uren zijn de enige waarin extra drinken en afstand helpen.'
                  : `Gebruikelijk tot en met ${window.untilLabel}. Dat is de bovengrens van wat de afdeling adviseert — niet een dag waarop u plotseling van alles mag.`}
              </p>
              {!window.started && (
                <p className="mt-2 text-xs text-ink-500">
                  Deze datum ligt in de toekomst; de periode start op de dag van de toediening.
                </p>
              )}

              <div className="mt-4 border-t border-ink-150 pt-4">
                <p className="text-xs font-semibold text-ink-900">
                  Wat dat in de praktijk betekent
                </p>
                <ul className="mt-2 space-y-1.5">
                  {window.scenario.rules.map((rule) => (
                    <li key={rule} className="flex gap-2 text-xs leading-relaxed text-ink-600">
                      <span
                        aria-hidden="true"
                        className="mt-1 h-1 w-1 shrink-0 rounded-full bg-jade-500"
                      />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>

              {advice.length > 0 && (
                <div className="mt-4 rounded-xl border border-jade-200 bg-jade-50/70 p-4">
                  <p className="text-xs font-semibold text-jade-900">Strenger in uw situatie</p>
                  <ul className="mt-2 space-y-1.5">
                    {advice.map((item) => (
                      <li key={item} className="text-xs leading-relaxed text-jade-900/80">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="mt-4 text-2xs leading-relaxed text-ink-500">
                Uw afdeling meet bij ontslag en kan een kortere of langere periode geven. Dat
                persoonlijke advies gaat altijd voor.{' '}
                <Link to="/contact" className="underline">
                  Twijfelt u? Vraag het na.
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* Universele regels */}
        <section className="mt-16">
          <h2 className="text-2xl font-display font-extrabold text-ink-950 tracking-tight">
            Vier regels die altijd gelden
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-2xl border border-ink-100 bg-white p-5 transition-shadow hover:shadow-plate"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-jade-50 text-jade-700">
                  <rule.icon size={16} />
                </span>
                <h3 className="mt-4 text-base font-display font-extrabold text-ink-950 tracking-tight">
                  {rule.title}
                </h3>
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
              className="rounded-3xl border border-ink-100 bg-white p-6 shadow-plate"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-global-wash text-ink-600">
                <card.icon size={18} />
              </span>
              <h3 className="mt-4 text-base font-display font-extrabold text-ink-950 tracking-tight">
                {card.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-500">{card.body}</p>
            </div>
          ))}
        </section>

        <div className="mt-12 rounded-3xl border border-jade-200 bg-jade-50/60 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="flex items-center gap-2 text-lg font-display font-extrabold text-jade-900 tracking-tight">
                <ShieldCheck size={18} /> Vraagt u zich iets af over uw eigen situatie?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-jade-900/70">
                Bespreek het met de afdeling nucleaire geneeskunde of uw behandelend arts. Zij
                kennen uw dosis, tracer en medische context.
              </p>
            </div>
            {/* Contact is what this block asks for, so it is the pill; the FAQ is
                the way out for someone who is not ready to write yet. */}
            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="btn-hero">
                Contact <ArrowRight size={14} />
              </Link>
              <Link to="/faq" className="btn-ghost">
                Lees de FAQ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
