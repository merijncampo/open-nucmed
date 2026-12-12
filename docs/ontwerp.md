# Ontwerp: de vormgeving uit het AI Studio-ontwerp, toegepast op deze repo

De leidende bron voor kleur, typografie, vormen en beweging is het ontwerp in
`Website Ng → Website → nucleaire-geneeskunde-info-centrum-5.3`. Dat ontwerp is in
deze repo **niet** overgenomen als code (het is React + Vite + Tailwind met een
andere structuur, en het bevat fouten die we niet willen), maar als
**designsystem**: de tokens en de dragende componenten zijn vervangen, en de 102
pagina's die er al waren, erven dat.

Dit document is de afspraak. Wie iets toevoegt, leest hier eerst.

---

## 1. Kleur

Eén accent, geen tweede. Het ontwerp gebruikt `#6FAEF7` als enige kleur naast
inkt en wit; de huisstijl hiervoor was groen.

| Token | Waarde | Waar |
| --- | --- | --- |
| `jade-500` | `#6fAEF7` | het accent zelf: de punt in de hero, de `+` in het logo, grafieklijnen |
| `jade-600` | `#3b82f6` | knoppen en links die *actie* zijn (donkerder, haalt 4,95:1 op wit) |
| `jade-700` | `#2563eb` | tekstlinks; 5,17:1 op wit |
| `jade-50/100` | `#f2f7ff` / `#e3edff` | vlakken achter accenttekst |
| `jade-300` | `#8db6f5` | **alleen op donker** (9,0:1 op `ink-950`) |

Waarom de namen `jade-*` heten terwijl de kleur azuurblauw is: 50 bestanden en 295
klassengebruiken verwijzen ernaar. Een hernoeming levert alleen risico op. De
documentatie is de plek waar de naam wordt uitgelegd, niet de code.

**Inkt** is de blauwgrijze as van het ontwerp (`#111827` voor koppen, `#475569`
voor body op donker, `#3b4a5c` voor body op licht). De oude warme papierondergrond
(`#fbfaf7`) is vervangen door wit, met `global-wash` (`#f7f9fc`) voor secties.

**Contrast is niet onderhandelbaar.** Het ontwerp zet bodytekst op `#6B7280`
(4,83:1) — net genoeg voor grote tekst, te weinig voor 15 px. Hier is de lede
`ink-600` (7,87:1). Zelfde indruk, gemeten. `node scripts/contrast.mjs` is de
controle; `jade-300` staat daar bewust als "alleen op donker".

## 2. Typografie

| Rol | Font | Gewicht | Gebruik |
| --- | --- | --- | --- |
| Display | **Plus Jakarta Sans Variable** | 800 | koppen, hero, knoppen, labels, wordmark |
| Body | Inter Variable | 400–600 | lopende tekst |
| Mono | JetBrains Mono Variable | 400–600 | alleen cijfers die moeten uitlijnen: tabellen, meetwaarden, code |

Het ontwerp laadt Jakarta van `fonts.googleapis.com`. Dat mag hier niet: het font
komt via Fontsource uit de bundel (`plus-jakarta-sans-latin-wght-normal.woff2`,
~20 kB, latin-subset). De sierletter Instrument Serif is verwijderd — een zware
sans en een kalligrafisch serif zijn twee verschillende ontwerpen.

De typografische schaal:

- `.display` — `font-display`, `font-extrabold`, `tracking-tighter`,
  `line-height: 0.94`. Elke pagina die al `.display` gebruikte, verandert daarmee
  in één keer van stem.
- Hero: 3,25rem → 5,5rem → 7rem → 8rem, `leading-[0.9]`. Gestapelde regels, geen
  doorloop: "Nucleaire / Geneeskunde / Informatie".
- `.kicker` en `.eyebrow` — 800 gewicht, uppercase, `tracking-[0.18em]`. Dit was
  mono; dat leest als techniek, niet als ontwerp. Mono blijft voor getallen.
