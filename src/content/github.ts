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
