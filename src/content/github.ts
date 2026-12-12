/**
 * Why the repository is configured the way it is — the *no* column.
 *
 * A GitHub repo accumulates features: merge queues, rulesets, lockfiles, release
 * signing. Every one of them is defensible in isolation and every one of them is
 * a thing somebody has to understand at 3 a.m. This module is the visible half of
 * `docs/repo-settings.md`: the decisions that were considered and *not* taken, with
 * the date on which the answer changes.
 *
 * The rule for this file: no feature lands here without a concrete condition under
 * which it becomes the right choice. "Not needed" is not a reason; "one developer,
 * so the queue solves a problem that is not here" is.
 */

export interface Decision {
  id: string;
  /** The GitHub feature. */
  feature: string;
  /** One line: what it would do for this repo. */
  what: string;
  /** Why it is off. Concrete, not "overkill". */
  why: string;
  /** The condition under which the decision flips. */
  when: string;
  /** Does it cost something to wait? `now` = no, `later` = yes. */
  cost: 'geen' | 'later';
  /** What is done instead, if anything. */
  instead?: string;
}

export interface DecisionGroup {
  id: string;
  /** Short label for the anchor and the chip. */
  label: string;
  title: string;
  intro: string;
  decisions: Decision[];
}

export const GITHUB_DECISIONS: DecisionGroup[] = [
  {
    id: 'samenwerken',
    label: 'Samenwerken',
    title: 'Dingen die pas werken met meer dan één persoon',
    intro:
      'Deze repo heeft één beheerder en kleine pull requests die op elkaar volgen. Een aantal GitHub-functies lost precies het probleem op dat je met een team hebt, en voegt bij één persoon alleen wachttijd toe.',
    decisions: [
      {
        id: 'merge-queue',
        feature: 'Merge queue',
        what: 'GitHub test elke PR opnieuw tegen de laatste main voordat hij merget, en merget de rij in één keer.',
        why: 'De queue bestaat voor één situatie: twee pull requests die elk groen zijn en samen breken. Met één ontwikkelaar die zijn PR\'s na elkaar merget, is die situatie er niet — en elke merge krijgt er een wachttijd bij.',
        when: 'Zodra twee of meer mensen parallel aan main werken. Let dan op: de queue draait je workflows op een gh-readonly-queue/…-ref, dus een trigger op push naar main dekt die run niet af.',
        cost: 'geen',
      },
      {
        id: 'discussions',
        feature: 'Discussions',
        what: 'Een forum onder de repo, naast issues.',
        why: 'Een leeg forum is een slechter signaal dan geen forum. Vragen horen nu in de issue-formulieren, waar ze een vorm hebben en een label krijgen.',
        when: 'Bij een paar actieve bijdragers met vragen die geen bug of voorstel zijn.',
        cost: 'geen',
        instead: 'Vier issue-formulieren: bug, medische fout, modulevoorstel, samenwerking.',
      },
      {
        id: 'wiki',
        feature: 'Wiki',
        what: 'Een tweede documentatieplek, los van de code.',
        why: 'Twee bronnen van waarheid lopen uit elkaar, en de wiki heeft geen review, geen diff en geen CI. De docs staan in docs/ en gaan mee in dezelfde PR als de code waar ze over gaan.',
        when: 'Nooit voor deze repo. Documentatie die bij de code hoort, hoort in de repo.',
        cost: 'geen',
      },
    ],
  },
  {
    id: 'veiligheid',
    label: 'Veiligheid',
    title: 'Waar de grens ligt, en waarom die niet verschuift',
    intro:
      'Deze repo bouwt een publieke site zonder server en zonder gebruikersgegevens. De aanvalsvlakken die overblijven zitten in de workflows zelf — en daar zijn een paar patronen die er nooit in mogen.',
    decisions: [
      {
        id: 'pull-request-target',
        feature: 'pull_request_target',
        what: 'Een trigger waarbij een workflow uit de default branch draait met toegang tot secrets, ook voor een PR uit een fork.',
        why: 'Sinds 8 december 2025 draait deze trigger altijd in de context van de default branch, en actions/checkout (v7+) weigert een fork-merge. Elke PR die repo-rechten nodig heeft, is hier een lek. Er is geen configuratie die dit veilig maakt.',
        when: 'Nooit. Een workflow die op een PR reageert gebruikt pull_request met permissions: contents: read.',
        cost: 'geen',
      },
      {
        id: 'cache-write',
        feature: 'Cache schrijven vanuit een PR',
        what: 'Een fork-PR die de Actions-cache vult die de release daarna leest.',
        why: 'Dit is de TanStack-aanval: de cache is geen build-artefact maar een gedeeld kanaal. In docker.yml staat cache-to daarom leeg op een pull_request, en actions/cache/save draait alleen buiten PR\'s.',
        when: 'Nooit. Een PR mag lezen, niet schrijven.',
        cost: 'geen',
        instead: 'Cache alleen schrijven op main, met een token dat niet in een PR bestaat.',
      },
      {
        id: 'action-tags',
        feature: 'Acties op een tag (@v4)',
        what: 'De gebruikelijke notatie in GitHub-workflows.',
        why: 'Een tag is verplaatsbaar. Wie de upstream-repo beheert — of hem overneemt — kan @v4 naar andere code laten wijzen en de volgende run draait die code met jouw token. Elke action-reference staat daarom op een volledige commit-SHA, met de versie in een comment ernaast — het aantal staat in `src/content/repo.ts` en wordt door een test uit de workflows herleid.',
        when: 'Nooit. Pinnen op een SHA is één regel meer en neemt het hele risico weg.',
        cost: 'geen',
        instead: 'Dependabot stelt de SHA voor als er een nieuwe versie is, met de oude en nieuwe versie in de PR-titel.',
      },
    ],
  },
  {
    id: 'release',
    label: 'Releases',
    title: 'Twee instellingen die je vóór de eerste release moet zetten',
    intro:
      'Deze twee zijn geen workflows maar eenmalige schakelaars, en ze hebben één eigenschap gemeen: ze werken niet met terugwerkende kracht. Een tag die later immutable wordt, is dat niet voor de tags die al bestaan.',
    decisions: [
      {
        id: 'immutable-release',
        feature: 'Immutable releases',
        what: 'Een gepubliceerde release en zijn tag kunnen niet meer worden gewijzigd of verplaatst.',
        why: 'Er is nog geen release gepubliceerd, dus er is nu niets te beschermen. Zodra er een image met een attestatie naast een release staat, is een verplaatsbare tag het gat ernaast.',
        when: 'Direct vóór de eerste gh release create — niet erna.',
        cost: 'later',
        instead: 'Tot die tijd: releases alleen vanaf een getagde commit op main, en het image verifiëren met gh attestation verify.',
      },
      {
        id: 'tag-ruleset',
        feature: 'Ruleset voor tags',
        what: 'Wie een tag als v* mag aanmaken, en dat hij niet overschrijfbaar is.',
        why: 'Zonder releases is er niets te beschermen; de regel zou alleen in de weg zitten bij het zetten van de eerste tag.',
        when: 'Samen met immutable releases: v* alleen aanmaakbaar door een beheerder.',
        cost: 'later',
      },
      {
        id: 'workflow-lockfiles',
        feature: 'Workflow-lockfiles',
        what: 'actions.lock plus gh actions-lock: één bestand dat elke actie en zijn transities vastlegt.',
        why: 'Nog in preview. Pinnen op een SHA dekt hetzelfde risico af voor de acties die je zelf aanroept: een verplaatste tag levert niets op. Wat lockfiles extra doen — de transities van een actie controleren — is pas zinvol als het GA is en het formaat niet meer schuift.',
        when: 'Zodra het algemeen beschikbaar is.',
        cost: 'later',
      },
    ],
  },
];