- `.label-micro` (12 px) en `.label-micro-sm` (11 px) — hetzelfde label als
  `.eyebrow`, voor plekken die geen kop zijn: veldnamen, rijkoppen, tegelcaptions.
  Eén klasse, omdat er ~120 van die labels met de hand in de pagina's stonden en
  ze allemaal net anders waren (0,1–0,22 em, soms mono, soms niet). Wie een nieuw
  label schrijft, gebruikt deze; wie een *getal* labelt (isotoop, dosis, 512 × 512
  op de scan) houdt mono. De chips (`.chip`) spreken dezelfde stem.
- **Koppen.** Elke `h1`–`h3` staat in display 800 met `tracking-tight`. Er stond
  nog een semibold-koppenlaag in de pagina's (65 stuks) naast de display-koppen van
  de homepage — twee stemmen in één document. `SectionHeading` gebruikt nu ook
  `.display` in plaats van semibold.
- Cursief is nergens meer gebruikt. Een schuingedrukte zware sans is geen expressie
  maar een fout.

## 3. Vorm

- **Kaarten**: `border` 1 px `ink-100`, `rounded-3xl`, `shadow-plate` (bijna geen
  schaduw). Het ontwerp noemt dit `nm-flat`; het vervangt de oude 24 px-blur die
  elk blok als een zwevend widget liet lezen. Die oude schaduw (`shadow-soft`)
  staat nog op precies twee plekken waar een object *boven* de pagina hoort te
  zweven — de actieve regel in het commandopalet en de disc op de 404 — en op
  niets anders.
- **Knoppen**: de paginabrede actie is `.btn-hero`, letterlijk het `hero-button`
  uit het ontwerp: 72 px hoog (58 px onder 640 px), 17 px/14 px, Plus Jakarta Sans
  800, 40 px/18 px zijmarge, witte plaat, 1 px rand `#e2e8f0`, schaduw
  `0 1px 3px rgba(0,0,0,.1)`, hover `translateY(-3px)` + `#2563eb` (hier
  `--accent-700`, zodat het donkere thema zijn AA-variant krijgt) en active
  `scale(.98)` zonder schaduw. Op de donkere plaat is de witte pil de primaire
  actie (`.btn-hero-on-plate`) en de ghost de secundaire
  (`.btn-hero-ghost-on-plate`) — een ghost naast niets heeft geen hiërarchie.
  Kleinere, secundaire knoppen binnen kaarten en dialogs houden `.btn-outline`
  (1 px rand, 2 px minder hoog): een 72 px-pil in een kaart is een reclamebord.
  `.btn-primary` blijft de donkere nadruk (formulier verzenden, wissen), want een
  pagina met twee witte pillen naast elkaar heeft geen primaire actie meer.
  **Eén primaire actie per blok.** Waar een pagina eerder een `btn-primary` en een
  `btn-hero` naast elkaar zette (praktisch, veiligheid) is de belangrijkste van de
  twee de pil geworden en de rest een ghost; een donkere knop naast een witte pil
  leest als twee keer "hier moet u klikken".
- **Asymmetrische pillen** in de hero: twee rijen van respectievelijk
  breed/smal en smal/breed. Dat is de hiërarchie van het ontwerp zonder pijl.
- **Het logo** is het `N`-teken met een azuurblauwe `+` ernaast. De letter is
  geometrie, geen font: één bron (`scripts/lib/wordmark.mjs`) voor de header, de
  favicon, de PWA-iconen, de README-logo en de social card. Op tabbladformaat
  (16–32 px) wordt de `+` iets dikker, anders verdwijnt hij.
- **Radius**: `rounded-3xl` (1,5rem) voor kaarten, `rounded-hero` (2rem) voor
  grote platen, `rounded-full` voor knoppen en chips.

## 3b. Thema, tekstgrootte en instellingen

Het ontwerp had twee iconen in de header: een schild (beveiligingscentrum) en een
maan (contrast). Het schild is overgenomen als echte pagina; de maan is vervangen
door een paneel met vijf instellingen, omdat `filter: grayscale(1.25)` geen
contrastmodus is — het haalt de kleur uit het scherm en laat elke contrastratio
precies waar hij was.

**De tokens zijn variabelen.** `ink-*` (dertien stappen), `global-*` (de
ondergrond), `bg-white` (het kaartvlak, niet de kleur wit) en de accentstappen die
als tekst of actie worden gebruikt zijn CSS custom properties in `global.css`. Het
donkere thema herdefinieert ze; geen enkel component weet welk thema het tekent.
Drie oppervlakken zijn daarvan uitgezonderd en hebben een eigen token:

