import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  GitBranch,
  Gauge,
  Info,
  Lock,
  Minus,
  Scale,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { useSeo } from '../lib/seo';
import {
  ACTIONS_HEAVIEST,
  ACTIONS_RATES,
  ACTIONS_USAGE,
  GITHUB_DECISIONS,
  GITHUB_YES,
  SETTINGS_DOC,
  type Decision,
} from '../content/github';
import { REPO_FACTS } from '../content/repo';
import { cn, nlNumber } from '../lib/utils';
import { formatDate as formatDay } from '../lib/hooks';
import { SITE } from '../content/site';

const REPO = `https://github.com/${REPO_FACTS.slug}`;

/**
 * The repository's *no* column, on the site rather than in a file nobody opens.
 *
 * A feature page that only lists what is switched on is marketing; the interesting
 * information is what was considered and rejected, because that is where a reader
 * can disagree with us. Every entry carries the date on which the answer changes —
 * a decision without a trigger is just a preference.
 */

function DecisionCard({ decision, index }: { decision: Decision; index: number }) {
  return (
    <article className="relative rounded-2xl border border-ink-100 bg-white p-5 shadow-plate sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              'grid h-7 w-7 place-items-center rounded-full border font-mono text-2xs',
              decision.cost === 'geen'
                ? 'border-ink-150 bg-global-wash text-ink-500'
                : 'border-ember-500/30 bg-ember-500/5 text-ember-700'
            )}
          >
            {decision.cost === 'geen' ? <Minus size={13} /> : <Clock3 size={13} />}
          </span>
          <h3 className="text-base font-display font-extrabold text-ink-950 tracking-tight">
            {decision.feature}
          </h3>
        </div>
        <span className="label-micro-sm text-ink-300">{String(index + 1).padStart(2, '0')}</span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-ink-600">{decision.what}</p>

      <div className="mt-4 border-t border-ink-100 pt-3">
        <p className="label-micro-sm text-ink-400">Waarom niet</p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-800">{decision.why}</p>
      </div>

      <div className="mt-3 rounded-xl border border-jade-200/70 bg-jade-50/60 px-3.5 py-3">
        <p className="label-micro-sm text-jade-700">Wanneer wel</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-700">{decision.when}</p>
      </div>

      {decision.instead && (
        <p className="mt-3 text-2xs leading-relaxed text-ink-500">
          <span className="font-medium text-ink-700">In plaats daarvan: </span>
          {decision.instead}
        </p>
      )}
    </article>
  );
}

/**
 * Where the Actions minutes go — measured, with the window attached.
 *
 * The temptation with a usage alert is to print the two numbers it shows and
 * leave it there. That figure is real but it is not a wall: standard runners
 * are free and unlimited on a public repository, and what the alert is really
 * spending is part of the included-compute dollar allowance. Both halves are on
 * the page, because the first half without the second reads as a bill and the
 * second half without the first reads as an excuse.
 *
 * Everything numeric comes from `ACTIONS_USAGE`; the page derives the shares,
 * the dollars and the remaining allowance here rather than carrying them.
 */
