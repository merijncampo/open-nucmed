# Beveiligingsbeleid

OpenNucMed is een **statische site**: er is geen server, geen database, geen login en er
worden geen cookies gezet. Persoonlijke voorkeuren (checklist, bewaarde casussen) blijven in
`localStorage` van de bezoeker. Dat beperkt de aanvalsvlakte, maar niet tot nul — denk aan
XSS via content, een gecompromitteerde dependency of een verkeerd geconfigureerde host.

## Melden

Meld kwetsbaarheden **niet** in een publiek issue. Gebruik in plaats daarvan:

1. **GitHub private vulnerability reporting** — tab *Security* → *Report a vulnerability*.
   Dat is de voorkeursroute: het rapport blijft privé, ik zie het meteen en we kunnen samen
   een fix voorbereiden.
2. Lukt dat niet, mail dan `redactie@open-nucmed.org` met als onderwerp `SECURITY`.

Wat helpt in je melding: de URL of het bestand, de impact, en een minimale reproductie.
Een proof-of-concept mag, maar richt geen schade aan op de live-site.

## Wat je kunt verwachten

| Fase | Termijn |
| --- | --- |
| Ontvangstbevestiging | 3 werkdagen |
| Eerste inschatting (ernst, plan) | 10 werkdagen |
| Fix of mitigerende maatregel | afhankelijk van ernst; kritiek zo snel mogelijk |
| Publieke vermelding | na de fix, in overleg, met credit als je dat wilt |

Ik vraag geen beloning en geef er geen — dit is een vrijwilligersproject zonder budget.

## In scope

- De site zelf: XSS, open redirects, clickjacking, ontbrekende of te ruime security headers,
  CSP-bypasses, informatielekken via de build.
- De build- en CI-keten: supply-chain-risico's in `package.json`, GitHub Actions.
- Medische inhoud die aantoonbaar **gevaarlijk onjuist** is (verkeerde dosis, verkeerde
  voorbereiding). Dat is geen klassieke kwetsbaarheid, maar wel een veiligheidsprobleem en
  wordt met dezelfde prioriteit behandeld.

## Buiten scope

- De gratis hosting, DNS of TLS-configuratie van derden.
- Ontbrekende "best practice"-headers zonder concreet aanvalsscenario (meld het gerust, maar
  het is geen kwetsbaarheid).
- Geautomatiseerde scanner-output zonder reproductie.
- Social engineering, fysieke toegang, of aanvallen op medewerkers.

## Wat er al is ingebouwd

Deze maatregelen zitten in de repo en worden bij elke build gecontroleerd
(`npm run check:security`, onderdeel van CI):

- **CSP zonder `unsafe-inline` voor scripts of styles.** Er zijn geen inline
  `<script>`/`<style>`-blokken en geen `on*`-handlers; alleen het JSON-LD-data-eiland.
  React zet inline *style-attributen*, vandaar `style-src-attr 'unsafe-inline'`.
- **Geen externe requests.** Geen CDN, geen analytics, geen Google Fonts, geen tile-server —
  alles wordt meegebouwd. `default-src 'self'` is daardoor haalbaar.
- **`frame-ancestors 'none'`** in productie (clickjacking), HSTS met preload, `nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` met alles dicht
  behalve wat nodig is (niets), COOP/CORP.
- **Geen source maps** in de build, dus geen originele broncode in de browser.
- **`npm audit --omit=dev --audit-level=high`** is een CI-stap; Dependabot houdt
  dependencies en Actions-acties bij, met een wachttijd van zeven dagen na een release zodat
  een teruggetrokken of gekaapte publicatie er niet meteen in komt.
- **Alle GitHub Actions op een commit-hash.** Een tag kan verplaatst worden; de hash die hier
  staat niet. `zizmor --pedantic` controleert dat bij elke wijziging aan `.github/`, naast
  template-injection, `pull_request_target` en credential-persistentie.
- **CI met least privilege**: `permissions: contents: read`,
  `persist-credentials: false`, korte timeouts, concurrency-cancel. De enige job met
  schrijfrechten is de refresh-bot, en alleen op de branch die hij zelf aanmaakt.
- **OpenSSF Scorecard** draait wekelijks en publiceert de score in *Security*.
- **Geen secrets in de repo of in de build** — er is niets om te lekken; de `check:security`
  stap faalt als er een credential-achtige string in de bundle opduikt.

## Ondersteunde versies

Alleen de laatste commit op `main` wordt ondersteund. De site is statisch; oude builds
worden niet gepatcht — er is geen productie-instance die oude code blijft serveren.