/** The two things that *are* on, and what they bought. */
export const GITHUB_YES = [
  {
    feature: 'Attestatie van het image',
    detail:
      'gh attestation verify laat een ziekenhuis controleren wie het image bouwde en uit welke commit — zonder deze repo te vertrouwen.',
  },
  {
    feature: 'Native ARM-runners',
    detail:
      'De arm64-build draaide onder QEMU en liep tegen de tijdslimiet. Native runners halen die job eruit zonder een check te schrappen.',
  },
  {
    feature: 'Private vulnerability reporting',
    detail:
      'SECURITY.md verwijst ernaar; een melder hoeft geen publiek issue te openen om een lek te melden.',
  },
  {
    feature: 'Branch protection met verplichte checks',
    detail:
      'Geen niet-groene commit kan op main landen. Dat is de reden dat elke PR hier dezelfde negen checks laat zien.',
  },
];

/** Where the machine-readable version lives. */
export const SETTINGS_DOC = 'docs/repo-settings.md';

/**
 * What the workflows actually cost, measured rather than estimated.
 *
 * GitHub's usage alert speaks in minutes, so the honest answer to "where do they
 * go" is a breakdown per workflow. The honest caveat is stronger than it first
 * looked: standard runners in a *public* repository are free and do not touch the
 * included compute allowance at all, so the minutes below are a measurement of
 * what this repo asks of GitHub — not a bill, and not a dollar figure. An earlier
 * version of this page multiplied them by the per-minute rate anyway and printed
 * "$10,82 of $12"; that was arithmetic on a rate that does not apply here.
 *
 * Two things make the numbers look odd and are therefore stored, not hidden:
 * `minutes` is usage as GitHub measures it (rounded up per job — so a job of six
 * seconds counts as one minute), `elapsed` is the sum of real job durations.
 * `pr-guard` is the case in point: 96 jobs of a few seconds each are ten real
 * minutes and 91 measured.
 *
 * The figures come from the job list of 400 consecutive runs, not from the run
 * list: a run's wall clock counts parallel jobs once, usage counts each job.
 * The window, the run count and the job count travel with the numbers, because
 * a figure without its measurement window is a claim.
 *
 * `tests/github.test.ts` re-derives the workflow names from `.github/workflows`
 * and re-adds the rows, so a renamed or removed workflow cannot leave a row
 * pointing at nothing, and a typo cannot pass unnoticed.
 */