function ActionsUsageSection() {
  const usage = ACTIONS_USAGE;
  const heaviestMinutes = ACTIONS_HEAVIEST.reduce((sum, job) => sum + job.minutes, 0);
  const maxMinutes = Math.max(...usage.workflows.map((row) => row.minutes));
  const dollars = usage.alertMinutes * usage.rate;
  const row = (workflow: string) => usage.workflows.find((entry) => entry.workflow === workflow);
  const prGuard = row('pr-guard');
  const docker = row('docker');

  return (
    <section aria-labelledby="minuten" className="scroll-mt-28">
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-ink-300" />
        <span className="kicker text-ink-500">Gemeten</span>
      </div>
      <h2
        id="minuten"
        className="mt-2 font-display text-2xl font-extrabold text-ink-950 tracking-tight sm:text-3xl"
      >
        Waar de Actions-minuten heen gaan
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-500">
        GitHub stuurde een waarschuwing dat {nlNumber(usage.alertMinutes)} van de{' '}
        {nlNumber(usage.alertLimit)} minuten bijna op waren. Dat getal is het startpunt van deze
        sectie, niet het einde: hieronder staat wat er in dezelfde periode werkelijk is gedraaid,
        per workflow, en daarna wat zo’n minuut hier eigenlijk kost.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Meetperiode',
            value: `${formatDay(usage.from)} – ${formatDay(usage.to)}`,
            note: 'vijf opeenvolgende dagen',
          },
          { label: 'Runs', value: nlNumber(usage.runs), note: 'opeenvolgend, uit de API' },
          {
            label: 'Jobs',
            value: nlNumber(usage.jobs),
            note: 'de eenheid die de factuur telt',
          },
          {
            label: 'Gefactureerde minuten',
            value: nlNumber(usage.minutes),
            note: `reëel ${nlNumber(Math.round(usage.elapsed))} min; de rest is afronding`,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-ink-100 bg-white p-4 shadow-plate"
          >
            <p className="label-micro-sm text-ink-400">{stat.label}</p>
            <p className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-ink-950 sm:text-2xl">
              {stat.value}
            </p>
            <p className="mt-1 text-2xs leading-relaxed text-ink-500">{stat.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-plate">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left">
            <caption className="sr-only">
              Gefactureerde Actions-minuten per workflow, {formatDay(usage.from)} tot en met{' '}
              {formatDay(usage.to)}, met het aantal jobs en de reële looptijd
            </caption>
            <thead className="border-b border-ink-100 bg-global-wash/60">
              <tr className="label-micro-sm text-ink-400">
                <th scope="col" className="px-5 py-3">
                  Workflow
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Jobs
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Reëel
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Gefactureerd
                </th>
                <th scope="col" className="px-5 py-3">
                  Aandeel
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {usage.workflows.map((row) => (
                <tr key={row.workflow} className="align-middle">
                  <th scope="row" className="px-5 py-3 font-mono text-xs font-normal text-ink-800">
                    {row.workflow}
                  </th>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink-600">
                    {nlNumber(row.jobs)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink-500">
                    {nlNumber(Math.round(row.elapsed))} min
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink-950">
                    {nlNumber(row.minutes)} min
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-full max-w-24 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className={cn(
                            'h-full rounded-full',
                            // ember-600 and not 500: the bar is 6 px tall, and 500 measures
                            // 2,84:1 on the ink-100 track — under the 3:1 that a UI
                            // component needs. The percentage next to it carries the
                            // meaning; the bar only has to be visible.
                            row.workflow === 'docker' ? 'bg-ember-600' : 'bg-jade-600/60'
                          )}
                          style={{ width: `${Math.round((row.minutes / maxMinutes) * 100)}%` }}
                        />
                      </div>
                      <span className="w-9 shrink-0 text-right font-mono text-2xs tabular-nums text-ink-500">
                        {Math.round((row.minutes / usage.minutes) * 100)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-ink-200 bg-global-wash/40">
              <tr>
                <th scope="row" className="px-5 py-3 label-micro-sm text-ink-500">
                  Totaal
                </th>
                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink-700">
                  {nlNumber(usage.jobs)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink-500">
                  {nlNumber(Math.round(usage.elapsed))} min
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-ink-950">
                  {nlNumber(usage.minutes)} min
                </td>
                <td className="px-5 py-3 font-mono text-2xs tabular-nums text-ink-400">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="border-t border-ink-100 px-5 py-3 text-2xs leading-relaxed text-ink-400">
          Bron: {usage.source}. “Reëel” is de opgetelde looptijd van de jobs, “gefactureerd” is
          dezelfde tijd per job naar boven afgerond op hele minuten — dat verschil is het hele
          verhaal achter <code className="font-mono">pr-guard</code>:{' '}
          {nlNumber(prGuard?.elapsed ?? 0)} reële minuten over {nlNumber(prGuard?.jobs ?? 0)} korte
          jobs worden {nlNumber(prGuard?.minutes ?? 0)} gefactureerde.
        </p>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.15fr_1fr]">
        <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-plate sm:p-6">
          <div className="flex items-center gap-2 text-ink-500">
            <Timer size={15} aria-hidden="true" />
            <p className="label-micro">De vier duurste jobs</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">
            Samen {nlNumber(heaviestMinutes)} van de {nlNumber(usage.minutes)} minuten —{' '}
            {Math.round((heaviestMinutes / usage.minutes) * 100)}% in vier regels. Alle vier draaien
            ze op elke pull request én op elke push naar main — de arm64-leg op een eigen native
            runner, de rest op <code className="font-mono text-2xs">ubuntu-latest</code>.
          </p>
          <ul className="mt-4 space-y-3">
            {ACTIONS_HEAVIEST.map((job) => (
              <li key={job.job} className="border-t border-ink-100 pt-3 first:border-0 first:pt-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-mono text-2xs leading-relaxed text-ink-800">{job.job}</p>
                  <p className="shrink-0 font-mono text-xs tabular-nums text-ink-950">
                    {nlNumber(job.minutes)} min
                  </p>
                </div>
                <p className="mt-1 text-2xs text-ink-400">
                  {nlNumber(job.runs)} × {nlNumber(job.minutesPerRun, 1)} min per run
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-ember-200/70 bg-ember-50/50 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-ember-700">
            <Gauge size={15} aria-hidden="true" />
            <p className="label-micro text-ember-700">Wat de waarschuwing telt</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            Deze repo is publiek. Standaard runners zijn daar gratis en onbeperkt — ook de native
            arm64-runner. Wat de waarschuwing wél opmaakt, is het tegoed aan rekenkracht in dollars:
          </p>
          <dl className="mt-4 space-y-2 border-t border-ember-200/60 pt-3 text-xs">
            {[
              ['Getoond in de melding', `${nlNumber(usage.alertMinutes)} min`],
              ['Tarief dat erachter zit', `$${nlNumber(usage.rate, 3)} per min`],
              ['Komt neer op', `$${nlNumber(dollars, 2)} van $${nlNumber(usage.allowance)}`],
              ['Reset van het tegoed', formatDay(usage.alertReset)],
            ].map(([term, value]) => (
              <div key={term} className="flex justify-between gap-3">
                <dt className="text-ink-600">{term}</dt>
                <dd className="font-mono tabular-nums text-ink-950">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 border-t border-ember-200/60 pt-3 text-2xs leading-relaxed text-ink-600">
            {/* The multiplication sign loses its spaces between a number and a
                currency symbol, which is not what Dutch arithmetic looks like;
                the factors are marked `nowrap` so the line never breaks there. */}
            <span className="whitespace-nowrap">
              {nlNumber(usage.alertMinutes)} × ${nlNumber(usage.rate, 3)}
            </span>{' '}
            ≈ ${nlNumber(dollars, 2)}. Die twee getallen staan naast elkaar omdat ze allebei waar
            zijn: de runners kosten niets, en het tegoed raakt op. Wat er ná het tegoed gebeurt, is
            de vraag die de moeite waard is — en het antwoord staat hieronder.
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-plate">
        <div className="p-5 sm:p-6">
          <div>
            <p className="label-micro text-ink-400">Als het tegoed op is</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-700">
              Publieke repo’s met standaard runners worden niet gefactureerd, ook niet daarna. Wat
              wél geld kost, zijn <em>larger runners</em> — die worden in een publieke repo gewoon
              per minuut gerekend. Deze repo gebruikt ze niet: alle {REPO_FACTS.workflows} workflows
              draaien op de standaard runners, op één matrix-regel na die per platform kiest.
            </p>
            <p className="mt-3 max-w-xl text-2xs leading-relaxed text-ink-500">
              Het getal in de melding is dus een verbruikssignaal, geen rekening. De eerlijke
              conclusie is niet “we moeten minder doen” maar “deze dagen waren druk”:{' '}
              {nlNumber(usage.runs)} runs, waarvan {nlNumber(docker?.jobs ?? 0)} docker-jobs. Een
              rustige maand ziet er anders uit, en daarom staat de meetperiode erbij in plaats van
              een maandomzet.
            </p>
          </div>
        </div>
        <div className="border-t border-ink-100 bg-global-wash/40 px-5 py-4 sm:px-6">
          <p className="label-micro-sm text-ink-400">Tarief per minuut, voor de volledigheid</p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5">
            {ACTIONS_RATES.map((rate) => (
              <li key={rate.runner} className="text-2xs text-ink-600">
                <span className="font-mono tabular-nums text-ink-800">
                  ${nlNumber(rate.perMinute, 3)}
                </span>{' '}
                · {rate.runner}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function GithubDecisionsPage() {
  const total = GITHUB_DECISIONS.reduce((sum, group) => sum + group.decisions.length, 0);

  useSeo({
    title: 'Waarom deze repo zo is ingesteld',
    description:
      'De GitHub-functies die bewust uit staan, met de reden en het moment waarop dat verandert: merge queue, wiki, pull_request_target, cache schrijven, immutable releases.',
    path: '/over/github',
    schema: { kind: 'website' },
  });

  return (
    <>
      <PageHeader
        eyebrow="Onder de motorkap"
        title="Wat we niet"
        accent="aanzetten"
        breadcrumbs={[
          { label: `Over ${SITE.name}`, to: '/over' },
          { label: 'GitHub-instellingen' },
        ]}
        description={`Elke GitHub-functie is op zichzelf verdedigbaar. Deze repo heeft er ${total} bekeken en er ${GITHUB_YES.length} aangezet — de rest is uitgelaten, niet omdat ze te veel werk zijn, maar omdat ze een probleem oplossen dat hier niet bestaat, of omdat ze stil kunnen falen. Bij elk staat het moment waarop het antwoord verandert.`}
        meta={
          <>
            <span className="chip-jade">
              {total} afwegingen · {GITHUB_YES.length} bewust aan
            </span>
            <span className="chip">open source · MIT</span>
            <a
              href={`${REPO}/blob/main/${SETTINGS_DOC}`}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cobalt-700 underline decoration-cobalt-300 underline-offset-2"
            >
              {SETTINGS_DOC} op GitHub
              <ArrowUpRight size={12} aria-hidden="true" />
              <span className="sr-only"> (opent in een nieuw venster)</span>
            </a>
          </>
        }
        aside={
          <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-plate">
            <div className="flex items-center gap-2 text-ink-500">
              <Scale size={15} aria-hidden="true" />
              <p className="label-micro">De regel</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              Een instelling komt er alleen in als hij iets doet dat je kunt uitleggen aan iemand
              die om drie uur 's nachts een build moet fixen.
            </p>
            <p className="mt-3 border-t border-ink-100 pt-3 text-2xs leading-relaxed text-ink-500">
              Wat er wél aan staat, staat eronder. Wat er niet aan staat, met de datum waarop dat
              verandert.
            </p>
          </div>
        }
      />

      <div className="wrap space-y-14 py-12 sm:py-16">
        {/* Aan ---------------------------------------------------------- */}
        <section aria-labelledby="aan">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker text-jade-700">Wel aangezet</p>
              <h2
                id="aan"
                className="mt-1 font-display text-2xl font-extrabold text-ink-950 tracking-tight sm:text-3xl"
              >
                {GITHUB_YES.length} schakelaars die iets opleveren
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-ink-500">
              Geen van deze is sier. Elke regel hieronder is te controleren in de repo of in een
              run.
            </p>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {GITHUB_YES.map((item) => (
              <li
                key={item.feature}
                className="flex gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-plate"
              >
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-jade-600 text-white">
                  <Check size={13} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-950">{item.feature}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-500">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Uit ---------------------------------------------------------- */}
        <section aria-labelledby="uit" className="scroll-mt-28">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-ember-500/60" />
            <span className="kicker text-ember-700">Bewust uit</span>
          </div>
          <h2
            id="uit"
            className="mt-2 font-display text-2xl font-extrabold text-ink-950 tracking-tight sm:text-3xl"
          >
            {total} afwegingen, in {GITHUB_DECISIONS.length} groepen
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-500">
            De volgorde is die van het risico: samenwerken (laag), veiligheid (hoog, en daar
            verschuift niets), releases (twee schakelaars die je vóór de eerste release moet zetten,
            anders werken ze niet meer).
          </p>

          <div className="mt-8 space-y-10">
            {GITHUB_DECISIONS.map((group) => (
              <div key={group.id} id={group.id} className="scroll-mt-28">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-ink-100 pb-3">
                  <span className="rounded-full border border-ink-200 px-2.5 py-0.5 label-micro-sm text-ink-500">
                    {group.label}
                  </span>
                  <h3 className="text-lg font-display font-extrabold text-ink-950 tracking-tight">
                    {group.title}
                  </h3>
                </div>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-600">{group.intro}</p>
                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  {group.decisions.map((decision, i) => (
                    <DecisionCard key={decision.id} decision={decision} index={i} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Minuten ------------------------------------------------------ */}
        <ActionsUsageSection />

        <Alert tone="info" title="Twee soorten “uit”">
          <p>
            <Minus size={12} className="mr-1 inline" aria-hidden="true" />
            betekent: dit probleem bestaat hier niet, dus de functie voegt alleen wachttijd of
            onderhoud toe. <Clock3 size={12} className="mx-1 inline" aria-hidden="true" />
            betekent: dit wordt later wél nodig, en dan is er iets om te doen — bij immutable
            releases letterlijk vóór de eerste release, want daarna werkt de schakelaar niet met
            terugwerkende kracht.
          </p>
        </Alert>

        <section className="rounded-3xl border border-ink-900/10 bg-plate p-7 text-plate-text sm:p-9">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-jade-300">
                <ShieldCheck size={16} aria-hidden="true" />
                <p className="label-micro">Te controleren</p>
              </div>
              <h2 className="mt-2 text-2xl font-display font-extrabold tracking-tight sm:text-3xl">
                Je hoeft dit niet te geloven
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-plate-text/70">
                Elke claim op deze pagina is na te gaan in de repo zelf: de workflows, de pinningen,
                de branch protection en de runs. Wie een fout vindt, kan een issue openen — dat is
                hetzelfde formulier als voor een medische correctie.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`${REPO}/actions`}
                  target="_blank"
                  rel="noopener"
                  className="btn-hero btn-hero-on-plate px-6"
                >
                  <GitBranch size={16} aria-hidden="true" /> De runs
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href={`${REPO}/settings/security_analysis`}
                  target="_blank"
                  rel="noopener"
                  className="btn-hero btn-hero-ghost-on-plate px-6"
                >
                  <Lock size={15} aria-hidden="true" /> Security
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
            <dl className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-xs">
              {[
                // Derived in `src/content/repo.ts` and re-derived from the workflow
                // files by `tests/github.test.ts`: this pair used to be typed by
                // hand, and it was ten references out of date.
                ['Acties op een commit-SHA', `${REPO_FACTS.pinned} van ${REPO_FACTS.actionRefs}`],
                ['Workflows', String(REPO_FACTS.workflows)],
                ['pull_request_target', `${REPO_FACTS.inboundTriggers} workflows`],
                [
                  'Release gepubliceerd',
                  REPO_FACTS.releases === 0 ? 'nog niet' : String(REPO_FACTS.releases),
                ],
              ].map(([term, value]) => (
                <div
                  key={term}
                  className="flex justify-between gap-3 border-b border-white/10 pb-2.5 last:border-0 last:pb-0"
                >
                  <dt className="text-plate-text/70">{term}</dt>
                  <dd className="text-right font-medium text-plate-text">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link to="/status" className="group link-arrow">
            De cijfers van deze build <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link to="/over" className="group link-arrow">
            Over het platform <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="group link-arrow">
            Een fout melden <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <p className="flex items-start gap-2 border-t border-ink-100 pt-6 text-2xs leading-relaxed text-ink-400">
          <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            De instellingen die alleen in de GitHub-interface kunnen worden gezet, staan met de
            exacte veldnamen in <code className="font-mono text-2xs">{SETTINGS_DOC}</code>. Deze
            pagina is de leesbare versie daarvan; die notitie is de versie die je naast het scherm
            legt.
          </span>
        </p>
      </div>
    </>
  );
}
