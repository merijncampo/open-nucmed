import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  GitFork,
  Globe2,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Stat } from '../components/ui/Card';
import { ButtonLink } from '../components/ui/Button';
import { Alert } from '../components/ui/Feedback';
import { TRUST_STATS } from '../content/counts';
import { SITE } from '../content/site';
import { SOURCES, SOURCE_DISCLAIMER } from '../content/sources';
import { REPO_FACTS } from '../content/repo';
import { useSeo } from '../lib/seo';

const PRINCIPLES = [
  {
    icon: BookOpen,
    title: 'Toegankelijke taal',
    body: 'Elke pagina begint met wat u moet weten. Vaktaal leggen we uit of vermijden we. We mikken op B1-niveau voor patiëntinformatie.',
  },
  {
    icon: ShieldCheck,
    title: 'Bronnen en controle',
    body: 'Medische informatie vraagt controle door deskundigen. Specifieke bronnen en beoordelaars zijn nog niet bij elk onderzoek vermeld. Volg uw lokale instructies.',
  },
  {
    icon: Code2,
    title: 'Open source',
    body: 'De volledige codebase is MIT-gelicenseerd. Ziekenhuizen kunnen het platform self-hosten, vertalen en aanpassen.',
  },
  {
    icon: Scale,
    title: 'Vendor-neutraal',
    body: 'Geen sponsoring door camera- of tracerfabrikanten. Technische uitleg is leverancier-onafhankelijk.',
  },
  {
    icon: Globe2,
    title: 'Lokaal aanpasbaar',
    body: 'Alle klinische data staat in getypeerde contentbestanden. Een afdeling kan eigen protocollen en teksten invoegen.',
  },
  {
    icon: HeartHandshake,
    title: 'Privacy by design',
    body: 'Geen accounts, geen tracking, geen patiëntdata. Voortgang en checklists blijven lokaal in uw browser.',
  },
];

