# Voortgang kwaliteitsronde OpenNucMed

Bijgewerkt: 2026-12-06. Dit is een werkdocument, geen kwaliteitsverklaring.

## Nulmeting vóór deze ronde

- Gecontroleerde datatellingen: 35 onderzoeken, 8 behandelingen, 6 modules, 38 lessen, 18 casussen en 25 quizvragen. Van de 35 onderzoeken hebben er 0 een `editorial`-record met bronnen of review; dat zegt niets over een eventuele eerdere, elders uitgevoerde beoordeling.
- In geïsoleerde kopie: build geslaagd met 130 prerenderpagina's en 126 indexeerbare exportpagina's; 484 tests geslaagd in 46 bestanden; typecheck, format, bestaande interne `verify`, agentaudit, bundelbudget en statische a11y-check geslaagd. `npm audit --audit-level=moderate` meldde 0 kwetsbaarheden. Er is geen `lint`-script; de externe linkcheck is niet uitgevoerd omdat lychee ontbreekt. De bestaande `verify` is geen complete kwaliteitsgate.
- Eerste lading 112,4 kB gzip; homepage-HTML 433.550 bytes (119.727 gzip); grootste HTML 1.666.350 bytes; samen 10.310.303 bytes voor 130 HTML-bestanden. Statische a11y-check: 130 pagina's, 3169 checks, met canvaswaarschuwingen en zonder volledige contrast- en target-sizecontrole; geen volledige WCAG-audit.
- Geen systematische risicoclassificatie, N0–N4-verdeling of leesniveauverdeling vastgesteld. De aanwezigheid van teksten met dosis- en veiligheidsinformatie maakt een inhoudelijke risicobeoordeling urgent, maar is geen getelde classificatie.
- DNS voor het onderzochte domein resolveerde niet; de Pages-API gaf 404, private vulnerability reporting stond uit en de Actions-permissie-API gaf 403. Dit bewijst niet dat het domein niet bestaat of dat alle instellingen bekend zijn. Geen instellingen gewijzigd.

## P0 — gestart, niet afgerond

Voorbereid voor lokale rapportage, nog niet verbonden met de build of publiek zichtbare pagina's:

- `src/data/editorial-record.schema.json`: voorstel voor een versieerbare recordstructuur; nog niet uitgevoerd met een JSON Schema-validator.
- `src/lib/editorial-quality.ts`: getypeerd model en afzonderlijke beleidscontroles; publicatiemodus signaleert niet-geclassificeerd risico en hoog risico zonder bron. Deze functie valideert **niet** de volledige JSON-structuur en kan niet bewijzen dat een bron of review echt is.
- `tests/editorial-quality.test.ts`: uitsluitend synthetische fixtures; geen echte bronnen, namen, reviews of accorderingen toegevoegd.
- `src/content/editorial-records.ts`, `src/lib/editorial-inventory.ts` en `scripts/report-editorial-inventory.ts`: beperkt register en op aanvraag gegenereerde lokale inventaris met peildatum, bestaande onderzoekmetadata en werkelijke routes. Er worden geen reviewernamen of bronpassages gekopieerd. `docs/redactioneel-reviewprotocol.md` beschrijft menselijke broncontrole en beperkingen.
- `src/content/editorial-claims.ts`, `src/lib/editorial-claims.ts`, `src/data/editorial-claim.schema.json` en `scripts/report-editorial-claims.ts`: beperkt claimregister met voorbereidende controle van tekstlocatie, risico en bronverwijzing. Alleen daadwerkelijk geregistreerde claims worden gecontroleerd; volledigheid, medische juistheid en broninhoud blijven onbekend. Het schema wordt nog niet uitgevoerd.
- `src/lib/editorial-shape.ts` en `tests/editorial-shape.test.ts`: de lokale rapporten weigeren records en claims met ontbrekende, onbekende of verkeerd getypeerde velden voordat semantische controles starten. Tests vergelijken veldnamen en basistypen met de schemastructuur en TypeScript controleert de veldcontracten. Dit is **geen** JSON Schema-validator; voorwaarden, formaten en volledige schemaconformiteit zijn hiermee niet bewezen. Het voorgestelde recordschema is aangevuld met versie, datum en akkoord bij hogere niveaus.
- Bestaande medische teksten, pagina's, exports en workflows zijn niet gewijzigd. Eén bronkoppeling en bijbehorend administratief N1-record zijn toegevoegd; geen reviewers of medische goedkeuringen zijn geregistreerd.

### Controle na deze voorbereidende stap