| Token | Waarom |
| --- | --- |
| `plate` / `text-plate-text` | de donkere plaat (aankondigingsbalk, footer, de donkere secties, de scan) keert **niet** om, dus ook de tekst erop niet |
| `paper` / `global-paper` | de pagina zelf, tegenover `bg-white` als kaart |
| `scrim` | de waas achter een dialoog; zwart op een donkere pagina is onzichtbaar |

De accentstappen 600/700 zijn in het donker lichter (`#60a5fa` / `#8db6f5`), want
`#3b82f6` haalt op `#0d131f` maar 3,7:1. In licht zijn ze juist een fractie
donkerder dan het ontwerp (`#2765dd`), omdat `#3b82f6` op `global-mist` 3,27:1
haalt en als knoptekst gebruikt wordt. `node scripts/contrast.mjs` meet beide
thema's en faalt onder AA; `tests/preferences.test.ts` doet dezelfde meting nog
eens, zodat een paletwijziging niet stil kan passeren.

**Vijf instellingen**, allemaal bewaard in `localStorage` onder één sleutel
(`onm-preferences`) en toegepast als data-attributen op `<html>`:

| Instelling | Attribuut | Effect |
| --- | --- | --- |
| Thema: licht / donker / auto | `data-theme` | `auto` volgt `prefers-color-scheme`; de standaard |
| Tekstgrootte: normaal / groot / groter | `data-text-size` | `--type-scale` 1 / 1,08 / 1,16 — de letters, niet de layout |
| Ruimere regelafstand | `data-spacing` | 1,75–1,85 in plaats van 1,6 |
| Beweging beperken | `data-motion` | zet animaties en de scroll-tour uit, naast de OS-instelling |
| PrivacyShield | `data-shield` | vervaagt de inhoud zolang het tabblad niet vooraan staat |

Twee dingen die het ontwerp niet deed en hier wel moeten:

1. **Geen flits.** Een inline bootstrap-script in `index.html` zet het thema vóór
   de eerste paint. Het is het enige inline script op de site en de CSP staat het
   toe via zijn SHA-256-hash — niet via `unsafe-inline`. `scripts/check-security.mjs`
   herberekent die hash uit het bestand, dus het script aanpassen zonder de drie
   headers aan te passen faalt de build.
2. **Server en client eens.** De eerste render is altijd de lichte standaard; de
   voorkeuren worden in een effect gelezen. Een voorgerenderde pagina beweert dus
   nooit donker te zijn voordat er iets is uitgevoerd.

De donkere opname van elke pagina staat naast de lichte in `docs/assets`
(`home.png` en `home-dark.png`, en zo voor alle negen). Ze komen uit dezelfde
renderer, met een donkere paletkolom die uit deze CSS is afgeleid; een thema dat
alleen in de CSS bestaat kan dus niet in een foto verschijnen.

## 4. Beweging

Eén curve en twee snelheden. Geen animatielibrary, geen tweede scrollloop.

