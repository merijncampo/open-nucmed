# GitHub-instellingen die de API hier niet kan zetten

Het token in deze omgeving heeft geen rechten op de repo-instellingen (`gh repo edit` geeft 403),
dus dit zijn de velden die je met de hand instelt. Het zijn precies de dingen die een bezoeker
als eerste ziet.

## About (rechterkolom op de repo-pagina)

**Description** (plakken in *Settings → General → Description*):

```text
Open-source, vendor-neutral knowledge platform for nuclear medicine: 35 procedure explainers,
8 radionuclide therapies, 13 isotopes, 18 synthetic PET/CT cases. Static React + Vite, WCAG 2.2 AA,
no cookies, no trackers, no backend.
```

**Website:** `https://open-nucmed.org`

**Topics** (Settings → General → Topics, of `gh repo edit --add-topic`):

```text
nuclear-medicine, nuclear-medicine-education, patient-information, patient-education,
medical-education, radiology, pet-ct, spect-ct, radionuclide-therapy, theranostics,
medical-physics, healthcare, static-site, react, typescript, vite, tailwindcss,
accessibility, wcag, dutch
```

## Social preview

*Settings → General → Social preview → Upload an image* → `docs/social-preview.png`
(1200 × 630, gegenereerd door `npm run assets`). Zonder upload kiest GitHub een willekeurig
stuk pagina-html als kaart; met deze afbeelding ziet elke gedeelde link er hetzelfde uit als de
site.

## Overige schakelaars

| Instelling | Waar | Waarde | Waarom |
| --- | --- | --- | --- |
| Issues | Settings → General → Features | aan | de issue-formulieren zijn de intake voor medische correcties |
| Discussions | idem | optioneel | pas zinvol vanaf een paar actieve bijdragers |
| Wiki | idem | uit | één bron van waarheid: de repo |
| Automatically delete head branches | idem → Pull requests | aan | houdt de branchlijst schoon na een merge |
| Private vulnerability reporting | Settings → Security | aan | `SECURITY.md` verwijst ernaar |
| Dependabot alerts + security updates | Settings → Security | aan | `dependabot.yml` bestaat al |
| Dependabot *grouped security updates* | Settings → Security → Dependabot | aan | bundelt securityfixes per ecosysteem in één PR |
| Branch protection op `main` | Settings → Rules → Rulesets → **main: groen alleen** → Edit | vereis `build · a11y · …` en `images match the content`; zie de tabel hierboven | dan kan er geen niet-groene commit landen — en geen PR met verouderde README-beelden. **Aangezet op 11 december**; de oudere ruleset `Protect main` dekt alleen verwijderen en force-pushen |
| Actions → *Allow all actions* | Settings → Actions → General | standaard | alle workflows zijn gepind op een commit-hash, dus een tag-hijack levert niets op |
| Actions → *Allow GitHub Actions to create and approve pull requests* | Settings → Actions → General → Workflow permissions | **aan** | zonder dit vinkje pusht de refresh-bot zijn branch wél, maar kan hij geen PR openen; de job meldt dat dan als waarschuwing in plaats van te falen |

## Branch protection: welke checks je aanvinkt

De lijst met checknamen is niet cosmetisch: een **verplichte check die op een PR nooit
verschijnt**, houdt die PR tegen met "Expected — waiting for status to be reported".
Daarom staat hierbij hoe vaak de check draait.