export function AboutPage() {
  useSeo({
    title: `Over ${SITE.name}`,
    description:
      'Waarom dit platform bestaat, hoe de medische redactie werkt en welke principes het volgt.',
    path: '/over',
  });

  return (
    <>
      <PageHeader
        eyebrow="Over het platform"
        title="Nucleaire geneeskunde"
        accent="voor iedereen"
        breadcrumbs={[{ label: `Over ${SITE.name}` }]}
        description="Patiënten krijgen vaak een statische PDF. Studenten oefenen in dure, gesloten systemen. Dit platform wil dat anders: open, helder en bruikbaar in elk ziekenhuis."
        meta={
          <>
            <span className="chip-jade">MIT-licentie</span>
            <span className="chip">sinds 2025</span>
            <span className="chip">v{SITE.version}</span>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-8 border-b border-ink-100 pb-12 sm:grid-cols-4">
          {TRUST_STATS.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </div>

        <section className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <span className="eyebrow">Waarom</span>
            <h2 className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight sm:text-3xl">
              Het gat tussen de kliniek en de folder
            </h2>
          </div>
          <div className="prose-clinical space-y-4">
            <p>
              Een nucleair geneeskundig onderzoek is voor veel patiënten abstract: er gaat een
              kleine hoeveelheid radioactiviteit in uw lichaam, u ligt stil onder een camera, en de
              uitslag komt dagen later. De uitleg die mensen krijgen is vaak een PDF met jargon of
              een folder die niet aansluit bij hun vragen.
            </p>
            <p>
              Tegelijkertijd worstelen opleidingen met dezelfde inhoud: studenten MBRT en AIOS
              nucleaire geneeskunde hebben behoefte aan realistische oefening, maar kunnen niet vrij
              met patiëntbeelden werken en hebben geen toegang tot dure, vendor-specifieke viewers.
            </p>
            <p>
              Dit platform brengt beide samen: één open omgeving met heldere patiëntinformatie en
              interactieve, volledig synthetische oefenomgevingen. Zonder accounts, zonder tracking,
              en met een licentie die hergebruik toestaat.
            </p>
          </div>
        </section>

        <section className="mt-16">
          <span className="eyebrow">Principes</span>
          <h2 className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight sm:text-3xl">
            Zes ontwerpkeuzes
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-2xl border border-ink-100 bg-white p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-jade-50 text-jade-700">
                  <p.icon size={16} />
                </span>
                <h3 className="mt-4 text-base font-display font-extrabold text-ink-950 tracking-tight">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="bronnen"
          className="mt-16 scroll-mt-28 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-9"
        >
          <span className="eyebrow">Onderbouwing</span>
          <h2 className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight">
            Algemene bronnen en beperkingen
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-500">
            Hier staan organisaties en publicaties die relevant kunnen zijn voor controle. Deze
            algemene verwijzingen leggen niet vast welke specifieke bron voor een afzonderlijke
            onderzoekspagina is gebruikt. Ook een deskundige beoordeling is niet sitebreed
            vastgelegd.
          </p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {SOURCES.map((source) => (
              <div key={source.id} className="rounded-2xl border border-ink-100 p-5">
                <dt className="label-micro-sm text-ink-400">{source.scope}</dt>
                <dd className="mt-2">
                  <p className="text-sm font-semibold text-ink-900">{source.institution}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{source.kind}</p>
                  <p className="mt-2 flex flex-wrap gap-3">
                    {source.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-cobalt-700 underline decoration-cobalt-300 underline-offset-2"
                      >
                        {link.label}
                        <span className="sr-only"> (opent in een nieuw venster)</span>
                      </a>
                    ))}
                  </p>
                  {source.note && (
                    <p className="mt-2 border-t border-ink-100 pt-2 text-2xs leading-relaxed text-ink-500">
                      {source.note}
                    </p>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <Alert tone="warning" title="Educatief, geen medisch hulpmiddel" className="mt-6">
            {SOURCE_DISCLAIMER}
          </Alert>

          <p className="mt-4 text-xs leading-relaxed text-ink-500">
            Een fout gevonden?{' '}
            <Link to="/contact" className="font-medium text-cobalt-700 underline">
              Meld hem bij de redactie
            </Link>{' '}
            of open een issue op GitHub. Correcties worden gelogd op{' '}
            <Link to="/updates" className="font-medium text-cobalt-700 underline">
              de updatepagina
            </Link>
            .
          </p>
        </section>

        <section
          id="redactie"
          className="mt-16 scroll-mt-28 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-9"
        >
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <span className="eyebrow">Redactie</span>
              <h2 className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight">
                Hoe inhoud tot stand komt
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">
                Medische informatie vraagt om controle door deskundigen en toetsing met patiënten.
                Specifieke bronnen, beoordelaars en beoordelingsdata zijn nog niet voor ieder
                onderzoek op de site vermeld. Vraag bij twijfel uw eigen afdeling om advies.
              </p>
              <ButtonLink
                to="/updates"
                variant="outline"
                className="mt-5"
                iconRight={<ArrowRight size={14} />}
              >
                Bekijk de updates
              </ButtonLink>
            </div>
            <ol className="space-y-4">
              {[
                [
                  'Auteurschap',
                  'Nieuwe medische informatie hoort op betrouwbare en duidelijk genoemde bronnen te steunen.',
                ],
                [
                  'Review',
                  'Een bevoegde deskundige moet feiten, doses en veiligheidsadviezen onafhankelijk beoordelen.',
                ],
                [
                  'Patiënttoets',
                  'Laat begrijpelijkheid en gebruiksgemak toetsen met patiënten en andere niet-medische lezers.',
                ],
                [
                  'Publicatie & onderhoud',
                  'Leg vast wie de inhoud controleerde, op welke datum en wanneer herziening nodig is.',
                ],
              ].map(([title, body], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink-150 bg-global-wash font-mono text-2xs text-ink-500">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mt-16 scroll-mt-28" id="repo">
          <div className="grid gap-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-9 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <span className="eyebrow">Onder de motorkap</span>
              <h2 className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight">
                Wat deze repo bewust niet aanzet
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-500">
                Elke GitHub-functie is op zichzelf verdedigbaar. Wij hebben er elf bekeken en er
                vijf uitgelaten — van merge queue tot immutable releases — en bij elk staat waarom,
                plus het moment waarop dat antwoord verandert. Wie wil controleren of dat klopt, kan
                het in de workflows zelf nalezen.
              </p>
              <ButtonLink
                to="/over/github"
                variant="outline"
                className="mt-5"
                iconRight={<ArrowRight size={14} />}
              >
                De afwegingen
              </ButtonLink>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              {[
                // Same derived facts as `/over/github`; see `src/content/repo.ts`.
                ['Acties op een SHA', `${REPO_FACTS.pinned} van ${REPO_FACTS.actionRefs}`],
                ['pull_request_target', String(REPO_FACTS.inboundTriggers)],
                ['Cache schrijven in een PR', 'uit'],
                ['Immutable releases', 'vóór de eerste release'],
              ].map(([term, value]) => (
                <div key={term} className="rounded-xl border border-ink-100 bg-global-wash/60 p-3">
                  <dt className="label-micro-sm text-ink-400">{term}</dt>
                  <dd className="mt-1 font-semibold text-ink-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mt-16 rounded-3xl border border-ink-900/10 bg-plate p-7 text-plate-text sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <h2 className="display text-3xl text-plate-text sm:text-4xl">
                Bouw mee aan <span className="text-jade-300">open nucleaire geneeskunde.</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-plate-text/70">
                We zoeken technologen, artsen, fysici, vertalers en developers. Of u nu een protocol
                wilt reviewen of een module wilt bouwen: bijdragen is welkom.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <ButtonLink
                to={SITE.contact.github}
                external
                variant="jade"
                iconLeft={<GitFork size={15} />}
                fullWidth
              >
                Bekijk op GitHub
              </ButtonLink>
              <ButtonLink
                to="/contact"
                variant="outline"
                className="border-white/20 bg-white/5 text-plate-text hover:border-white/40 hover:bg-white/10"
                iconLeft={<Users size={15} />}
                fullWidth
              >
                Neem contact op
              </ButtonLink>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export function PrivacyPage() {
  useSeo({
    title: 'Privacy & disclaimer',
    description:
      'Hoe dit platform met gegevens omgaat: geen accounts, geen tracking, lokale opslag in uw browser en een duidelijk medisch voorbehoud.',
    path: '/privacy',
  });

  return (
    <>
      <PageHeader
        eyebrow="Juridisch"
        title="Privacy &"
        accent="disclaimer"
        breadcrumbs={[{ label: 'Privacy & disclaimer' }]}
        description="Kort en concreet: wat we wel en niet met uw gegevens doen, en waar de grens van deze informatie ligt."
      />

      <div className="wrap py-12 sm:py-16">
        <div className="mx-auto max-w-2xl space-y-10">
          <section>
            <h2 className="text-xl font-display font-extrabold text-ink-950 tracking-tight">
              Geen tracking, geen accounts
            </h2>
            <div className="prose-clinical mt-3 space-y-3">
              <p>
                Er is geen analytics, geen advertentienetwerk en geen social plug-in. Er is geen
                login en er worden geen persoonsgegevens naar een server verstuurd.
              </p>
              <p>
                Voortgang in de academie, checklist-status en opgeslagen casussen worden uitsluitend
                opgeslagen in de <strong>localStorage</strong> van uw eigen browser. U kunt die op
                elk moment wissen via de instellingen van uw browser.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-display font-extrabold text-ink-950 tracking-tight">
              Synthetische beelden
            </h2>
            <div className="prose-clinical mt-3 space-y-3">
              <p>
                Alle beelden in de casusbibliotheek zijn procedureel gegenereerd op basis van
                abstracte coördinaten. Er is geen enkele relatie met bestaande patiënten of
                onderzoeken. De beelden zijn bedoeld om patronen te leren herkennen, niet om
                diagnostiek te oefenen op echte data.
              </p>
            </div>
          </section>

          <section id="disclaimer" className="scroll-mt-28">
            <h2 className="text-xl font-display font-extrabold text-ink-950 tracking-tight">
              Medisch voorbehoud
            </h2>
            <div className="prose-clinical mt-3 space-y-3">
              <p>{SITE.disclaimer}</p>
              <p>
                Doses, wachttijden en activiteiten op deze site zijn landelijke indicaties.
                Protocollen verschillen per ziekenhuis, per leverancier en per patiënt. Volg altijd
                de instructies van uw eigen afdeling.
              </p>
              <p>
                Bij acute klachten of een spoedsituatie: bel 112 of neem contact op met uw huisarts.
                Deze website is niet bedoeld voor spoedeisende hulp.
              </p>
            </div>
          </section>

          <section id="licentie" className="scroll-mt-28">
            <h2 className="text-xl font-display font-extrabold text-ink-950 tracking-tight">
              Licentie
            </h2>
            <div className="prose-clinical mt-3">
              <p>
                De codebase is beschikbaar onder de MIT-licentie. Teksten zijn bedoeld voor
                hergebruik met bronvermelding, mits de inhoud niet wordt gewijzigd op een manier die
                medisch onjuist is.
              </p>
            </div>
          </section>

          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-500">
              <Sparkles size={14} className="mt-0.5 shrink-0 text-jade-600" />
              Vragen over privacy of een verzoek tot correctie? Bekijk de{' '}
              <Link to="/contact" className="text-cobalt-700 underline">
                contactmogelijkheden
              </Link>
              . Deel geen persoonlijke gegevens in openbare meldingen.
            </p>
          </div>

          <Link to="/" className="btn-ghost -ml-3">
            Terug naar home
          </Link>
        </div>
      </div>
    </>
  );
}
