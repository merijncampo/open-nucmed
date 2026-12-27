# OpenNucMed — herbouw: keuzes, wijzigingen en resultaten

Dit document is de schriftelijke oplevering (Stap 5) van de analyse-en-herbouw-ronde op
`arena/9a175371-open-nucmed`. Het beschrijft wat ik heb aangetroffen, welke keuzes ik heb
gemaakt, wat er is veranderd, wat de testresultaten zijn en wat ik als volgende stap zou doen.

---

## 0. Vertrekpunt: wat er stond

| Onderdeel | Aangetroffen situatie |
| --- | --- |
| Stack | React 18 + TypeScript + Vite, Tailwind, React Router 7, één groot `App.tsx` (867 regels) met alle home-secties inline |
| Styling | Tailwind met ad-hoc kleuren en veel `text-[0.6875rem]`-achtige arbitraire waarden; geen gedeelde type- of kleurschaal |
| Routing | Handgeschreven routes, geen 404-afhandeling, geen route-tabel; diepe links werkten alleen client-side |
| SEO | Eén statische `<title>`/description voor de hele site; geen canonical, geen OG per pagina, geen sitemap, geen JSON-LD |
| Toegankelijkheid | Geen skip-link, geen focus-visible-styling, meerdere `<h1>`s, iconen zonder label, contrast onder WCAG AA |
| Performance | Alle pagina's in één bundle, geen code-splitting, geen prerender |
| Kwaliteit | Geen typecheck in de build, geen tests, geen auditscripts, README verouderd |

De functionele inhoud (35 onderzoeken, 8 therapieën, 13 nucliden, casuïstiek, quiz, FAQ,
vacatures, locaties) was bruikbaar en is behouden; de *vorm* en *architectuur* zijn herbouwd.

---

## 1. Aannames (expliciet, omdat de opdracht ze niet vastlegt)

De repo gaf geen expliciete doelgroep, toon of merkrichting. Ik ben uitgegaan van:

1. **Doelgroep** — drie lagen tegelijk: patiënten en naasten (laagdrempelig, geruststellend),
   studenten/MBO-HBO (leren en oefenen) en klinisch professionals (naslag: tracer, dosis,
   wachttijd, leefregels). De navigatie is daarop gesplitst: *Onderzoeken / Therapie /
   Voorbereiding / Stralingsveiligheid* versus *Kennisbank / Academie*.
2. **Toon** — "helder, klinisch, niet bangmakerig". Geen stockfoto's van artsen, maar
   data-gedreven beelden: synthetische scintigrammen in een eigen kleurramp. Medische
   inhoud is educatief en vervangt nooit het lokale protocol (staat als disclaimer op elke
   relevante pagina, plus in de footer).
3. **Merkidentiteit** — *jade* (groen, veiligheid/levendigheid), *cobalt* (informatie,
   linkaccent) en *ember* (waarschuwing/therapie) op een warm *paper*-canvas; donkere
   secties in *ink-950*. Display-serif (Instrument Serif) voor koppen, Inter voor tekst,
   JetBrains Mono voor getallen/labels — dat laatste maakt dosis- en halfwaardetijdtabellen
   scanbaar.
4. **Geen backend** — er is geen API, geen database, geen analytics. Contact loopt via
   GitHub (openbare meldingen; een e-mailadres is niet bevestigd); persoonlijke voorkeuren (checklist,
   bewaarde casussen) staan alleen in `localStorage`. Er worden geen cookies gezet.
5. **Hosting** — statische hosting (Netlify/Vercel/Cloudflare Pages of elke webserver met
   directory-index). Daarom is de site volledig voorgerenderd en staan er géén
   serverafhankelijkheden in het uiteindelijke bouwproduct.

---

## 2. Architectuur