export interface WorkflowUsage {
  /** Workflow `name:` in `.github/workflows`, or `Dependabot` for its updates. */
  workflow: string;
  /** Jobs in the window — the unit the bill uses. */
  jobs: number;
  /** Real job duration, summed, in minutes. */
  elapsed: number;
  /** Measured usage: per job, rounded up to the next whole minute. */
  minutes: number;
}

export interface ActionsUsage {
  /** ISO dates, inclusive. */
  from: string;
  to: string;
  /** Runs and jobs behind the table. */
  runs: number;
  jobs: number;
  /** Sum of `elapsed` and `minutes` over every row below. */
  elapsed: number;
  minutes: number;
  /** Where the numbers come from, printed under the table. */
  source: string;
  /**
   * The alert's two figures, quoted because they are what prompted the page.
   *
   * Deliberately *not* turned into dollars on this page. Standard runners in a
   * public repository do not draw from the included compute allowance, so the
   * per-minute rate has nothing here to multiply — GitHub measures this usage in
   * minutes and charges nothing for it. What the alert counts is therefore a
   * question about the account, not about these workflows, and the page says so
   * instead of inventing a sum.
   */
  alertMinutes: number;
  alertLimit: number;
  /** ISO date the alert said its figure resets. */
  alertReset: string;
  /** The runners these jobs actually used, as GitHub labels them. */
  runners: string[];
  workflows: WorkflowUsage[];
}

export const ACTIONS_USAGE: ActionsUsage = {
  from: '2026-12-08',
  to: '2026-12-12',
  runs: 400,
  jobs: 701,
  elapsed: 1206,
  minutes: 1583,
  source: 'de joblijst van 400 opeenvolgende runs, opgehaald via de REST-API',
  alertMinutes: 1804,
  alertLimit: 2000,
  alertReset: '2027-01-01',
  runners: ['ubuntu-latest', 'ubuntu-24.04-arm'],
  workflows: [
    { workflow: 'docker', jobs: 264, elapsed: 944, minutes: 1062 },
    { workflow: 'build', jobs: 88, elapsed: 158, minutes: 204 },
    { workflow: 'pr-guard', jobs: 96, elapsed: 10, minutes: 91 },
    { workflow: 'screenshots', jobs: 118, elapsed: 30, minutes: 79 },
    { workflow: 'links', jobs: 31, elapsed: 30, minutes: 39 },
    { workflow: 'scorecard', jobs: 37, elapsed: 19, minutes: 37 },
    { workflow: 'zizmor', jobs: 32, elapsed: 6, minutes: 32 },
    { workflow: 'actionlint', jobs: 29, elapsed: 3, minutes: 29 },
    { workflow: 'lighthouse', jobs: 2, elapsed: 4, minutes: 4 },
    { workflow: 'Dependabot', jobs: 4, elapsed: 3, minutes: 6 },
  ],
};

/** The four jobs that are most of the bill, with their cost per run. */
export const ACTIONS_HEAVIEST = [
  {
    job: 'docker · build image (linux/arm64)',
    runs: 88,
    /** Real duration per run; the measured total is rounded up per job. */
    minutesPerRun: 5.5,
    minutes: 528,
  },
  {
    job: 'docker · run the image',
    runs: 88,
    minutesPerRun: 3,
    minutes: 296,
  },
  {
    job: 'docker · build image (linux/amd64)',
    runs: 88,
    minutesPerRun: 2.2,
    minutes: 238,
  },
  {
    job: 'build · a11y · budget · copy · verify · security · content · smoke',
    runs: 88,
    minutesPerRun: 1.8,
    minutes: 204,
  },
];