- In een geïsoleerde kopie met de nieuwe bestanden: 491 tests in 47 bestanden geslaagd; build geslaagd met 130 prerenderpagina's en 126 indexeerbare exportpagina's; volledige formatcontrole geslaagd.
- Na de inventarisstap: 496 tests in 48 bestanden, typecheck en formatcontrole geslaagd. Een geïsoleerde build schreef 130 prerenderpagina’s en 126 indexeerbare exports; de bestaande structurele `verify` controleerde 130 pagina’s. De inventaris geeft parseerbare JSON bij `npm run --silent` en weigert een ongeldige peildatum. Deze resultaten bewijzen niet dat medische inhoud of bronclaims juist zijn. De nieuwe publicatiecontrole is nog niet aangesloten en de complete `verify` is niet gerealiseerd.

### Controle na de claimmodelstap

- 503 tests in 49 bestanden, typecheck en formatcontrole geslaagd. De geïsoleerde build schreef 130 prerenderpagina’s en 126 indexeerbare exports; de bestaande structurele `verify` controleerde 130 pagina’s.
- Bij afronding van de eerdere claimmodelstap meldde `npm run --silent report:claims -- --as-of 2026-12-06` 0 geregistreerde claims. Dat levert 0 gemelde claimproblemen op, maar zegt niets over de volledigheid van de inventaris of de juistheid van de inhoud. De rapportage is geen buildgate en geeft bij claimproblemen een rapport met exitstatus 0; beoordeling van de uitvoer blijft vereist.
- Claimlocaties kunnen alleen naar vooraf toegestane inhoudsvelden wijzen. De controle detecteert een ontbrekend of dubbel tekstfragment en controleert bronreferenties in hetzelfde record, maar een ongewijzigd fragment kan in gewijzigde context staan. Handmatige herbeoordeling blijft nodig.

### Controle na de structuurstap

- 509 tests in 50 bestanden, typecheck en formatcontrole geslaagd. De geïsoleerde build schreef 130 prerenderpagina’s en 126 indexeerbare exports; de bestaande structurele `verify` controleerde 130 pagina’s. De twee optionele rapporten blijven werken met de lege registers.
- Geen JSON Schema-validator was beschikbaar in de bestaande dependencies. Er is geen nieuwe dependency toegevoegd. Structuurchecks en contracttests verminderen drift, maar controleren niet alle schemawoorden, formaten of voorwaarden en bewijzen geen medische juistheid. Volledige schemavalidatie en de publicatiegate staan open.

### Werkvoorraad inhoudsvelden en beoordeling externe API-lijst

