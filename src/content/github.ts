/** Project decisions and recorded usage, not a live view of GitHub settings. */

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
    title: 'Samenwerken en documentatie',
    intro:
      'Samenwerkingsfuncties vragen onderhoud. Hun waarde hangt af van het aantal bijdragers en de manier van werken.',
    decisions: [
      {
        id: 'merge-queue',
        feature: 'Merge queue',
        what: 'GitHub test wijzigingen in een wachtrij tegen de doelbranch en eerder ingeplande wijzigingen.',
        why: 'Een merge queue helpt bij parallelle pull requests die samen conflicteren, maar voegt ook extra runs en wachttijd toe.',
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
        why: 'De projectdocumentatie staat in docs/ en kan met de code mee worden beoordeeld. Een extra wiki vraagt apart onderhoud; de instelling kan in GitHub anders staan dan dit advies.',
        when: 'Herzie deze keuze als er een duidelijke eigenaar en een taak voor de wiki is.',
        cost: 'geen',
      },
    ],
  },
  {
    id: 'veiligheid',
    label: 'Veiligheid',
    title: 'Beveiliging van workflows',
    intro:
      'Een statische site heeft ook risico’s, onder meer in afhankelijkheden en workflows. Beperk rechten en beoordeel wijzigingen.',
    decisions: [
      {
        id: 'pull-request-target',
        feature: 'pull_request_target',
        what: 'Een trigger die draait in de context van de basisrepository en afhankelijk van de instellingen extra rechten en secrets kan krijgen.',
        why: 'Deze trigger draait in de context van de basisrepository. Onvertrouwde PR-code uitvoeren met die rechten is gevaarlijk. In deze repository gebruiken workflows deze trigger niet.',
        when: 'Gebruik voor gewone PR-controles pull_request met zo beperkt mogelijke rechten. Een uitzondering vraagt een aparte beveiligingsbeoordeling.',
        cost: 'geen',
      },
      {
        id: 'cache-write',
        feature: 'Cache schrijven vanuit een PR',
        what: 'Een fork-PR die de Actions-cache vult die de release daarna leest.',
        why: 'Dit is de TanStack-aanval: de cache is geen build-artefact maar een gedeeld kanaal. In docker.yml staat cache-to daarom leeg op een pull_request, en actions/cache/save draait alleen buiten PR\'s.',
        when: 'Houd vertrouwde releasecaches gescheiden van onbetrouwbare pull requests en beoordeel uitzonderingen zorgvuldig.',
        cost: 'geen',
        instead: 'De Docker-workflow schrijft zijn buildcache niet vanuit een pull request.',
      },
      {
        id: 'action-tags',
        feature: 'Acties op een tag (@v4)',
        what: 'De gebruikelijke notatie in GitHub-workflows.',
        why: 'Een tag is verplaatsbaar. Wie de upstream-repo beheert — of hem overneemt — kan @v4 naar andere code laten wijzen en de volgende run draait die code met jouw token. Elke action-reference staat daarom op een volledige commit-SHA, met de versie in een comment ernaast — het aantal staat in `src/content/repo.ts` en wordt door een test uit de workflows herleid.',
        when: 'Behoud SHA-pinning en beoordeel wijzigingen: de vastgezette code en transitieve afhankelijkheden kunnen nog steeds kwetsbaar zijn.',
        cost: 'geen',
        instead: 'Dependabot stelt de SHA voor als er een nieuwe versie is, met de oude en nieuwe versie in de PR-titel.',
      },
    ],
  },
  {
    id: 'release',
    label: 'Releases',
    title: 'Releases en afhankelijkheden',
    intro:
      'Releasebescherming en lockfiles vragen een aparte afweging. Controleer de actuele instellingen in GitHub; deze website is geen live instellingenoverzicht.',
    decisions: [
      {
        id: 'immutable-release',
        feature: 'Immutable releases',
        what: 'Een gepubliceerde release en zijn tag kunnen niet meer worden gewijzigd of verplaatst.',
        why: 'Deze keuze moet vóór publicatie worden beoordeeld. De huidige instelling is niet uit de repositorybestanden af te leiden.',
        when: 'Controleer vóór het maken van een release de actuele GitHub-documentatie en instelling.',
        cost: 'later',
        instead: 'Tot die tijd: releases alleen vanaf een getagde commit op main, en het image verifiëren met gh attestation verify.',
      },
      {
        id: 'tag-ruleset',
        feature: 'Ruleset voor tags',
        what: 'Wie een tag als v* mag aanmaken, en dat hij niet overschrijfbaar is.',
        why: 'Tagbescherming vraagt afstemming over wie releases mag maken. De daadwerkelijke GitHub-regels zijn niet zichtbaar in de broncode.',
        when: 'Beoordeel wie releasetags mag aanmaken of wijzigen voordat er wordt gepubliceerd.',
        cost: 'later',
      },
      {
        id: 'workflow-lockfiles',
        feature: 'Workflow-lockfiles',
        what: 'actions.lock plus gh actions-lock: één bestand dat elke actie en zijn transities vastlegt.',
        why: 'Direct gebruikte acties zijn op een commit vastgezet. Controleer de actuele beschikbaarheid en aanvullende waarde van lockfiles voordat je ze invoert.',
        when: 'Als het formaat en de aanvullende beveiliging geschikt zijn voor dit project.',
        cost: 'later',
      },
    ],
  },
];

/** Repository configuration, not a live view of GitHub account settings. */
export const GITHUB_YES = [
  {
    feature: 'Kwaliteitscontroles',
    detail: 'De build-workflow controleert onder meer tests, inhoud, toegankelijkheid en beveiliging bij pull requests.',
    file: '.github/workflows/build.yml',
  },
  {
    feature: 'Afhankelijkheden bijhouden',
    detail: 'Dependabot is in de repository geconfigureerd voor npm, GitHub Actions en Docker. Controleer waarschuwingen en updates in GitHub.',
    file: '.github/dependabot.yml',
  },
  {
    feature: 'Container bouwen en testen',
    detail: 'De Docker-workflow bouwt voor amd64 en arm64. Een versie-tag kan publicatie en herkomstattestatie starten.',
    file: '.github/workflows/docker.yml',
  },
  {
    feature: 'Kwetsbaarheid melden',
    detail: 'Het beveiligingsbeleid beschrijft de beschikbare meldmogelijkheden en hun beperkingen. Plaats kwetsbaarheden niet in een openbaar issue.',
    file: 'SECURITY.md',
  },
];

/** Where the machine-readable version lives. */
export const SETTINGS_DOC = 'docs/repo-settings.md';

/**
 * Recorded Actions usage from a five-day job-list snapshot. Rounded job minutes
 * are not a bill, current account usage, or proof of an alert's cause.
 */
export interface WorkflowUsage {
  /** Workflow `name:` in `.github/workflows`, or `Dependabot` for its updates. */
  workflow: string;
  /** Jobs in the historical window. */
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
  /** The alert figures recorded alongside this snapshot, not current billing. */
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

/** The four largest job groups in the historical measurement. */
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
