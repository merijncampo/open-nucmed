# AI-hulpmiddelen en self-hosting

OpenNucMed is een statische site. De hulpmiddelen hieronder zijn bedoeld voor
onderhoud, documentatie of een aparte privéserver; ze voegen geen AI-backend,
accounts, cookies of trackers aan de publieke site toe. Een tool installeren is
niet hetzelfde als hem veilig aansluiten op een agent, een website of een NAS.

## Wat zit in dit project?

### Playwright: browsercontroles

`@playwright/test` is een ontwikkelafhankelijkheid. De controles in `e2e/` testen
onder meer zoeken, navigatie, thema en lokaal bewaarde checklist- en quizvoortgang
in Chromium, met desktop- en mobiele viewport. Die laatste is emulatie, geen
test op een echte iPhone of in Safari. Ze starten hun eigen tijdelijke server en
draaien **niet automatisch op GitHub**. Ze vervangen geen medische,
toegankelijkheids- of beveiligingscontrole.

```sh
npm ci
npx playwright install chromium
npm run test:browser
# Ook mogelijk: eerst de productieversie bouwen en daarmee testen
npm run build
PLAYWRIGHT_USE_DIST=1 npm run test:browser
```

Linux kan extra browserbibliotheken nodig hebben; zie de [installatie-instructies
van Playwright](https://playwright.dev/docs/intro). Voor een eigen, compatibele
browser kan `PLAYWRIGHT_CHROMIUM_EXECUTABLE` het pad aanwijzen. Traces na een
fout kunnen inhoud bevatten en horen niet in Git: `test-results/` en
`playwright-report/` staan in `.gitignore`.

### Claude SEO: audit en wegwijzer

De deterministische `page_checks.py` van
[Claude SEO v3.0.0](https://github.com/AgriciDaniel/claude-seo) is offline op
alle 129 gebouwde HTML-bestanden geprobeerd. De tool meldt drie keer `noindex`
(404, zoeken en status) en een afwijkende canonical op de 404-pagina. Die
noindex-instellingen zijn bewust; beoordeel ook de canonical in die context.
Daarnaast zijn er onder meer heuristische opmerkingen over titellengtes en
inhoud. Dit zijn aandachtspunten, geen automatische fouten of zoekmachineregels.
HTTP-headers, zoekresultaten en live indexering zijn niet beoordeeld. Er is geen
betaalde SEO-dienst geactiveerd en er worden geen medische teksten gewijzigd.

Herhaal de vrijblijvende bestandscontrole met een apart, vertrouwd exemplaar van
Claude SEO v3.0.0 en Python-afhankelijkheden `beautifulsoup4`, `requests` en
`lxml` in een virtuele omgeving. Het script doet zelf geen netwerkverzoeken en
faalt niet op inhoudelijke bevindingen:

```sh
npm run build
python scripts/claude-seo-offline.py --seo-scripts /pad/naar/claude-seo/scripts
# Voor een andere build-origin: voeg --base-url https://voorbeeld.nl toe.
```

Beoordeel auditadviezen inhoudelijk; meer AI-vindbaarheid is geen reden om
medische inhoud automatisch te genereren.

De build maakt nu `/llms.txt`: een beknopte wegwijzer met links naar de site en
het medische voorbehoud. De links gebruiken `SITE_URL`, ook bij self-hosting, en
worden op bestaande indexeerbare routes getest. Dit bestand garandeert geen
indexering of betere ranking en vervangt de sitemap, bronvermelding of redactie
niet. De inhoud wordt samen met de sitemap gegenereerd.

### Archify: architectuur

`docs/architecture/opennucmed.architecture.json` is de bron voor een eenvoudig
architectuurdiagram. Het beschrijft de weg van broncode via de statische build
en hosting naar de browser. De bron is lokaal met
[Archify v3.3.5](https://github.com/tt-a1i/archify) gevalideerd en gerenderd;
Archify is niet als runtime-afhankelijkheid geïnstalleerd. Met een apart,
vertrouwd exemplaar van die versie kun je het diagram opnieuw renderen:

```sh
ARCHIFY_UPDATE_CHECK_DISABLED=1 node /pad/naar/archify/archify/bin/archify.mjs \
  render architecture docs/architecture/opennucmed.architecture.json opennucmed.html
```

De HTML is een optionele interne visualisatie; controleer actualiteit,
toegankelijkheid en inhoud voordat je haar aan bezoekers aanbiedt.

### Frontend Design: ontwerpaanwijzingen

De [Frontend Design-skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design)
staat met de eigen Apache-2.0-licentie in `.claude/skills/frontend-design/`,
afkomstig van commit `c82f95bc9d46711013adb11f692bcd915f559ce0`. Claude Code kan
projectskills herkennen; of een andere client dat doet is afhankelijk van de
client en hier niet getest. Het is geen automatische ontwerpwijziging of
kwaliteitsgarantie. De opdracht van de gebruiker, bestaande ontwerptokens,
toegankelijkheid en medische juistheid gaan voor algemene skillaanwijzingen.

## Apart te onderzoeken: geen actieve koppeling

| Tool | Mogelijke toepassing | Status en aandachtspunt |
| --- | --- | --- |
| [Open Design](https://github.com/nexu-io/open-design) | Prototypes en presentaties | Niet geïnstalleerd; privacy-instellingen en menselijke controle van afbeeldingen zijn nodig. |
| [Coolify](https://github.com/coollabsio/coolify) | Beheer en uitrol op een eigen server | Niet geïnstalleerd; heeft verregaande serverrechten. De bestaande Docker-deploy werkt zonder Coolify. |
| [Paperclip](https://github.com/paperclipai/paperclip) | Interne agenttaken beheren | Niet geïnstalleerd; vraagt een eigen server en zorgvuldige rechten. |
| [OmniRoute](https://github.com/cheaper-inference/OmniRoute) | Routeren tussen AI-providers | Niet gekoppeld; prompts kunnen bij andere aanbieders terechtkomen en fallback kan kosten veroorzaken. |
| [Headroom](https://github.com/headroomlabs-ai/headroom) | Context comprimeren | Niet gekoppeld; eerder startte een offline bibliotheekproef, zonder meetbare besparing. Compressie kan informatie weglaten. |
| [MemPalace](https://github.com/MemPalace/mempalace) | Privé projectgeheugen | Niet gekoppeld; eerder is alleen het starten van de CLI getest, niet opslaan en terugzoeken. |
| [Maxun](https://github.com/getmaxun/maxun) | Bronnen monitoren of data verzamelen | Niet geïnstalleerd; controleer toestemming, gebruiksvoorwaarden, privacy en de AGPL-licentie. |
| [Browser Use](https://github.com/browser-use/browser-use) | Agentgestuurde browsertaken | Niet geïnstalleerd; model- of clouddiensten kunnen geld kosten. Voorkom autonome acties met gevoelige gegevens. |
| [Langflow](https://github.com/langflow-ai/langflow) | Visuele AI-workflows | Niet geïnstalleerd; een aparte server met sterke toegangsbeveiliging en modelkeuze is nodig. |
| [Stirling PDF](https://github.com/Stirling-Tools/Stirling-PDF) | Privé PDF-bewerking en OCR | Niet geïnstalleerd; controleer versie, licentie, authenticatie en gegevensopslag. |
| [Dify](https://github.com/langgenius/dify) | AI-apps en documentzoeking | Niet geïnstalleerd; overlapt deels met Langflow, heeft servercapaciteit nodig en een licentie met aanvullende voorwaarden. |

Geen van deze diensten is in de sandbox of op de NAS als werkende installatie
bevestigd. De sandbox heeft geen Docker en geen directe toegang tot de NAS.
Gebruik geen echte patiëntgegevens, transcripties, inloggegevens of API-sleutels
voor een proef. Maak geen betaalde modelprovider of automatische fallback actief
zonder de kosten, gegevensverwerking en toegangsrechten apart te beoordelen.

## Op de Ugreen NAS

Voor installatie zijn het exacte model, beschikbare RAM, CPU-architectuur,
UGOS- en Docker/Compose-versie nodig. Controleer eerst back-ups en vrije ruimte.
Gebruik een privé netwerk of VPN, sterke authenticatie, updates en gescheiden
volumes; stel beheerderspanelen niet zomaar publiek beschikbaar. Zet niet alle
zware diensten tegelijk aan: test per dienst capaciteit en herstel. Volg voor de
statische site de bestaande handleiding [deploy-docker.md](deploy-docker.md).

GitHub rekent geen Actions-minuten voor standaard GitHub-hosted runners in een
publieke repository; grotere runners en andere diensten kunnen kosten hebben.
Een eigen NAS heeft stroom- en onderhoudskosten. Er zijn voor deze hulpmiddelen
géén extra GitHub Actions-workflows toegevoegd.
