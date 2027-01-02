# Bijdragen aan OpenNucMed

Twee soorten bijdragen zijn even welkom: **medisch-inhoudelijk** (artsen,
laboranten, klinisch fysici) en **technisch** (developers, designers, vertalers).

## Inhoudelijke fout of bron melden zonder code

1. Open het [formulier voor een inhoudelijke melding](https://github.com/merijncampo/open-nucmed/issues/new?template=medische-fout.yml).
   Je hebt een GitHub-account nodig; je hoeft geen code te schrijven of de site te installeren.
2. Noem de pagina en het kopje en citeer wat er nu staat. Een mogelijke correctie of een
   bron mag je toevoegen, maar is niet verplicht. Weet je niet of iets kwaad kan? Kies
   **Weet ik niet**.
3. Verstuur de melding. Een issue is openbaar: vermeld **geen persoonsgegevens,
   patiëntgegevens of beelden van echte patiënten**. Een melding is geen medische review;
   inhoudelijke wijzigingen vragen een specifieke bron en beoordeling door een bevoegde deskundige.

## Voordat je begint

- Open een issue voor grotere wijzigingen, zodat we niet langs elkaar heen werken.
- Gebruik de juiste issue-vorm: **Bug**, **Medische of inhoudelijke fout** of — voor
  kwetsbaarheden — de privélink in [`SECURITY.md`](SECURITY.md). Meld beveiligingsproblemen
  nooit in een publiek issue.
- Zet **nooit** persoonsgegevens, patiëntgegevens of scanbeelden van echte patiënten in een
  issue, commit of PR. Alle casuïstiek in deze repo is synthetisch.

## Schenken of samenwerken

Dit project vraagt niet om geld om te kunnen bestaan, maar een ziekenhuis dat meeleest of
een gift die de medische review betaalt, helpt wel. De afspraken staan in
[`docs/sponsoring.md`](docs/sponsoring.md) en op <https://open-nucmed.org/samenwerken>.
De belangrijkste: **de inhoud is nooit te koop.** Wie een logo wil naast een dosistabel,
krijgt een nee.

## Lokaal draaien

```bash
npm ci
npm run dev      # http://localhost:3000
```

Node 22.22.2+, 24.15.0+ of 26+. De repo gebruikt geen env-variabelen en geen secrets.

## Screenshots en de demo-opname

De README-beelden worden getekend uit de content, niet geschoten met een browser:

```bash
node scripts/render-readme.mjs            # docs/assets/*.png
node scripts/render-readme.mjs --check    # exit 1 als een beeld verouderd is
node scripts/render-tour.mjs              # docs/media/tour.gif
```

Dat werkt zonder Playwright en zonder `npm run build`, want het script leest dezelfde
contentmodules als de pagina's (`src/content/*`) en dezelfde maten als het designsysteem.
Verandert er een getal op de site, dan verandert de foto mee — en `screenshots.yml` in CI
houdt dat in de gaten. Zie [`docs/readme-beelden.md`](docs/readme-beelden.md) voor de
opzet en voor de vijf beelden die bewust een browser nodig hebben.

De tour is een reeks crops van diezelfde beelden, dus hij verandert mee. De vijf
pagina's hieronder gebruiken wél een browser:

```bash
npm run build && npm run preview          # http://localhost:4173
node scripts/screenshots.mjs              # de browser-only beelden
node scripts/capture-tour.mjs             # een opname van echte interacties → tour-demo/
```

Beide scripts hebben Playwright nodig (`npm i --no-save playwright`). Op een machine zonder
browser-download kun je een bestaande Chromium hergebruiken met
`--cdp http://127.0.0.1:9222` en `PLAYWRIGHT_MODULE=/pad/naar/playwright-core/index.mjs`.
De scripts controleren zelf dat de gefotografeerde pagina de juiste is: een screenshot van
de verkeerde route is erger dan geen screenshot.

## De lat: wat CI controleert

Een PR wordt alleen gemerged als deze stappen lokaal én in CI groen zijn:

```bash
npm run format:check   # Prettier: één stijl voor de hele repo
npm test               # unittests voor formatteren, verval, zoeken, inhoud en routes
npm run build          # typecheck (app, tests, scripts) → bundle → prerenderen → sitemap
npm run verify         # koppen, canonical/OG/JSON-LD, id's, ARIA-refs, interne links en ankers
npm run check:a11y      # axe-core over elke voorgerenderde pagina, WCAG 2.2 A/AA
npm run check:budget   # eerste lading onder 120 kB gzip
npm run check:copy     # Nederlandse komma's en geen lekwaarden in de tekst
npm run check:css      # elke Tailwind-klasse bestaat in de gecompileerde CSS
npm run check:security # geen inline scripts/styles/handlers, externe origins, header-drift, secrets
npm run check:content  # slugs, nucliden, doses, quizantwoorden en datums
npm run smoke          # elke route rendert zonder crash
npm audit --omit=dev --audit-level=high
```

Formatteer je code met `npm run format` (Prettier schrijft de bestanden); `npm run format:check`
is dezelfde controle zonder te schrijven en is wat CI doet. Prose (README, `docs/*.md`) staat in
`.prettierignore`: die is handmatig afgebroken en Prettier zou er alleen ruis van maken.

Een **test** toevoegen kan zonder browser: de suites in `tests/` draaien op `vitest` tegen de pure
logica (`src/lib/*`, `src/content/*`, `src/routes.ts`). `npm run test:watch` houdt ze mee tijdens
het ontwikkelen. Nieuwe inhoud hoeft geen nieuwe test: `tests/content.test.ts` en
`tests/routes.test.ts` controleren elke procedure, therapie en route die je toevoegt automatisch.

Draai ze vóór je pusht; CI doet exact hetzelfde en blokkeert anders.

## Medische inhoud wijzigen

- Elke inhoudelijke claim heeft een **bron**: richtlijn, leerboek of artikel. Zet die in de
  PR-beschrijving.
- Vermeld lokale variatie ("per afdeling verschillend") waar dat relevant is; de site is
  vendor- en instellingsneutraal.
- Doses en halfwaardetijden staan als **indicatief** gemarkeerd — houd dat zo.
- `npm run check:content` blokkeert een PR als een slug dubbel is, een nuclide niet bestaat, een
  dosis onwaarschijnlijk is of een therapeutische dosis geen `dose.note` heeft. Dat is de
  machinecontrole, geen vervanging van medische review.
- Voeg je een onderzoek of therapie toe, dan verschijnt die automatisch in de index,
  het zoekregister, de voorbereidingschecklist en de sitemap. TypeScript klaagt als een
  verplicht veld ontbreekt (`src/lib/types.ts`).

## Technische bijdragen

- **Eén route toevoegen**: component in `src/pages/`, één regel in `src/routes.ts`. De client-
  router leidt zijn tabel af uit diezelfde lijst (`src/lib/router.ts`), dus er is geen tweede
  plek om te vergeten. Router,
  prerender en sitemap volgen automatisch.
- **Geen nieuwe runtime-dependency** zonder overleg; de site heeft er nu nul die iets van
  buiten haalt. Een dependency die requests naar derden doet, breekt de CSP.
- **Geen inline `<script>` of `<style>`**, geen `on*`-handlers en geen `style=` met breed
  gebruik — de CSP staat het niet toe en `check:security` faalt erop. React-style-attributen
  zijn de uitzondering (`style-src-attr`).
- Toegankelijkheid is niet optioneel: één `<h1>`, logische kopvolgorde, zichtbare focus,
  `aria-*` die naar bestaande id's wijst, en respect voor `prefers-reduced-motion`.
  `npm run verify` controleert de structuur en `npm run check:a11y` draait axe-core over elke
  pagina (WCAG 2.2 A/AA). Een nieuwe pagina die daarop faalt, komt er niet in.
- **De shell laadt geen inhoud.** Header, footer en layout horen in de entry-chunk; importeer
  daar geen enkel `src/content/*`-bestand. Wat de shell nodig heeft staat in
  `src/content/nav.ts` (labels en twee getallen, met een test die ze aan de echte arrays
  koppelt) of `src/content/featured.ts`. `npm run check:budget` faalt boven 120 kB gzip en
  noemt dan precies deze oorzaak.
- Contrast: tekst haalt 4,5:1. Nieuwe kleuren horen in `tailwind.config.js` **en** in
  `scripts/contrast.mjs`.

## Stijl

- Nederlands in de interface, Engels in code en commentaar.
- `npm run typecheck` is streng (`strict`, geen ongebruikte locals). Los het op, niet omheen.
- Commit-berichten: korte imperatief, één onderwerp per commit.

## Review en merge

- Eén goedkeuring van een maintainer; CI moet groen zijn.
- We squashen niet standaard — de commit-historie blijft leesbaar.
- Na merge wordt de branch verwijderd.