```
src/
├── routes.ts            ← één routetabel: pad, lazy loader, head, sitemap-vlag
├── App.tsx              ← bouwt de router uit die tabel + ErrorBoundary
├── pages/               ← 20 paginamodules, lazy per route
├── components/
│   ├── layout/          ← Header, Footer, CommandPalette (⌘K), Layout
│   ├── sections/        ← 9 home-secties (was: één 867-regels HomePage)
│   ├── shared/          ← PageHeader, Breadcrumbs, RelatedLinks, EmailDialog, ContactCta, Reveal
│   ├── ui/              ← Button, Card/Panel, Feedback (skeleton/alert/empty), Overlay (dialog/sheet/tabs), Toaster
│   └── visual/          ← Scintigram (synthetische scan), DoseScale, Logo
├── lib/                 ← types, search, decay, seo, hooks, notices, utils, palette
├── content/             ← alle redactionele data, getypeerd (site, procedures, therapies, …)
├── data/                ← gegenereerde NL-geo (TopoJSON → SVG-paden)
└── styles/global.css    ← tokens, base-stijlen, componentklassen, print, reduced-motion
```

De **routetabel is de enige bron van waarheid**. Dezelfde tabel stuurt:

- de client-router (`lazyPage` + `createBrowserRouter`),
- de prerender (`scripts/prerender.tsx`, 46 pagina's + `404.html`),
- de sitemap (`scripts/gen-sitemap.mjs`, 44 URL's, `noindex`-routes uitgesloten).

Een nieuwe pagina toevoegen = één regel in `routes.ts`. Vergeet je de sitemap of de
prerender, dan gaan die automatisch mee.

Verder:

- **Aliassen** (`/wat-is-ng`, `/quiz`, `/academie/anatomie|dosimetrie|pacs`) redirecten met
  `<Navigate replace>`, zodat oude links en bladwijzers blijven werken.
- **`headFor(params)`** geeft detailpagina's een eigen titel/beschrijving op basis van de
  content (onderzoek, casus, update) in plaats van een generieke titel.
- **SSR-veilig**: geen `window`/`localStorage`/`matchMedia` in de eerste render. De
  prerender heeft een guard die hard faalt als een pagina dat toch doet — dat is de reden
  dat `useMediaQuery` met `false` start en `usePersistentState` pas in een effect hydrateert.

---

## 3. Design system

| Token | Waarde / afspraak |
| --- | --- |
| Type-schaal | `text-3xs` 11px · `text-2xs` 12px · `text-xs` 13px · `text-sm` 14px · `text-base` 15px, plus `lg/xl` van Tailwind. Alles onder 11px is verwijderd uit echte UI-tekst (alleen axis-ticks in de scan-SVG's blijven klein). |
| Kleuren | `ink` (11 stappen, grijswarm), `jade`, `cobalt`, `ember`, `sand`; canvas `global-paper/wash/mist`. |
| Contrast | `ink-300` was 2,6:1 → nu **4,72:1**; `ink-350` 3,7 → **4,86:1**; `ink-400` 5,79; jade-600 4,83; ember-700 5,71. Witte tekst op donker is minimaal `white/70` (8,8–9,6:1). |
| Ruimte & vorm | 4-punts schaal, `rounded-2xl/3xl/4xl` (1–2rem), `shadow-soft` / `shadow-lift` / `shadow-glow`. |
| Beweging | `ease-swift` (0.32, 0.72, 0, 1), 200–700 ms; scroll-reveal via `IntersectionObserver`; **alles** valt terug op statisch bij `prefers-reduced-motion`. |
| Iconen | Lucide, 13–22 px, altijd `aria-hidden` naast tekst of met `aria-label` als ze alleen staan. |
| Print | Aparte `@media print`: één A4-one-pager per onderzoek (titel, tracer, voorbereiding, leefregels), navigatie/CTA's verborgen. |

Componenten zijn klein en composabel (`Button` met 5 varianten × 3 maten, `Card`, `Panel`,
`Alert`, `EmptyState`, `PageSkeleton`, `Dialog`, `Sheet`, `Tabs`, `Toaster`), zodat pagina's
geen eigen knop- of kaartstijlen meer nodig hebben.

---

## 4. Wat er inhoudelijk is veranderd

**Structuur & code**

- 867-regels `HomePage` opgesplitst in 9 secties met een barrel-export.
- Dode code verwijderd (ongebruikte hooks, dubbele utils, `ErrorPanel`, `Spinner`,
  `InlineLoader`, `IconButton`, `NAV_ACADEMY`); `decay.ts` teruggebracht tot twee functies.
- `palette.ts` gereduceerd tot precies de kleuren die als SVG-attribuut nodig zijn (41 → 20
  hardcoded hexwaarden), gegenereerd uit de Tailwind-tokens zodat ze niet kunnen afdrijven.
- `Scintigram` kreeg een `tracer`-prop met `rampForTracer()`; de handgeschreven
  kleurtermen in vijf pagina's zijn weg.
- Nieuwe store `lib/notices.ts` op `useSyncExternalStore` (geen state-library) + `<Toaster>`
  met een permanent gemonteerde `role="status"`-liveregion.

**Interactie & staten**

- Alle zoekvelden, filters en lijsten hebben een lege staat, een laadtoestand (skeleton) en
  een foutstaat (ErrorBoundary + `Alert`).
- Bewaarde casussen en de voorbereidingschecklist geven nu een bevestiging ("Casus bewaard.",
  "Checklist compleet") in plaats van stil te veranderen.
- Command palette (⌘K/Ctrl+K) met pijltjestoetsen, Enter en Escape.
- Deep links: `/therapie#therapy-lu-psma` opent die therapie; `/faq#<id>`,
  `/kennisbank/isotopen#<id>` en `/locaties#<id>` scrollen naar het juiste blok, met
  `scroll-margin-top` zodat de sticky header niets afdekt.

**Toegankelijkheid**

- Eén `<h1>` per pagina (de print-kop is nu een `<p>`), correcte heading-volgorde.
- Skip-link, zichtbare `focus-visible`-ringen, `aria-expanded`/`aria-controls` op alle
  uitklapbare blokken, `aria-pressed` op filters, echte radio-semantiek in de quiz.
- Iconenknoppen hebben een toegankelijke naam; decoratieve iconen zijn `aria-hidden`.
- Alle tekstkleuren halen WCAG AA (zie de contrasttabel); raakvlakken ≥ 40 px.

**Performance**

- Code-splitting per route: startpagina laadt ~37 kB JS (gzip) + 75 kB React; een
  detailpagina erbij is 1–7 kB.
- Alleen de **Latin**-subsets van Inter en JetBrains Mono worden gebundeld (was 14
  fontbestanden, nu 4) — de site is toch Nederlandstalig.
- CSS 12,3 kB gzip; geen afbeeldingen groter dan de OG-kaart; alle SVG's inline en
  schaalbaar; `loading="lazy"` waar van toepassing.

**SEO**

- Per route: titel, description, canonical, OG + Twitter, `robots`, en een JSON-LD-graaf
  (`MedicalWebPage` + `BreadcrumbList`, aangevuld met `FAQPage` waar relevant).
- `sitemap.xml` (44 URL's) en `robots.txt` worden uit de routetabel gegenereerd; `/zoeken`
  en `/404` zijn `noindex`.
- Alle 46 pagina's (plus `404.html`) zijn **voorgerenderd**: crawlers, social scrapers en bezoekers zonder
  JavaScript krijgen de volledige inhoud en de juiste meta's.

---

## 4b. Deze ronde: van "werkt" naar "aantoonbaar"

De eerste oplevering was te controleren met het oog. Wat ontbrak was een vangnet voor de
logica zelf en voor twee beweringen die in de README stonden: *WCAG 2.2 AA* en het gewicht.
Beide zijn nu een poort, en beide hadden meteen een echte fout.

| Wat | Waarom het er kwam | Wat het opleverde |
| --- | --- | --- |
| `tests/` (Vitest, 59 tests) | De getalnotatie, het verval, de zoekrangorde en de inhoudsinvarianten werden alleen indirect via HTML gecontroleerd. | Twee formatteringsfouten en drie te dunne voorbereidingsteksten gevonden; zes suites, ~1 s. |
| `check:a11y` (axe-core) | "WCAG 2.2 AA" was een claim, geen meting. | Zes echte schendingen op vijf pagina's, allemaal hersteld. |
| `check:budget` | De header importeerde de complete inhoud voor twee getallen. | Eerste lading 39,4 → 21,9 kB gzip eigen code (103 kB inclusief React), met een harde bovengrens. |
| `format:check` (Prettier) | 77 bestanden in vier stijlen. | Eén contract; data en prose bewust uitgezonderd. |
| `zizmor` | De workflows zijn de trust boundary van een repo waar anderen PR's op openen. | Alle 14 actions op een commit-hash, template-injection in `maintenance.yml` gedicht. |
| Dependabot `ignore` + `cooldown` | Drie afgewezen majors kwamen elke week terug. | De afwijzing staat nu met reden in de configuratie; zeven dagen wachttijd tegen gekaapte releases. |

Twee dingen zijn bewust **niet** gedaan: de belofte "Lighthouse 100" is niet opgeschreven
(wel gemeten in CI, wekelijks), en er zijn geen screenshots toegevoegd die niet uit een echte
build komen.

## 5. Testresultaten

Uitgevoerd op de definitieve build (`rm -rf dist && npm run build`):

| Controle | Commando | Resultaat |
| --- | --- | --- |
| Formatter | `npm run format:check` | Prettier 3.10, hele repo schoon (data, prose en binaire bestanden bewust uitgesloten) |
| Routes en aliassen | `tests/routes.test.ts` | unieke paden, één catch-all, kebab-case, sitemap-regels, elke `headFor` haalt de 50–165 tekens van de verify-poort |
| Typecheck (3 projecten) | `npm run typecheck` | app + tests + buildscripts, 0 fouten |
| Unit tests | `npm test` | **384 tests in 28 suites**, ~3 s, geen browser |
| Feed | `tests/feed.test.ts` | Atom-feed gegenereerd uit de updates: geparsed op structuur, escapetekens, stabiele ids, nieuwste eerst |
| Bronnen | `tests/sources.test.ts` | vier bronorganisaties met scope en publicatietype, alleen https, geen verzonnen jaartallen of documentnummers, disclaimer aanwezig op /over |
| Casus | `scripts/check-content.ts` + `tests/content.test.ts` | 9 casussen: hotspot-coördinaten binnen het beeld, differentiaal met geldig antwoord dat bij de diagnose past, unieke id's |
| Dockercontext | `tests/docker-context.test.ts` | elk bestand dat een test leest moet in de builder-COPY én het buildcontext zitten — dit ving een image-build die op een ontbrekend bestand stukliep |
| Beeldmerk | `tests/assets.test.ts` | elke icoon wordt opnieuw gerenderd en byte-voor-byte met het gecommitte bestand vergeleken; de vector `favicon.svg` moet dezelfde geometrie hebben als de generator, de maskable icoon een full-bleed tegel binnen de veilige zone |
| Automatisering | `tests/workflows.test.ts` | elke action op een volledige SHA met versiecommentaar, `permissions:` per bestand, `persist-credentials: false`, een timeout per job, geen `${{ github.event.* }}` in een `run:`-blok, en de bot mag `CONTENT_REVIEWED` nooit zelf aanpassen |
| Dagvraag | `tests/daily.test.ts` | dezelfde vraag voor iedereen op UTC-middag, elke vraag één keer per cyclus, opties in stabiele orde, deelregel met vakjes in plaats van antwoorden, reeks telt een dag niet dubbel en herstart na een gat, en de statische pagina schuift na hydratie door naar de echte datum |
| Actualiteit | `tests/freshness.test.ts` | ISO-datums die niet bestaan worden geweigerd, dagen over een zomertijdgrens heen, drempels op de dag nauwkeurig, een toekomstdatum is een typefout en geen "vers" |
| Links | `tests/workflows.test.ts` | de linkcontrole sluit de eigen origin uit (nog niet gedeployd), accepteert 403/429 als "geen robot" en bouwt vóór het controleren |
| Router | `tests/router.test.ts` | routetabel afgeleid uit `ROUTES`; een nieuwe route kan de rest niet meer verschuiven |
| GitHub | `tests/github.test.ts` | issue-formulieren: verplichte velden, unieke id's, elke vorm gerouteerd, sponsorbestand zonder dode kanalen |
| Steunen | `tests/funding.test.ts` | geen doneerlink zonder echt grootboek, site en FUNDING.yml gelijk, inhoud nooit te koop |
| Leefregelkalender | `tests/household.test.ts` | behandeling + datum → één kalenderdag (bovengrens van het venster), aftelling in dagen, strenger advies per huishoudsituatie; geen dood vinkje |
| Tijdlijn | `tests/timeline.test.ts` | per moment (intake, injectie, wachten, scan, vertrek) met een marge die zich opstapelt; alleen een kloktijd waar die vaststaat, nooit 25:10, geen tijdlijn voor therapie |
| Dagindeling | `tests/day-plan.test.ts` | wachttijd + scanduur → één bereik per onderzoek, met de ruwe strings ernaast |
| Voortgang | `tests/progress.test.ts` | localStorage lezen als invoer: kapotte of verouderde entries degraderen naar "geen voortgang" |
| Quiz | `tests/quiz.test.ts` | deterministische selectie, antwoordpositie geschud, onderwerpbias van de pool begrensd |
| Zoeken | `tests/search.test.ts` | elke contentsoort vindbaar, inclusief glossarium en tools |
| Deploy-contract | `tests/deploy.test.ts` | routing zonder catch-all, headers identiek aan `public/_headers`, UID 101, read-only compose, `SITE_URL`-validatie |
| Container | `.github/workflows/docker.yml` | bouwt amd64 én arm64, elk op een runner van die architectuur (geen QEMU) met de volledige poort, start het image, controleert 200/404 + headers met curl, en bouwt opnieuw met een eigen `SITE_URL` |
| Build | `npm run build` | tsc (3 projecten) ✓ → vite ✓ → **48 pagina's + 404.html geprerenderd, 0 mislukt** → sitemap 45 URL's |
| Tekst en typografie | `npm run check:copy` | 48 pagina's: geen decimale punt voor een eenheid, geen `undefined`/`NaN`, geen dubbele spatie of spatie vóór een leesteken |
| Toegankelijkheid | `npm run check:a11y` | axe-core over **48 pagina's**, WCAG 2.2 A/AA: **1.165 checks geslaagd, 0 schendingen** |
| Gewichtsbudget | `npm run check:budget` | eerste lading 103,1 kB gzip (React 73,0 · entry 15,5 · CSS 12,3 · shared 2,3) — binnen budget |
| Smoke (SSR van elke route) | `npm run smoke` | **46/46 routes** renderen, geen crash, geen lege output |
| Structuur-QA op de HTML | `npm run verify` | **0 problemen** over 47 documenten: één `<h1>`, kloppende heading-orde, canonical/OG, geen dubbele id's, alle `aria-*`-verwijzingen bestaan, alle interne links én ankers bestaan. Sinds deze ronde ook: **de zichtbare kruimel is de gepubliceerde trail** (zelfde namen, zelfde volgorde), de FAQ-pagina draagt al zijn 14 vragen als `FAQPage`, een update draagt zijn `Article` |
| CSS-tokens | `npm run check:css` | alle klassen resolven in de gecompileerde CSS |
| Contrast | `node scripts/contrast.mjs` | alle teksttokens ≥ 4,5:1 (licht én donker) |
| Workflows | `zizmor --pedantic .github` | 0 bevindingen; alle 14 action-references op een commit-hash |
| Dode export / a11y-signalen | `npm run audit:ui` | 0 a11y-signalen, 0 dode exports, 0 hardcoded kleuren |
| Hotlab-rekenkern | `tests/hotlab.test.ts` | 8 tests: 99mTc-halvering (6,0067 u), generatoruitgroei (24 u = 100%, 12 u ≈ 87%, daalt daarna met de 99Mo), rendement, zuiverheid en de extra dosis van vrij pertechnetaat (500 MBq unitdosis, 4% vrij ≈ 0,26 mSv) |
| Window/level | `tests/viewport.test.ts` | 9 tests: auto, lineair (clipt buiten het venster), percentage, kruisende grenzen, ramp-lookup buiten bereik |

**Openstaande punten / bewuste beperkingen**

- Geen echte browser-audit in deze omgeving (geen Chromium, geen apt-mirrors). Daarom drie
  vervangers die wél in CI draaien: `check-a11y.mjs` (axe-core in jsdom over elke pagina),
  `check-budget.mjs` (gzip-gewichten) en `verify-dist.mjs` (structuur). Lighthouse draait
  wekelijks in GitHub Actions tegen de geprerenderde build, met een a11y-budget van 98 en
  performance 92 — daar is wél een browser beschikbaar.
- De kaart op `/locaties` is een gesimplificeerde SVG van Nederland (TopoJSON, build-time
  gegenereerd) — bewust geen tile-provider, dus geen externe requests of cookiemelding.
- Er is geen CMS: content wijzigen is een TypeScript-bestand aanpassen. Dat is voor deze
  omvang houdbaar, maar niet voor een redactie van tien mensen.
- Medische inhoud is educatief en gecontroleerd op consistentie, niet op richtlijn­gelijkheid
  per instelling; de disclaimer dekt dat af, maar formele medische review blijft nodig.
- `npm audit` is groen; dev-dependencies (Vite 8, TypeScript 5) worden apart gevolgd.

---

## 5b. Onderhoud: wat er bewust níet is gedaan

De dependency-audit is groen (`npm audit` = 0), maar "nieuwste versie" is niet hetzelfde als
"beste versie". Deze drie zijn bekeken en met opzet uitgesteld:

| Update | Waarom niet nu |
| --- | --- |
| **React 18 → 19** | Geprobeerd en gemeten. De React-chunk groeit van 75 naar 97 kB gzip (+29%); de eerste lading gaat daarmee van 103 naar 125 kB, boven het budget. Deze site gebruikt geen enkele React 19-functie (`useActionState`, `useOptimistic`, View Transitions) en React is nu al 71% van wat een bezoeker binnenhaalt. De upgrade *kan* technisch: `lucide-react` 1.x staat React 19 toe. |
| **Tailwind 3 → 4** | Geen versie-bump maar een herschrijving: config naar CSS (`@theme`), utilities hernoemd, eigen componentlaag in `global.css` moet mee. Verdient een eigen tak met visuele regressiecontrole. |
| **TypeScript 5 → 7** | De native compiler. Sneller, maar de kwaliteitspoort van dit project *is* `tsc --noEmit`; die wil ik niet als bijvangst van een dependency-PR omzetten. |

Deze drie staan sinds deze ronde als `ignore` in `.github/dependabot.yml`, met de reden erbij, in
plaats van elke week opnieuw als PR te verschijnen en gesloten te worden. Dependabot wacht
bovendien zeven dagen na een release (`cooldown`), zodat een gekaapte of kapotte publicatie meestal
al is teruggetrokken voordat hij hier binnenkomt.

---

## 6. Volgende stappen (concreet)

1. **Lighthouse-cijfers vastleggen** — de workflow bestaat en draait wekelijks; de eerste
   uitkomsten horen in `docs/repo-settings.md` of de README terecht te komen zodra ze er zijn,
   in plaats van een verwachting op te schrijven.
2. **Content-CMS of MDX-bron** — als de redactie zelf wil publiceren: MDX per onderzoek met
   dezelfde getypeerde frontmatter, zodat `routes.ts` en de sitemap ongewijzigd blijven
   werken en de build dezelfde prerender doet.
3. **Medische review-cyclus** — per pagina een `reviewedBy`/`lastReviewed`-veld in de
   content en dat als `dateModified`/`reviewedBy` in de JSON-LD zetten; dat is zowel
   kwaliteitsborging als een SEO-signaal voor medische content (E-E-A-T).

---

### Snel zelf kijken

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck → bundle → alle pagina's prerenderen → sitemap
npm run preview    # serveert dist/client zoals in productie (poort 4173)
```