| Wat | Waarde |
| --- | --- |
| Entree (scroll-reveal) | 700 ms, `cubic-bezier(0.16, 1, 0.3, 1)` → `ease-rise` |
| Hover | 200 ms, `ease-swift` |
| Iets dat verschijnt (chip, punt) | `ease-pop`, `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| De azuurblauwe punt in de hero | `animate-dot-pulse`, 2,8 s, schaalt 1 → 0,82 |

`prefers-reduced-motion` zet alle beweging uit; `Reveal` toont de inhoud dan
meteen in plaats van te wachten op de scroll. De scroll-gedreven biodistributie
heeft zijn eigen rAF-loop (`src/lib/scroll.ts`) en is de enige uitzondering —
daar is de beweging de inhoud.

## 5. Wat uit het ontwerp is overgenomen, en wat niet

| Ontwerp | Hier | Waarom |
| --- | --- | --- |
| Mega-kop, gestapeld, 800 gewicht | ja | dat is de stem van het ontwerp |
| Azuurblauw accent, één kleur | ja | idem |
| Asymmetrische pill-knoppen in de hero | ja | hiërarchie zonder extra UI |
| Witte kaarten met hairline en weinig schaduw | ja | rustiger dan de oude blur |
| `N+`-mark | ja | herkenbaarder dan het atoom, en het is *hun* merk |
| Plus Jakarta Sans | ja, self-hosted | CDN mag niet |
| `hero-button`-maten en hover-lift | ja | het is de knop die een bezoeker als eerste aanraakt; de oude 2 px-rand-variant was een eigen afwijking. De neumorphic schaduw eronder niet (zie de volgende regel) |
| Neumorphic schaduwen (`6px 6px 12px #d1d9e6`) | nee | op een echte monitor met lagere gamma wordt dat een grijs vlekje; de hairline-plaat doet hetzelfde rustiger |
| Hoog-contrast-knop (`filter: grayscale`) | nee | dat is geen toegankelijkheidsvoorziening maar een filter over de hele pagina; de site haalt AA in de basis |
| Bodytekst op `#6B7280` | nee | 4,83:1 — te laag voor 15 px |
| Google Fonts, Leaflet, Cloudflare-scripts | nee | externe requests; de kaart is eigen SVG |
| `Info Centrum` in de titel | nee | het ontwerp heet "Nucleaire Geneeskunde Info Centrum 5.3"; de naam op de site is **Nucleaire Geneeskunde Info**, zonder versienummer en zonder "Centrum" — een medisch naslagwerk hoort geen versienummer in zijn titel te dragen |
| Naam "Nucleaire Geneeskunde Info" in header, footer en titels | ja | één `SITE.name`; de tab gebruikt `SITE.shortName` ("NG Info") omdat een `<title>` op 75 tekens wordt gekeurd — `og:title`, `og:site_name` en de JSON-LD houden de volledige naam; de repo, licentie, npm-pakket en het domein blijven OpenNucMed, en de README zegt dat onderscheid in één regel |
| Kale `N` + azure `+` zonder tegel | ja | in de header, de footer, de favicon, het README-beeld, de social card en de README-schermafbeeldingen; de PWA-iconen houden hun donkere tegel, want 16 px op een witte tabbalk heeft contrast nodig |

## 5b. De derde pas: knoppen, zoekvenster, menu en het beveiligingscentrum

Na de eerste twee passen bleven er vijf plekken over waar de site *naast* het
ontwerp zat in plaats van erop. Ze zijn nu dicht, en dit is wat er precies is
veranderd — zodat een volgende pas niet opnieuw hoeft te raden.

1. **De knop.** Zie §3. Eén `.btn-hero` voor de hero, de sluitende sectie, de
   GitHub-pagina en elke pagina-actie; `btn-outline` blijft voor de kleine
   secundaire knop. De README-afbeeldingen tekenen dezelfde 72 px-pil (dat deden ze
   niet: ze stonden op 46 px/13 px, een oudere spec dan de pagina).
2. **Het zoekvenster** (`⌘K`). Het paneel hing aan de bovenkant van het scherm en
   kwam op een telefoon onder de header terecht; de placeholder liep achter de
   verzendknop langs en brak af. Nu: gecentreerd op de viewport, `max-w-[46rem]`,
   een marge van 1 rem rondom, het veld met `flex-1` zodat de placeholder nooit
   onder de knop schuift, een ronde azure disc als verzendknop en een blur van
   10 px over de pagina erachter (het ontwerp gebruikt `backdrop-blur`).
3. **Het mobiele menu.** Was een witte lade met een mono-titel; het ontwerp maakt
   er een donkere plaat van, dezelfde als de footer. Nu: donkere plaat, het merk
   bovenaan, "Direct naar" in twee kolommen met de chevron op één lijn, de groepen
   eronder (patiënt / academie / meer), en de meta-rij NVNG · EANM · Privacy
   onderaan. De chevron staat bij elke regel op dezelfde x, wat in het ontwerp de
   reden is dat de kolom rustig leest.