| Checknaam (zoals in de PR te zien) | Draait op | Verplicht? |
| --- | --- | --- |
| `build · a11y · budget · copy · verify · security · content · smoke` | elke PR | **ja** — dit is de kwaliteitspoort |
| `images match the content` | elke PR (bewust zonder padfilter) | **ja** — anders landt een verouderd beeld |
| `lint workflows` | elke PR die `.github/**` raakt | nee — zou elke andere PR blokkeren |
| `audit workflows` (zizmor) | elke PR die `.github/**` raakt | nee, om dezelfde reden |
| `dependency review` | elke PR, behalve van een bot | nee — de job wordt overgeslagen als de dependency graph uit staat; een verplichte check die "skipped" is, blokkeert |
| `external links` | alleen PR's die `README.md`, `sources.ts`, `library.ts` of `.lychee.toml` raken | nee |
| `lighthouse · accessibility · budgets` | wekelijks + handmatig, **niet** op PR's | nee — een verplichte check die niet op PR's draait bestaat niet op een PR |
| `say which image is stale` | PR's uit deze repo, als de beelden verouderd zijn | nee — dat is een comment, geen poort |
| `refresh branch` | alleen op `main` / handmatig | nee |
| `OpenSSF Scorecard` | wekelijks / op push naar `main` | nee |

Vuistregel: **verplicht alleen wat op élke PR verschijnt en altijd een conclusie geeft.**
Alles met een padfilter, een `if:` of een schema hoort er niet bij.

### Waar het vinkje staat (rulesets)

Er staan nu **twee** rulesets op `main`:

| Ruleset | Regels | Bypass |
| --- | --- | --- |
| `Protect main` (sinds 19 nov) | `deletion`, `non_fast_forward` | rol *Repository admin*, always |
| `main: groen alleen` (sinds 11 dec) | `deletion`, `non_fast_forward`, `pull_request` (0 approvals, stale reviews dismissen), `required_status_checks` (`strict`) | **geen** — geldt ook voor de beheerder |

De tweede is degene die de checks afdwingt. `Protect main` is nu dubbel op
`deletion` en `non_fast_forward`; laten staan kan geen kwaad (regels stapelen en de
meest restrictieve wint), maar opruimen mag: `gh api -X DELETE
repos/{owner}/{repo}/rulesets/27678075`.

Wie de statuschecks wil wijzigen, opent de tweede:

`Settings → Rules → Rulesets → main: groen alleen` → **Edit**

In de editor is "Require status checks to pass" een **eigen regel in de lijst**, geen
onderdeel van "Require a pull request before merging". Op een smal scherm staat hij
onder de vouw; de volgorde is: *Restrict deletions*, *Require linear history*,
*Require deployments*, **Require status checks to pass**, *Require code scanning*,
*Require code quality*, *Block force pushes*, *Require signed commits* …

- **Require a pull request before merging** → *Required approvals* = **0**.
  GitHub laat je je eigen PR niet goedkeuren; met 1 approval kun je je eigen werk
  nooit meer mergen.
- **Require status checks to pass** → **Add checks** → zoek op naam. De lijst toont
  alleen checks die de afgelopen week op een PR gerapporteerd zijn, dus:
  `build · a11y · budget · copy · verify · security · content · smoke` en
  `images match the content`.
- *Require branches to be up to date before merging*: **aan**.
- **Bypass list** (onderaan): **leeg**. Dat is een bewuste keuze en hij is te
  controleren: `current_user_can_bypass` staat op `never`, dus ook een beheerder
  moet door de checks heen. De prijs: een vastgelopen check blokkeert iedereen.
  Twee knoppen om dat te doorbreken, in deze volgorde:
  1. **Re-run failed jobs** op de gefaalde run (meestal genoeg: een netwerkstoring).
  2. De ruleset tijdelijk op *Disabled* zetten, mergen, en weer op *Active*.
     Zet hem daarna terug — de instelling is de poort, niet een formaliteit.

## Workflows die na de eerste push verschijnen

Zes workflows draaien op `main`: `build` (de kwaliteitspoort), `lighthouse` (a11y- en
performancebudget), `zizmor` (audit van de workflows zelf), `scorecard` (OpenSSF, wekelijks),
`maintenance` (dependency-audit + het verversen van afgeleide bestanden) en `screenshots` (de
README-beelden en de tour tegen de content aanhouden, op een PR melden welk beeld verouderd is,
en op `main` een refresh-PR openen). De eerste drie hebben een
check met een vaste naam; die namen gebruik je bij *Require status checks to pass*:

```text
build · a11y · budget · copy · verify · security · content · smoke
images match the content
```