- `npm run --silent report:fields -- --as-of 2026-12-06` inventariseert 1.258 geselecteerde velden binnen 81 onderzoeken, behandelingen en lessen; bij afronding van die stap had geen daarvan een claimregistratie. Een veld kan meerdere of geen claims bevatten: dit is **geen** telling van medische claims, risico’s of ontbrekende bronnen. Het is geen sitebrede inventaris en de uitvoer bevat geen veldteksten, bronpassages of reviewernamen.
- De gedeelde [public-apis/public-apis](https://github.com/public-apis/public-apis)-repository is een verzameling verwijzingen, geen medische bron op claimniveau. De README bevat ook sponsoring en verwijzingen naar API-keys; geen account, sleutel of API aangeschaft of aangesloten. De health-sectie is bekeken als lijst; afzonderlijke diensten, gebruiksvoorwaarden, betrouwbaarheid en toepasselijkheid zijn niet gecontroleerd. Geen externe runtimeverzoeken toegevoegd.
- Configuratie lokaal geïnventariseerd: Dependabot-groepen/cooldown en CodeRabbit-instructies zijn aanwezig; dit bewijst niet dat de apps actief zijn of review hebben uitgevoerd. Bestaande workflows omvatten onder meer actionlint, zizmor, CodeQL, linkcontrole en onderhoud. De lokaal voorbereide `agent-sync.yml` kan rechtstreeks naar main schrijven en `pages.yml` kan deployen; bestaande onderhouds- en screenshotworkflows kunnen PR’s of issues aanmaken. Geen workflow gestart, ingeschakeld of gewijzigd in deze stap; permissies en mogelijke kosten moeten vóór activering worden beoordeeld.
- Na deze stap: 514 tests in 51 bestanden, typecheck en formatcontrole geslaagd; geïsoleerde build, bestaande structurele `verify` en bundelbudget geslaagd. Eerste lading 112,4 kB gzip. Nog geen volledige schema-/claimvalidatie of medische review.

### Eerste gecontroleerde bronkoppeling en gereedheidsdiagnose

- De IAEA-publicatie [Radiopharmaceuticals: Production and Availability](https://www.iaea.org/sites/default/files/gc/gc51inf-3-att2_en.pdf), sectie D, paragraaf 8, is geopend en vergeleken met het fragment `99mTc een halveringstijd van zes uur heeft` in de les _Verval, activiteit en de wet van Becquerel_. De bron ondersteunt die specifieke uitspraak. Dit is geen controle van de andere uitspraken, geen medische review en geen goedkeuring van de les. Er zijn geen reviewernamen of -data toegevoegd; het risico staat nog op onbekend.
- De inventaris telt nu 80 N0-items zonder record en één N1-les met die ene bron, met 81 onbekende risicoklassen. Van 1.258 geselecteerde velden hebben 1.257 geen claimregistratie; dat is geen telling van onbeoordeelde claims of ontbrekende bronnen. De enige claimregistratie heeft één openstaand punt: risico niet vastgesteld.
- `npm run --silent check:editorial-readiness -- --as-of 2026-12-06` meldt onder meer 80 ontbrekende records, 81 onbekende risico’s en één claimprobleem; aantallen overlappen. De diagnostiek geeft bewust exitstatus 1: claimvolledigheid en volledige schemavalidatie zijn nog niet aantoonbaar. Het commando is **niet** aan build of `verify` gekoppeld en vormt geen publicatiegate.
- Na de bron- en diagnosestap zijn 519 tests in 53 bestanden, typecheck en formatcontrole geslaagd. Een geïsoleerde build en de bestaande structurele `verify` slaagden voor 130 prerenderpagina’s; de bestaande agentaudit controleerde 126 pagina’s. Dit is geen volledige medische of publicatiegate.

### Voorlopige inventaris (peildatum 2026-12-06)

`npm run --silent report:quality -- --as-of 2026-12-06` geeft 81 inhoudsitems (35 onderzoeken, 8 behandelingen, 38 lessen). Daarvan hebben 80 geen record in het nieuwe model en vallen daarom administratief in N0; één les heeft een N1-record met één bronkoppeling. De risicoklasse is voor alle 81 onbekend. Deze telling bewijst niet dat eerdere review of bronnen elders ontbreken, en vormt geen inhoudelijke risicoclassificatie. De inventaris betreft inhoudsitems, geen 81 afzonderlijke pagina’s: behandelingen staan samen op `/therapie`.

### Voorgestelde niveaus

- **N0:** geen aantoonbaar hoger niveau vastgelegd; dit is niet hetzelfde als onbeoordeeld.
- **N1:** ten minste één bron met geregistreerde claim/passage en raadpleegdatum.
- **N2:** daarnaast versie, wijzigingsdatum, opsteller, volgende reviewdatum en vastgelegd akkoord van een tweede redactionele lezer.
- **N3:** daarnaast vastgelegd medisch akkoord, met naam, rol, datum, scope, toestemming en issue-/PR-referentie.
- **N4:** daarnaast vastgelegd akkoord van een gebruikerstest met dezelfde herleidbare metadata.

Dit zijn voorbereidende technische criteria, geen medische certificering. Een echte registratie vereist menselijke controle van de specifieke claim in de daadwerkelijk geraadpleegde bron en toestemming van de reviewer. De test controleert uitsluitend de vorm en de ingevulde verklaring, niet de waarheid daarvan. Een review ouder dan de laatst geregistreerde wijziging en een verlopen reviewdatum worden gesignaleerd. Voor onafhankelijkheid zijn naamvergelijkingen slechts een beperkte controle, geen identiteitsbewijs.

### Openstaande P0-blokkades

1. Het voorbereide register vullen met daadwerkelijk geopende bronnen en gecontroleerde claim-naar-passage-traceerbaarheid; bronnen ontbreken momenteel als vastgelegde metadata voor alle 35 onderzoeken. Niet aannemen dat dit ook het volledige beeld voor behandelingen en lessen is.
2. Risico per pagina en afzonderlijke hoogrisicoclaim inhoudelijk classificeren. Het voorbereide model kan per geregistreerde claim een bronkoppeling toetsen, maar kan niet vaststellen of alle claims zijn geregistreerd of iedere hoogrisicoclaim is gedekt.
3. Onafhankelijke reviewer(s) en toestemming vastleggen met door de gebruiker verstrekte namen/rollen/data. Het conceptprotocol en de lokale inventaris zijn voorbereid; publieke wachtrij en kwaliteitsrapport ontbreken. Onbekende en verlopen gegevens zichtbaar houden.
4. Schema met een geschikte validator werkelijk valideren en naast semantische controles aansluiten. De nieuwe contracttest beperkt drift in veldnamen en basistypen, maar dekt niet alle schemacondities. Geen nieuwe dependency zonder akkoord.
5. Buildgate voor hoogrisicoclaims aansluiten zodra de inventarisatie dit toelaat. Nu aansluiten zonder echte bronnen zou de sitebuild blokkeren; groene build en volledige gate zijn nog niet tegelijk bereikt. Geen uitzonderingen, lagere risicolabels of verzonnen gegevens gebruiken om dit te verbergen.
6. Badges en gegenereerde rapportage implementeren, eerst regressie en toegankelijkheid toetsen. CODEOWNERS pas met geldige, door de eigenaar bevestigde GitHub-eigenaars inrichten.

## P1–P6 — nog niet afgerond

- **P1:** Pages- en post-deploycontrole, CSP/securityroute, templates, supply chain en volledige `verify`; DNS, instellingen en deploy vereisen handmatige acties/toestemming.
- **P2:** consistente exports met bron-, vertrouwens-, datum- en licentiegegevens, privacy/schema, MCP/WebMCP en agentveiligheid. Bestaande lokale voorbereiding is geen gevalideerde oplevering.
- **P3:** leesbaarheid, toegankelijkheid, begrippen, checklists, lokale opslag en vertaalproces.
- **P4:** leerdoelen, toetsbaar quiz-/casusmodel met bronnen en synthetische markering, voortgang en optionele feedback.
- **P5:** locaties verifiëren, vacatures eerlijk markeren, tellingen uitsluitend uit data.
- **P6:** governance, reviewerwerving, gebruikersonderzoek en juridische aandachtspunten.

## Werkboom en publicatie

De huidige branch bevat al omvangrijk bestaand ongecommit werk, inclusief wijzigingen uit een eerder gemergede PR en lokaal voorbereide agent-/Pages-wijzigingen. Dit werk is behouden. Geen commit, push, merge, release, deploy, workflowactivering of wijziging van GitHub-instellingen/DNS in deze stap. De lokale `agent-sync.yml` kan naar main schrijven en de lokale `pages.yml` kan deployen; niet activeren zonder de vereiste beoordeling en toestemming. De gewenste afzonderlijke PR's A–D kunnen onder de huidige één-branchbeperking niet zelfstandig op aparte branches worden voorbereid.

## GitHub-projectpagina en repositorypresentatie

- `/over/github` heeft een nieuwe projectintroductie en afzonderlijke routes voor inhoud, techniek/ontwerp en samenwerking. Bestaande secties en ankers blijven behouden; de pagina toont geen live GitHub-status of factuurgegevens en wijst op de openbaarheid van issues.
- De README heeft een duidelijkere introductie, navigatie, bijdragemogelijkheden en twee bestaande illustratieve renders. Die worden expliciet niet als actuele browserscreenshots gepresenteerd. De automatisch gegenereerde tellers en badges zijn bijgewerkt vanuit de tests en een geïsoleerde build.
- De bestaande HTML-verify hield geen rekening met een GitHub Pages-subpad. Die controle gebruikt nu het gevalideerde basispad voor canonieke URL's en interne links. Een projectsubpad-build met 130 pagina's doorstaat verify; een opzettelijk ongeldige subpadlink werd afzonderlijk gedetecteerd. Dit bewijst nog geen werkende publieke Pages-deploy.
- Resultaat: 522 tests in 53 bestanden, typecheck en formatcontrole geslaagd; root-build, structurele verify, automatische a11y-check, CSS-, bundelbudget- en agentaudit geslaagd. De a11y-check gebruikt jsdom met canvaswaarschuwingen en is geen volledige WCAG-audit. Eerste lading 112,4 kB gzip. Voor de uitgebreide browser- en mobiele interactietest is in deze omgeving geen Chromium beschikbaar; de Playwright-test is aangevuld maar niet uitgevoerd.
- Geen workflow, GitHub-instelling, DNS of deploy gewijzigd. Bestaande ongecommitte wijzigingen zijn behouden.

## Voorbereiding nieuwe pull request

De huidige branch is veilig bijgewerkt naar de reeds gemergede basis; de eerdere werkboom is met een tijdelijke stash bewaard en daarna hersteld. De voorbereide `agent-sync.yml`, `pages.yml` en `agent-audit.yml` blijven lokaal buiten de PR. De PR activeert deze workflows dus niet en bevat geen deploy of automatische push naar main. De gereedheidsdiagnose blijft bewust falen en is niet op de build aangesloten. De oorspronkelijke instructie om A–D als afzonderlijke PR's te behandelen kan met de huidige één-branchbeperking niet als parallelle PR's worden uitgevoerd; de wijzigingen in deze PR worden samen ter beoordeling aangeboden.