4. **Het beveiligingscentrum.** De kop had een leeg vlak boven de titel en de
   tegels stonden niet op één lijn; de donkere kaart was onderaan afgekapt. Nu
   staat de app-tegel (48/56 px, `rounded-2xl`, azure vlak, schild) naast de titel
   op dezelfde basislijn, hebben de drie platen de radius en marge van het ontwerp
   (2,5rem, 32 px), en zit de statusregel met een hairline en `mt-auto` aan de
   onderkant van elke plaat vast in plaats van los in het wit te zweven.
5. **De header.** Het schild werd groen op `/beveiliging`; het ontwerp maakt het
   icoon van de huidige pagina alleen *donkerder*. Dat is nu `.circle-btn-active`
   (wash + bijna-zwart glyph) met `aria-current="page"`, en de vier iconen zijn
   40 px met een 20 px glyph zoals in het ontwerp. Vanaf 640 px stond de
   zoekknop met label en `⌘K`-toets de header te breed te maken; het label
   verschijnt nu pas vanaf `md`.

6. **De footer** kreeg de bronnenrij uit het ontwerp (NVNG · EANM · Privacy)
   onder de tellingen. Het is de enige plek waar de site een externe organisatie
   bij naam noemt, en het zijn precies de twee wier richtlijnen de inhoud volgt;
   alle andere bronnen staan per pagina in `src/content/sources.ts`.
7. **De GitHub-pagina** (`/over/github`). De cijfers op die pagina waren met de
   hand getypt — "33 van 33 action-references" — en er zijn er 39 in 10 workflows.
   Ze komen nu uit `src/content/repo.ts`, en `tests/github.test.ts` leidt ze opnieuw
   af uit de workflowbestanden, telt de `pull_request_target`-triggers en faalt op
   een letterlijk getal in de JSX. De twee koppen tellen hun eigen afwegingen
   ("{n} afwegingen, in {m} groepen") in plaats van "elf" en "drie" te beweren, en
   de knoppen op de donkere plaat zijn dezelfde `.btn-hero-on-plate` /
   `.btn-hero-ghost-on-plate` als in de sluitende sectie.

## 5c. De vierde pas: een pagina die over zichzelf meet

De GitHub-pagina vertelde wat er *niet* aan stond. Wat er niet op stond, was wat de
repo kost — en dat is precies waar GitHub over mailt. De nieuwe sectie
(`#minuten`, tussen "Bewust uit" en de donkere plaat) laat het gemeten verbruik
zien: per workflow het aantal jobs, de reële looptijd en de gefactureerde minuten,
met de meetperiode en het aantal runs erbij.

Drie ontwerpkeuzes die geen van drieën uit het ontwerp komen, omdat het ontwerp
geen dashboard heeft:

1. **De tabel is een tabel.** Dit is een van de weinige plekken waar een echte
   `<table>` klopt: rijen die je vergelijkt op dezelfde as. `caption` is
   `sr-only` en zegt de periode, `th scope="row"` staat op de workflow, en de
   getallen zijn `font-mono tabular-nums` — mono is hier voor meten, niet voor
   stijl. De balk per rij is relatief ten opzichte van de grootste, zoals de
   gewichtsbalken op `/status`; de percentages zijn van het totaal.
2. **Twee kolommen die niet gelijk zijn, en dat blijft zichtbaar.** "Reëel" en
   "Gefactureerd" verschillen omdat GitHub per job naar boven afrondt. Dat verschil
   verbergen zou het enige interessante feit van de tabel wegnemen: `pr-guard`
   draait 10 minuten en kost 91. De toelichting eronder rekent dat ene geval voor.
3. **De eerlijke duiding is een eigen plaat, geen voetnoot.** Rechts naast de
   duurste jobs staat wat de waarschuwing werkelijk telt. Niet een bedrag: de
   standaard runners in een publieke repo zijn gratis en trekken **niets** af van
   het tegoed, dus elke vermenigvuldiging met een minuuttarief is rekenen met een
   prijs die niet in rekening wordt gebracht. Wat er staat is de correctie zelf —
   welke runners deze repo gebruikt, dat daarvan niets in het tegoed valt, en dat
   deze pagina niet kan zien waar de 1.804 wél vandaan komt (opslag, of een andere
   repository). De verbruiks-API is niet leesbaar met het token van de repo; gokken
   zou hier hetzelfde zijn als een getal verzinnen.

   Een eerdere versie van deze sectie deed dat wél: 1.804 × $0,006 ≈ $10,82 van
   $12. Dat is de fout die `tests/github.test.ts` nu afvangt (`$`-bedragen,
   `× $` en `≈ $` zijn verboden op de pagina). De regel eronder blijft staan en is
   de enige die een bedrag noemt: *larger runners* worden in een publieke repo
   wél gefactureerd, en die gebruikt deze repo niet.

