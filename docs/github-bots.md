# Welke bots deze repo nog zou kunnen gebruiken

De vraag was: "nog leuke Bots". Dit is het eerlijke antwoord in vier categorieën, met
per bot wat hij oplost, wat hij kost en of hij hier iets toevoegt. De regel die alles
bepaalt staat in `docs/repo-settings.md`: **een bot mag nooit klinische tekst
wijzigen, nooit zijn eigen PR mergen en nooit iets beweren wat niet gemeten is.**

Wat er al draait: Dependabot (npm, actions, docker), `maintenance` (audit, refresh,
content-leeftijd), `screenshots` (beelden + tour), `pr-guard` (dependency review,
labels), `lighthouse` (wekelijks), `links`, `docker`, `scorecard`, `zizmor`,
`actionlint`.

## 1. Toegevoegd in deze PR: de visuele-diff-comment

`ci.yml`-varianten van dit idee bestaan veel (`chromatic`, `percy`), en ze zijn hier
allemaal te zwaar: ze willen een browser en een hosted service. Wat het probleem
werkelijk is, is smaller — een PR die de content raakt verandert een PNG, en in een
binaire diff ziet een reviewer niet *welke pagina* is verschoven.

Daarom doet `screenshots.yml` het zelf: `render-readme.mjs --check --report` schrijft
welke bestanden verouderd zijn, en de `comment`-job zet dat als één (steeds
bijgewerkte) comment op de PR. Geen service, geen token met meer rechten dan
`pull-requests: write`, en de comment zegt ook wat hij niet weet: of het beeld er
beter uitziet.

## 2. Wel doen, maar niet nu

| Bot | Wat het oplost | Waarom niet meteen |
| --- | --- | --- |
| **Lighthouse-comment op PR's** | Nu draait Lighthouse wekelijks op `main`; een regressie wordt dus pas na de merge gezien. Een comment met de drie scores per PR is de goedkoopste vorm van "meten in de PR". | Het vereist een browser in de PR-pijplijn (±2 min per run) en `lighthouse.yml` is daar bewust *niet* op elke push gezet. Alternatief dat niets kost: `check:budget` faalt al op de eerste lading, en dat is de maat die dit project stuurt. **Wanneer:** zodra een PR-wekelijks gat echt een regressie laat doorlopen. |
| **`release-drafter`** | Houdt release notes bij uit de PR-titels. | Er is nog geen release, en de repo heeft al `docs/release-notes-2.0.0.md` in dezelfde stijl geschreven. Een bot die notes schrijft zonder de afwegingen erbij is hier minder waard dan de handgeschreven versie. **Wanneer:** vanaf de tweede release, samen met immutable releases en tag-rulesets. |
| **Een link-check met retry-comment** | `links.yml` faalt nu op een dode link zonder te zeggen welke pagina hem bevat. | Lychee print dat al in het log; een comment zou alleen het lezen makkelijker maken. **Wanneer:** als een link-breuk vaker dan één keer per kwartaal voorkomt. |

## 3. Bewust niet

| Bot | Waarom niet |
| --- | --- |
| **`actions/stale`** | De issue-formulieren zijn de intake voor **medische correcties**. Een correctie die na 30 dagen stil wordt gesloten is een veiligheidsprobleem, geen huishoudkwestie. Een bot die "geen reactie" als "opgelost" leest, hoort niet in een repo met doses en leefregels. |
| **Een welkomstbot** (`first-interaction`, `welcome`) | Bij één beheerder en een handvol PR's is een automatische begroeting een lege formaliteit. `CONTRIBUTING.md` doet het werk; `good first issue`-labels zijn nuttiger dan een comment. |
| **`auto-merge` / `merge-on-green`** | De repo heeft bewust geen auto-merge: een foto, een dosis of een leefregel moet iemand hebben gezien. Zie `pr-guard.yml`. |
| **`create-pull-request` van derden** | De refresh-jobs gebruiken `git` + `gh` met het eigen token. Een extra action erbij is een extra ding om te pinnen, voor Functionaliteit die `gh` al heeft. |
| **Spellingsbot op de content** | `dictionary-nl` + `nspell` zou kunnen, maar medische terminologie (SeHCAT, 177Lu-PSMA, eGFR) staat niet in een woordenboek; de bot zou vooral ruis geven en de menselijke review van klinische tekst verdringen. `check:copy` vangt de fouten die wél objectief zijn (komma's, eenheden, lekwaarden). |
| **`all-contributors`** | Schrijft badges in de README voor bijdragen die Git al vastlegt. |
| **Een "AI review"-bot** | Kan geen dosis controleren en geen bron beoordelen, en suggereert met veel vertrouwen dingen die er plausibel uitzien. Precies de verkeerde faalmodus voor deze inhoud. |

## 4. De goedkoopste winst die geen bot is

Vijf dingen die nu al meer opleveren dan een extra workflow:

1. **Branch protection met de checknamen uit `docs/repo-settings.md`** — inclusief
   `images match the content`. Zonder die regel kan een PR met verouderde beelden
   alsnog landen.
2. ***Allow GitHub Actions to create and approve pull requests*** aanzetten, anders
   kan de refresh-job zijn branch pushen maar geen PR openen (hij waarschuwt dan).
3. **Immutable releases + tag-ruleset** vóór de eerste `gh release create`; dat is
   met terugwerkende kracht niet meer te repareren.
4. **`maintenance` één keer met de hand draaien** na een release, zodat de
   content-leeftijd en de afgeleide bestanden meteen kloppen.
5. **De issue-formulieren een `severity`-veld geven** (onjuist/onveilig/onduidelijk).
   Een mens trieert dan op risico in plaats van op datum — wat een stale-bot nooit
   kan vervangen.
