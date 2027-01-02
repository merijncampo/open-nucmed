import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Code2,
  Coffee,
  GitBranch,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/shared/PageHeader';
import { ACTIONS_USAGE, GITHUB_DECISIONS, GITHUB_YES, SETTINGS_DOC } from '../content/github';
import { REPO_FACTS } from '../content/repo';
import { formatDate } from '../lib/hooks';
import { useSeo } from '../lib/seo';
import { nlNumber } from '../lib/utils';

const REPO = `https://github.com/${REPO_FACTS.slug}`;
const linkClass = 'font-medium text-cobalt-700 underline decoration-cobalt-300 underline-offset-2';

export function GithubDecisionsPage() {
  useSeo({
    title: 'GitHub & projectkeuzes',
    description:
      'Bekijk de repository, kwaliteitscontroles, projectkeuzes en vastgelegde Actions-cijfers.',
    path: '/over/github',
  });

  return (
    <>
      <PageHeader
        eyebrow="Open ontwikkeling"
        title="GitHub &"
        accent="projectkeuzes"
        description="Zo werken we aan OpenNucMed: bekijk de code, help mee of lees welke keuzes achter de automatisering zitten."
        breadcrumbs={[{ label: 'Over', to: '/over' }, { label: 'GitHub' }]}
        meta={<span className="chip-jade">Open source · MIT voor code</span>}
        aside={
          <div className="overflow-hidden rounded-3xl border border-plate-line bg-plate p-6 text-plate-text shadow-plate sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-plate-line bg-plate-raised">
                <GitBranch size={19} aria-hidden="true" />
              </span>
              <div>
                <p className="label-micro text-plate-muted">Open-sourceproject</p>
                <p className="font-mono text-sm font-semibold">merijncampo / open-nucmed</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-plate-text">
              Van patiëntinformatie tot leeromgeving: bekijk hoe het project is opgebouwd en waar je
              kunt helpen.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-plate-line bg-plate-raised px-4 py-2 text-sm font-bold text-plate-text underline-offset-2 hover:underline"
                href={REPO}
              >
                Bekijk de repository <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-plate-line px-4 py-2 text-sm font-semibold text-plate-text underline underline-offset-4"
                href="#routes"
              >
                Vind jouw bijdrage <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
            <p className="mt-5 border-t border-plate-line pt-4 text-xs leading-relaxed text-plate-text">
              Geen live instellingen of factuurgegevens: controleer de actuele status op GitHub.
            </p>
          </div>
        }
      />
      <div className="wrap space-y-14 py-12 sm:py-16">
        <nav
          aria-label="Op deze pagina"
          className="rounded-2xl border border-ink-100 bg-white p-5 shadow-plate"
        >
          <p className="label-micro text-ink-500">Op deze pagina</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {[
              {
                label: 'Meedoen',
                links: [
                  ['routes', 'Begin hier'],
                  ['meedoen', 'Bijdrage of melding'],
                  ['steun', 'Steun'],
                ],
              },
              {
                label: 'Hoe het project werkt',
                links: [
                  ['aan', 'In de repository'],
                  ['automatisering', 'Bots & controles'],
                ],
              },
              {
                label: 'Verdieping',
                links: [
                  ['uit', 'Afwegingen'],
                  ['minuten', 'Actions-meting'],
                  ['controleren', 'Zelf controleren'],
                ],
              },
            ].map((group) => (
              <div key={group.label}>
                <p className="text-sm font-semibold text-ink-900">{group.label}</p>
                <ul className="mt-2 space-y-2 text-sm">
                  {group.links.map(([id, label]) => (
                    <li key={id}>
                      <a className={linkClass} href={`#${id}`}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <section id="routes" aria-labelledby="routes-title" className="scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker text-jade-700">Voor iedereen een ingang</p>
              <h2
                id="routes-title"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl"
              >
                Waar wil je beginnen?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
                Je hoeft geen programmeur te zijn om te helpen. Kies een route die past bij jouw
                ervaring; elke bijdrage begint met een goede vraag.
              </p>
            </div>
          </div>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: BookOpen,
                label: 'Inhoud & onderwijs',
                title: 'Maak kennis beter',
                description:
                  'Denk mee over uitleg, onderwijs en bronnen. Medische wijzigingen vragen een controleerbare bron en deskundige beoordeling.',
                href: `${REPO}/issues/new?template=medische-fout.yml`,
                action: 'Meld een inhoudelijk punt',
              },
              {
                icon: Code2,
                label: 'Code & ontwerp',
                title: 'Bouw met ons mee',
                description:
                  'Help met toegankelijkheid, vertalingen, ontwerp of code. De bijdragegids legt uit hoe je lokaal kunt starten.',
                href: `${REPO}/blob/main/CONTRIBUTING.md`,
                action: 'Lees de bijdragegids',
              },
              {
                icon: HeartHandshake,
                label: 'Samenwerking',
                title: 'Deel jouw ervaring',
                description:
                  'Werk je in de zorg, studeer je of gebruik je deze informatie? Deel een idee of bespreek hoe je kunt meedenken.',
                href: `${REPO}/issues/new?template=samenwerking.yml`,
                action: 'Bekijk het samenwerkingsformulier',
              },
            ].map(({ icon: Icon, label, title, description, href, action }) => (
              <li
                key={label}
                className="flex flex-col rounded-3xl border border-ink-100 bg-white p-6 shadow-plate"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-jade-50 text-jade-700">
                  <Icon size={21} aria-hidden="true" />
                </div>
                <p className="label-micro mt-5 text-jade-700">{label}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink-950">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">{description}</p>
                <a
                  className={`${linkClass} mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm`}
                  href={href}
                >
                  {action} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-ink-600">
            GitHub-issues zijn openbaar. Deel geen patiëntgegevens of andere gevoelige informatie;
            kijk voor beveiligingsproblemen eerst in het{' '}
            <a className={linkClass} href={`${REPO}/blob/main/SECURITY.md`}>
              beveiligingsbeleid
            </a>
            .
          </p>
        </section>

        <section
          id="meedoen"
          aria-labelledby="meedoen-title"
          className="scroll-mt-28 rounded-3xl border border-jade-200 bg-jade-50/60 p-6 sm:p-8"
        >
          <p className="kicker text-jade-700">Samen beter</p>
          <h2
            id="meedoen-title"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950"
          >
            Een bijdrage of melding doen
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-700">
            Medische inhoud vraagt menselijke beoordeling en een bron. Plaats nooit patiëntgegevens
            of persoonlijke gegevens in een openbare melding. Plaats beveiligingsproblemen niet
            openbaar; controleer de beschikbare route in het beveiligingsbeleid.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <li>
              <a className={linkClass} href={`${REPO}/issues/new/choose`}>
                Een issue openen
              </a>
            </li>
            <li>
              <a className={linkClass} href={`${REPO}/blob/main/CONTRIBUTING.md`}>
                Bijdragen
              </a>
            </li>
            <li>
              <a className={linkClass} href={`${REPO}/blob/main/SECURITY.md`}>
                Beveiligingsbeleid en meldroute
              </a>
            </li>
            <li>
              <a className={linkClass} href={`${REPO}/blob/main/docs/onderzoeken-redactie.md`}>
                Medische review: werkvoorraad
              </a>
            </li>
          </ul>
        </section>

        <section
          id="steun"
          aria-labelledby="steun-titel"
          className="scroll-mt-28 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8"
        >
          <div className="flex flex-wrap items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-jade-50 text-jade-700">
              <Coffee size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="kicker text-jade-700">Een klein gebaar, samen vooruit</p>
              <h2
                id="steun-titel"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950"
              >
                Help open kennis verder
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
                Een fout melden, meedenken of meewerken helpt dit open-sourceproject vooruit. Elke
                bijdrage begint bij mensen; medische informatie vraagt deskundige beoordeling.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold">
                <a className={linkClass} href={`${REPO}/issues/new/choose`}>
                  Meld een idee of fout{' '}
                  <ArrowUpRight size={14} className="inline" aria-hidden="true" />
                </a>
                <Link className={linkClass} to="/samenwerken#steunen">
                  Ontdek hoe u kunt steunen{' '}
                  <ArrowRight size={14} className="inline" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="aan" className="scroll-mt-28">
          <p className="kicker text-jade-700">Wat er in de code staat</p>
          <h2
            id="aan"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl"
          >
            De basis van het project
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
            Deze bestanden beschrijven de inrichting. Of een controle op dit moment geslaagd is of
            een instelling actief is, zie je op GitHub zelf.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {GITHUB_YES.map((item) => (
              <li
                key={item.feature}
                className="rounded-2xl border border-ink-100 bg-white p-5 shadow-plate"
              >
                <h3 className="font-display text-base font-bold text-ink-950">{item.feature}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.detail}</p>
                <a
                  className={`${linkClass} mt-3 inline-block text-xs`}
                  href={`${REPO}/blob/main/${item.file}`}
                >
                  Bekijk het bestand{' '}
                  <ArrowUpRight size={12} className="inline" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="automatisering"
          aria-labelledby="automatisering-titel"
          className="scroll-mt-28"
        >
          <div className="flex items-center gap-2 text-jade-700">
            <Bot size={18} aria-hidden="true" />
            <p className="kicker">Slim onderhoud</p>
          </div>
          <h2
            id="automatisering-titel"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl"
          >
            Bots die werk uit handen nemen
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
            Deze controles zijn in de repository geconfigureerd. Bekijk op GitHub of ze draaien en
            wat de laatste uitkomst is; medische inhoud en wijzigingen blijven mensenwerk.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              {
                name: 'Dependabot',
                detail: 'Stelt updates voor afhankelijkheden voor.',
                file: '.github/dependabot.yml',
              },
              {
                name: 'PR-labeler',
                detail: 'Deelt pull requests in op basis van gewijzigde bestanden.',
                file: '.github/workflows/pr-guard.yml',
              },
              {
                name: 'Linkcontrole',
                detail: 'Controleert externe verwijzingen op bereikbaarheid.',
                file: '.github/workflows/links.yml',
              },
              {
                name: 'Workflowcontrole',
                detail: 'Controleert automatiseringen op beveiligingsrisico’s.',
                file: '.github/workflows/zizmor.yml',
              },
              {
                name: 'CodeQL (handmatig)',
                detail:
                  'Deze handmatige workflow bewaart een tijdelijk SARIF-rapport en publiceert niet naar Code Scanning. Andere GitHub-instellingen zijn hier niet zichtbaar.',
                file: '.github/workflows/codeql-manual.yml',
              },
            ].map((bot) => (
              <li
                key={bot.name}
                className="rounded-2xl border border-ink-100 bg-white p-5 shadow-plate"
              >
                <h3 className="font-display text-base font-bold text-ink-950">{bot.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{bot.detail}</p>
                <a
                  className={`${linkClass} mt-3 inline-block text-xs`}
                  href={`${REPO}/blob/main/${bot.file}`}
                >
                  Bekijk configuratie{' '}
                  <ArrowUpRight size={12} className="inline" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-2xl border border-ink-100 bg-global-wash p-5">
            <h3 className="font-display text-base font-bold text-ink-950">
              Een CodeQL-resultaat bekijken
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
              Open een handmatige run in Actions. De samenvatting en de stap ‘Summarize findings in
              the run’ tonen vanaf de volgende run het aantal per regel. Het gedetailleerde
              SARIF-artefact blijft zeven dagen beschikbaar. Een geslaagde run betekent niet dat er
              geen bevindingen zijn; beoordeel ze afzonderlijk.
            </p>
            <a
              className={`${linkClass} mt-3 inline-block text-sm`}
              href={`${REPO}/actions/workflows/codeql-manual.yml`}
            >
              Bekijk handmatige CodeQL-runs{' '}
              <ArrowUpRight size={14} className="inline" aria-hidden="true" />
            </a>
          </div>
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-ink-600">
            Standaard GitHub-hosted runners voor openbare repositories zijn onder voorwaarden
            gratis; controleer het actuele verbruik en eventuele kosten van andere diensten in
            GitHub Billing.
          </p>
        </section>

        <section aria-labelledby="uit" className="scroll-mt-28">
          <p className="kicker text-ink-500">Keuzes en aandachtspunten</p>
          <h2
            id="uit"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl"
          >
            Waarom deze aanpak?
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
            Dit zijn afwegingen, geen live overzicht van aan- of uitgeschakelde functies. Open een
            onderwerp voor de toelichting.
          </p>
          <div className="mt-6 space-y-3">
            {GITHUB_DECISIONS.map((group) => (
              <details
                id={group.id}
                key={group.id}
                className="scroll-mt-28 rounded-2xl border border-ink-100 bg-white p-5 shadow-plate"
              >
                <summary className="cursor-pointer font-display text-lg font-bold text-ink-950">
                  {group.label}{' '}
                  <span className="ml-1 text-sm font-normal text-ink-600">
                    · {group.decisions.length} onderwerpen
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-600">{group.intro}</p>
                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  {group.decisions.map((decision) => (
                    <article
                      key={decision.id}
                      className="rounded-xl border border-ink-100 bg-global-wash p-4"
                    >
                      <h3 className="font-display font-bold text-ink-950">{decision.feature}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">{decision.what}</p>
                      <p className="mt-3 text-sm leading-relaxed text-ink-800">
                        <strong>Afweging:</strong> {decision.why}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-ink-700">
                        <strong>Opnieuw bekijken:</strong> {decision.when}
                      </p>
                      {decision.instead && (
                        <p className="mt-2 text-sm leading-relaxed text-ink-600">
                          <strong>Alternatief:</strong> {decision.instead}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="minuten" className="scroll-mt-28">
          <p className="kicker text-ink-500">Vastgelegde cijfers · niet live</p>
          <h2
            id="minuten"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl"
          >
            Waar gingen de Actions-minuten heen?
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-600">
            Een vastgelegde opgave voor {formatDate(ACTIONS_USAGE.from)} tot en met{' '}
            {formatDate(ACTIONS_USAGE.to)} op basis van {ACTIONS_USAGE.source}. De oorspronkelijke
            gegevens zijn hier niet onafhankelijk gecontroleerd. Dit is geen actuele maandmeter of
            factuur: per job is de looptijd naar boven afgerond.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ['Runs', ACTIONS_USAGE.runs],
              ['Jobs', ACTIONS_USAGE.jobs],
              ['Afgeronde jobminuten', ACTIONS_USAGE.minutes],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-ink-100 bg-white p-4 shadow-plate"
              >
                <p className="text-sm text-ink-600">{label}</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-ink-950">
                  {nlNumber(Number(value))}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-700">
            Standaard GitHub-hosted runners voor publieke repositories zijn onder de voorwaarden van
            GitHub gratis. Grotere runners, opslag en andere diensten kunnen kosten. De oorzaak van
            een accountwaarschuwing is met deze meting niet vastgesteld.{' '}
            <a
              className={linkClass}
              href="https://docs.github.com/en/billing/concepts/product-billing/github-actions"
            >
              Lees de GitHub-billingdocumentatie
            </a>
            .
          </p>
          <details className="mt-5 rounded-2xl border border-ink-100 bg-white p-5 shadow-plate">
            <summary className="cursor-pointer font-display font-bold text-ink-950">
              Bekijk de vastgelegde verdeling per workflow
            </summary>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <caption className="sr-only">
                  Vastgelegde Actions-cijfers: jobs en afgeronde jobminuten per workflow
                </caption>
                <thead>
                  <tr className="border-b border-ink-200">
                    <th scope="col" className="py-2">
                      Workflow
                    </th>
                    <th scope="col" className="p-2 text-right">
                      Jobs
                    </th>
                    <th scope="col" className="p-2 text-right">
                      Werkelijke minuten
                    </th>
                    <th scope="col" className="p-2 text-right">
                      Afgerond
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIONS_USAGE.workflows.map((row) => (
                    <tr key={row.workflow} className="border-b border-ink-100">
                      <th scope="row" className="py-2 font-medium">
                        {row.workflow}
                      </th>
                      <td className="p-2 text-right">{nlNumber(row.jobs)}</td>
                      <td className="p-2 text-right">{nlNumber(Math.round(row.elapsed))}</td>
                      <td className="p-2 text-right">{nlNumber(row.minutes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section
          id="controleren"
          aria-labelledby="controleren-title"
          className="scroll-mt-28 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8"
        >
          <div className="flex items-center gap-2 text-jade-700">
            <ShieldCheck size={18} aria-hidden="true" />
            <p className="kicker">Bronnen en actuele status</p>
          </div>
          <h2
            id="controleren-title"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950"
          >
            Zelf controleren
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
            In deze versie staan {REPO_FACTS.workflows} workflowbestanden en zijn{' '}
            {REPO_FACTS.pinned} van de {REPO_FACTS.actionRefs} externe actieverwijzingen vastgezet
            op een commit. Dit beperkt risico op verplaatste tags, maar vervangt geen beoordeling
            van de code. Instellingen en facturatie kunnen veranderen en zijn soms alleen voor
            beheerders zichtbaar.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <a className={linkClass} href={REPO}>
              <GitBranch size={14} className="inline" aria-hidden="true" /> Repository
            </a>
            <a className={linkClass} href={`${REPO}/actions`}>
              Actuele Actions-runs
            </a>
            <a className={linkClass} href={`${REPO}/blob/main/${SETTINGS_DOC}`}>
              Instellingen en aandachtspunten
            </a>
            <Link className={linkClass} to="/status">
              Projectstatus <ArrowRight size={14} className="inline" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