De cijfers staan in `ACTIONS_USAGE` in `src/content/github.ts` en niet in de JSX;
`tests/github.test.ts` controleert dat elke rij een bestaande workflow noemt, dat
de rijen optellen tot het totaal, dat gefactureerd nooit onder reëel zakt en dat de
pagina geen tweede kopie van een getal bevat. Wat een test *niet* kan: de meting
herhalen. Daarom staat de periode erop en niet een maandcijfer — vijf drukke dagen
zijn geen rustige maand, en de pagina beweert dat ook niet.

De twee meetbadges in de README zijn in dezelfde pas gerepareerd. Ze stonden op
396 tests in 28 suites en 106 kB, en klopten geen van tweeën meer. De eerste lading
wordt nu door `scripts/update-readme.mjs` uit de build herrekend (dezelfde vier
bestanden als `check-budget.mjs` telt), en de testbadge heeft een guard in
`tests/github.test.ts` die het aantal testbestanden vergelijkt — een script kan zijn
eigen toekomstige testaantal niet kennen, een test kan wel zien hoeveel suite-bestanden
er zijn. De badges "TypeScript 5.9" (5.9.3 geïnstalleerd), "Vite 8", "React 18" en
"Tailwind 3" klopten al.

## 5d. De maan terug in de header

Het ontwerp heeft vier iconen in de header: schild, maan, vergrootglas, menu. In
§3b is de maan vervangen door een paneel met vijf instellingen — terecht, want
`filter: grayscale(1.25)` is geen contrastmodus. Maar het *icoon* dat naar dat
paneel leidde werd een schuifjes (`SlidersHorizontal`), en dat is een tweede
afwijking die niets oploste: een schuifjes-icoon zegt niemand "thema".

Nu staat de maan er weer, en doet hij wat het ontwerp bedoelde:

| Actie | Wat er gebeurt |
| --- | --- |
| klik | licht ↔ donker, als expliciete en bewaarde voorkeur |
| lange druk / rechtsklik | het volledige paneel met de vijf instellingen |
| menu → Instellingen | hetzelfde paneel, met `Settings2` als icoon |

De eerste klik gaat naar `light` of `dark`, niet terug naar `auto`: een lezer die
nooit heeft gekozen heeft geen `auto` om zich te herinneren, en `auto` blijft de
standaard tot de eerste druk. `aria-pressed` zegt de staat, het label zegt zowel
wat de knop nu doet als waar de rest zit.

De tekening in `docs/assets/mobile-home.png` had het schuifjes-icoon — daar was de
afbeelding eerlijker dan de pagina. Ze tekent nu een sikkel, opgebouwd als het
verschil van twee cirkels (de punten van de buitenste die buiten de binnenste
vallen, en omgekeerd), niet als een gevulde schijf met een gat: dat werd een klodder
naast drie lijniconen, en een naïeve uitsparing werd door de ring weer dichtgeverfd.

## 6. Wat er nog openstaat

De eerste pas zette de tokens, het logo, de header, de hero, de knoppen, de kaarten,
de page header, de reveal en de grafiek. De tweede pas (deze) sloot de vier punten
die daar nog stonden:

1. **De homepage verder dan de hero** — gedaan. `Philosophy` is het filosofie-blok
   uit het ontwerp (één brede plaat, statement links, vier tegels rechts), maar met
   de tellingen als bewijs in plaats van de claim "Medisch Expertise Centrum". De
   vier tegels zijn dezelfde vier domeinen als in het ontwerp (fysiologie, zorg,
   onderwijs, zorgvuldigheid) met een regel uitleg erbij; de rechterkolom verspringt
   zoals in het ontwerp.
   Het **nieuwsraster** is overgenomen als vorm, niet als inhoud: vier witte kaarten
   in een rij met het label linksboven en de datum rechtsboven, gevuld uit `UPDATES`
   in plaats van de verzonnen EANM/NVNG-berichten van het ontwerp. Een kaart zonder
   bron en datum zou hier een claim zijn.
   De **volgorde** volgt het ontwerp: plaat direct onder de hero, en de cijferstrip
   (`TrustBar`) sluit de pagina vóór de call to action in plaats van erboven. Boven
   de plaat herhaalde de strip de drie getallen die de plaat al noemt.