Die twee zijn de enige die op elke PR verschijnen. `lighthouse` draait wekelijks en
niet op PR's — hem als verplichte check opnemen betekent dat geen enkele PR ooit
groen wordt. `audit workflows` en `lint workflows` draaien alleen als een PR
`.github/**` raakt; verplicht maken blokkeert elke andere PR. `scorecard` schrijft
alleen naar de Security-tab.

## Release

Een release is zichtbaar op de repo-pagina en telt als publieke activiteit:

```bash
gh release create v2.0.0 --title "OpenNucMed 2.0.0" --notes-file docs/release-notes-2.0.0.md
```

## Wat er bewust *niet* is aangezet

De leesbare versie van deze tabel staat op **`/over/github`** (bron:
`src/content/github.ts`). Wijzig een afweging daar, niet hier — of in beide, maar
dan in dezelfde PR: de pagina is wat een bezoeker leest, dit bestand is wat je naast
het instellingenscherm legt.

Deze repo heeft één beheerder, kleine PR's en een publieke statische site. Dat
maakt een aantal GitHub-functies die in 2025–2026 zijn uitgebracht technisch
mogelijk maar hier niet de moeite waard. Ze staan hier zodat de afweging
navolgbaar is en niet elk half jaar opnieuw wordt gemaakt.

| Functie | Waarom niet | Wanneer wél |
| --- | --- | --- |
| **Merge queue** | De queue lost één probleem op: twee PR's die elk groen zijn en samen breken. Met één ontwikkelaar en PR's die op elkaar volgen is dat probleem er niet, en de queue voegt een wachttijd toe aan elke merge. | Zodra er twee of meer mensen parallel aan `main` werken. Aandachtspunt: de queue draait je workflows op een `gh-readonly-queue/…`-ref, dus `on: push: branches: [main]` dekt die run niet af. |
| **Workflow-lockfiles** (`.github/workflows/actions.lock`, `gh actions-lock`) | Nog in preview. Elke action-reference staat al op een volledige commit-SHA met een versiecomment (39 in 10 workflows; het aantal staat in `src/content/repo.ts`), wat hetzelfde risico afdekt: een verplaatste tag levert niets op. | Zodra het GA is. Het lost dan een ander probleem op dan pinnen: het controleert ook dat de *transitieve* acties van een action niet zijn veranderd. |
| **Immutable releases** | Instelling, geen workflowregel — en er is nog geen release gepubliceerd. | Direct bij de eerste `gh release create`. Zet hem **vóór** de eerste release aan: een tag die later immutable wordt, is dat niet met terugwerkende kracht. |
| **Rulesets voor tags** | Idem: instelling, en zonder releases is er nog niets te beschermen. | Samen met immutable releases: `v*` alleen aanmaakbaar door een beheerder, niet overschrijfbaar. |
| **`pull_request_target`** | Verboden terrein. Sinds 8 december 2025 draait die trigger altijd in de context van de default branch, en `actions/checkout` (v7+) weigert een fork-merge. Elke PR die repo-rechten nodig heeft, is hier een lek. | Nooit. Een workflow die op een PR reageert, gebruikt `pull_request` met `permissions: contents: read`. |
| **Cache schrijven vanuit een PR** | De TanStack-aanval: een fork-PR die de cache schrijft die de release daarna leest. `docker.yml` zet `cache-to` daarom leeg op een `pull_request`, en `actions/cache/save` draait alleen buiten PR's. | Nooit. Een PR mag lezen, niet schrijven. |

Twee dingen die wél zijn aangezet en die je in de commit-geschiedenis terugvindt:
**attestatie** van het gepubliceerde image (`gh attestation verify` laat een
ziekenhuis controleren wie het bouwde) en **native ARM-runners** in plaats van
QEMU-emulatie. Beide zijn geen sier: de eerste maakt "gebouwd in CI" controleerbaar,
de tweede haalde een job uit zijn tijdslimiet zonder een check te schrappen.