2. **De footer** — gedaan. Donkere plaat (`ink-950`), merk + één zin, de drie
   tellingen, de drie linkgroepen en de disclaimer; geen mono-labels meer.
3. **De donkere secties** — gedaan. `TheranosticsFeature`, `ClosingCta` en
   `BiodistributionTeaser` gebruiken nu dezelfde micro-typografie als de rest
   (`.kicker-on-dark`, display voor getallen) in plaats van mono-labels, en de
   laagste tekstcontrasten zijn van `white/25`–`white/35` naar `white/40`–`white/45`
   gebracht. `white/35` op `ink-950` is 4,2:1 — net onder AA voor 12 px.
   Op de biodistributiekaart zelf is de legenda nog mono: daar zijn het getallen.
4. **De instrumentbalk op `/biodistributie`** — de grafiek is azuur, de chrome
   eromheen volgt nu dezelfde typografie; de legenda blijft mono omdat elke regel
   een meetwaarde is.

Daarmee is het ontwerp uitgewerkt. Wat er nog open staat is geen ontwerp meer maar
onderhoud: nieuwe onderzoeken toevoegen via hetzelfde schema, en de medische
redactiedatum bijwerken (`SITE.contentReviewed`).

## 6b. De tweede as: orgaanstelsel

Het ontwerp catalogueert op orgaanstelsel (9 categorieën); deze repo deed dat al op
aanleiding (9 categorieën), maar met andere grenzen. In plaats van het ene door het
andere te vervangen, heeft elk onderzoek nu **beide**: `category` (waarvoor is het
aangevraagd) en `system` (waar zit het). `/onderzoeken` toont twee filterrijen, en
de tellingen per rij worden berekend *binnen* de andere rij, zodat een tab nooit
"6" zegt en vier resultaten toont.

De asymmetrie is de bedoeling: een DOPA PET/CT is een oncologische aanvraag bij een
endocrien probleem, en een bijschildklier-SPECT/CT is een endocriene aanvraag in de
hals. Wie alleen op aanvraag filtert, mist de patiënt die op orgaan zoekt.

## 6c. Twee invoervelden die geen som zijn

`uptake` + `duration` beschrijft één bezoek: wachten, dan scannen. Zeven
onderzoeken in de uitgebreide catalogus zijn dat niet — een SeHCAT-onderzoek is twee
bezoeken een week uit elkaar, een GFR-bepaling twee bloedafnames. Voor die staat de
bezoektijd expliciet in de content (`Procedure.visit`) en rekent de pagina niets
meer uit: de oude som gaf "21 uur ter plekke" voor de MIBG-scan. Dezelfde gegevens
bepalen of er een tijdlijn is: zonder één aankomstmoment geen klok.

## 7. Controleren

```bash
node scripts/contrast.mjs        # AA in licht én donker, tekst op elke ondergrond
npm run check:a11y              # 129 pagina's, 3320 checks
npm run check:css               # elk klasse-token bestaat in de build
npm run check:budget            # eerste lading onder 120 kB gzip
npm run assets                  # favicon, PWA-iconen, README-logo, social card
npm run screenshots:check       # README-beelden en de tour tegen de content
```

Er is in deze omgeving **geen browser**: Playwright kan zijn Chromium niet
downloaden. Visuele controle gebeurt via `resvg` op de losse SVG's (logo, iconen,
kaart), en sinds de README-renderer ook op hele pagina's: `scripts/lib/site-render.mjs`
tekent dezelfde lay-out uit dezelfde tokens (zie `docs/readme-beelden.md`). Dat is
geen browser — het is een tekening die je met het ontwerp kunt vergelijken, en het
is de enige reden dat de beelden in de README niet meer verouderen. Beweer hier geen
visuele controle die niet is gedaan.
