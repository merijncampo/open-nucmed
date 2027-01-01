# Voorlopig protocol: broncontrole en redactionele review

Dit protocol beschrijft het werk dat nog nodig is; het verklaart geen enkele pagina medisch juist, goedgekeurd of beoordeeld. Algemene verwijzingen naar organisaties zijn geen bewijs dat een afzonderlijke claim is gecontroleerd. `src/content/sources.ts` bevat zulke algemene verwijzingen. De bestaande opmerking in `src/content/lessons.ts` dat daar een bron per onderwerp staat, is daarmee niet aangetoond; controleer die claim afzonderlijk voordat zij als bewijs wordt gebruikt.

## Werkvoorraad genereren

```sh
npm run --silent report:quality -- --as-of JJJJ-MM-DD > kwaliteitsinventaris.json
```

Vul zelf de peildatum in. De inventaris is een lokaal hulpmiddel en wordt niet automatisch gebouwd, gepubliceerd of gebruikt als buildgate. Elke onderzoekspagina, behandeling en les heeft een stabiele inhouds-ID; behandelingen delen de pagina `/therapie`, met een afzonderlijk anker per behandeling. De inventaris volgt alleen deze drie categorieën; bijvoorbeeld FAQ's en quizvragen zijn nog niet inbegrepen. Pas bij wijzigingen aan routes of slugs ook de inventaris aan.

Zonder record in het nieuwe register valt een item in de administratieve categorie N0: er is in dit model geen hoger niveau vastgelegd. Dit betekent **niet** dat elders nooit een bron is geraadpleegd of review heeft plaatsgevonden. Bij onderzoeken worden eventuele oudere bron- en reviewvelden apart geteld, zonder ze automatisch naar een hoger niveau om te zetten. Voor behandelingen en lessen betekent `null` in deze oude velden dat het oude datamodel de velden niet ondersteunt, niet dat onderzoek naar bestaande documentatie is afgerond.

De score is voorlopig: JSON Schema wordt nog niet toegepast, brondekking per afzonderlijke claim is nog niet aantoonbaar en het rapport valideert geen broninhoud of revieweridentiteit. Een geldig ogend record is geen bewijs dat iemand de bron heeft geopend, toestemming heeft gegeven of een beoordeling heeft uitgevoerd. Publiceer de uitvoer niet zonder beoordeling; ook titels, links en andere metadata kunnen context bevatten die niet voor publicatie bedoeld is. De inventaris kopieert geen reviewernamen of bronpassages.

## Volgorde van controle

1. Inventariseer per pagina of inhoudsitem de concrete uitspraken. Let in het bijzonder op dosis, activiteit, zwangerschap, borstvoeding, kinderen, contra-indicaties, voorbereiding en medicatie, behandelingen, bijwerkingen, stralingsbescherming en leefregels. Dit zijn aandachtspunten, geen automatische classificatie van individuele claims of pagina's.
2. Leg per claim de tekstlocatie en de inhoudelijke risicoclassificatie vast, inclusief onderbouwing. Behandel onbekend als onbekend; leid laag risico niet af uit ontbrekende metadata. Het voorbereide claimmodel kan een specifieke tekstlocatie en exacte tekst registreren, maar stelt niet zelf vast of alle claims zijn geïnventariseerd.
3. Zoek een passende actuele primaire bron of richtlijn voor de specifieke claim. Open de bron daadwerkelijk en controleer de relevante passage, de context, de doelgroep, datum/versie en eventuele lokale geldigheid. Een organisatielink, zoekresultaat of taalmodelantwoord is geen vervanging voor deze controle.
4. Registreer de bronidentiteit, uitgever, URL, raadpleegdatum, exacte passage of specifieke verwijzing en de koppeling met de claim. Als toegang, actualiteit of passendheid niet kan worden vastgesteld, noteer dat als openstaand; verzin geen bron of conclusie. Het voorbereide claimregister is niet volledig en vervangt geen volledige inventaris.
5. Laat een tweede redactionele lezer de tekst en bronkoppeling controleren. Voor medisch akkoord is een passende deskundige nodig. Leg naam, rol, datum, scope, uitkomst en issue-/PR-referentie alleen vast wanneer deze daadwerkelijk zijn aangeleverd en toestemming is vastgelegd. Maak persoonsgegevens en eventuele interne reviewdocumenten niet zonder toestemming publiek.
6. Bij afwijzing of gevraagde wijzigingen blijft het akkoord uit. Bij relevante inhoudelijke wijziging moet de beoordeling opnieuw worden bezien; bepaal een volgende reviewdatum en volg verlopen beoordelingen op. Een naamsvergelijking alleen bewijst geen onafhankelijkheid.
7. Controleer vóór aansluiting op publicatie dat elke hoogrisicoclaim een passende, gecontroleerde bron heeft en dat niet-geclassificeerde items zichtbaar blijven. Een enkele bron op paginaniveau bewijst geen volledige dekking. Ontbrekende dekking mag niet worden verhuld door een lagere classificatie of een fictieve uitzondering.

## Kwaliteitsniveaus

De voorgestelde N0–N4-criteria staan in `PROGRESS.md`. In het nieuwe register in `src/content/editorial-records.ts` staat een N1-record voor één les op basis van één specifieke bronkoppeling. Dat is geen beoordeling van de overige uitspraken of medische review. Wijzig medische uitspraken niet op basis van deze inventaris. Taalwijzigingen horen betekenisbehoudend en afzonderlijk beoordeeld te worden.

## Openstaande technische randvoorwaarden

Er is een beperkt voorbereidend claimregister, maar nog geen volledig ingevuld claimregister, operationele schemavalidatie, openbare kwaliteitspagina, badge, automatisch gepubliceerde wachtrij of volledige publicatiegate. De twee lokale rapporten weigeren wel verkeerde datastructuren en ontbrekende of onbekende velden voordat zij hun beleidscontroles uitvoeren. Tests vergelijken veldnamen en basistypen met de schema’s, maar dit controleert geen volledige JSON Schema-conformiteit en vervangt de ontbrekende validator niet. Het rapport draait uitsluitend op aanvraag en is geen vervanging voor `npm run verify`. Er is geen bevestigde private meldroute voor medische of beveiligingskwesties toegevoegd; verwijs geen gevoelige patiëntgegevens naar een publiek issue.

## Voorbereide claimcontrole

`src/content/editorial-claims.ts` bevat het voorlopige register. Per claim kan men een bestaand inhouds-ID, een toegestane JSON-pointer naar een inhoudsveld, een letterlijk tekstfragment, een risico-onderbouwing en een verwijzing naar een bron in het bijbehorende redactionele record vastleggen. Eén bestaand fragment is aan een daadwerkelijk geopende bron gekoppeld; de rest van de les is daarmee niet gecontroleerd. Het synthetische testmateriaal vormt geen medische documentatie.

```sh
npm run --silent report:claims -- --as-of JJJJ-MM-DD
```

Dit rapport controleert uitsluitend geregistreerde claims: dubbele ID's, ontbrekende records, ongeldige tekstlocaties, niet meer aanwezige of dubbel voorkomende fragmenten, onderbouwing, verwijzingen en de registratie van bronpassages. Van numerieke velden moet de exacte technische waarde zijn vastgelegd. Het rapport bevat alleen ID's en problemen, geen claimteksten of bronpassages. Een resultaat met nul problemen bij nul geregistreerde claims is **geen** bewijs van volledige broncontrole. Het rapport is geen buildgate en sluit met status nul af als er claimproblemen zijn; inspecteer de inhoud van het rapport.

Een exact fragment kan ongewijzigd blijven terwijl de context eromheen verandert. De controle detecteert dit niet gegarandeerd; beoordeel na elke inhoudelijke wijziging de hele claim, context en bron opnieuw. Het model en schema controleren geen echte broninhoud, volledigheid, actualiteit, revieweridentiteit of medische juistheid. Schemavalidatie en een publicatieblokkade zijn nog niet aangesloten.

## Werkvoorraad met mogelijke inhoudsvelden

```sh
npm run --silent report:fields -- --as-of JJJJ-MM-DD > inhoudsvelden.json
```

Dit lokale rapport inventariseert toegestane inhoudsvelden van onderzoeken, behandelingen en lessen als navigatiehulp. Het geeft alleen inhouds-ID's, JSON-pointers en aantallen gekoppelde claimregistraties uit, geen veldteksten of bronpassages. Het aantal velden is **geen aantal claims, hoogrisicoclaims of ontbrekende bronnen**: één veld kan meerdere of geen claims bevatten. Een registratie bij een veld bewijst geen geldigheid of volledige dekking. Registraties die naar een niet-meegenomen veld verwijzen en registraties met problemen worden apart geteld.

Alleen vooraf geselecteerde veldpaden worden getoond, niet de hele website. Andere inhoud zoals FAQ's, casussen, quizvragen en algemene pagina's blijft buiten deze inventaris; ook velden die niet in de toegestane selectie staan kunnen beoordeling nodig hebben. Dit is geen automatische medische risicoclassificatie, volledigheidscheck of publicatiegate. Als de inhoudstypes wijzigen, moet de selectie expliciet worden herzien. Het rapport sluit net als de andere rapportages niet met een foutstatus af alleen omdat er openstaande reviewpunten zijn.

## Diagnostiek publicatiegereedheid

```sh
npm run --silent check:editorial-readiness -- --as-of JJJJ-MM-DD
```

De afzonderlijke diagnostiek rapporteert ontbrekende records, onbekende risico’s, ongeldige registraties en andere blokkades. De controle geeft momenteel **altijd een niet-nul exitstatus**: volledigheid van de claiminventaris is niet aantoonbaar en volledige schemavalidatie ontbreekt. Ook bij een compleet ogende inventaris is dit geen bewijs van medische juistheid. Dit commando is nog niet aangesloten op de build of `verify`; het is geen publicatiegate. Overlappende aantallen mogen niet worden opgeteld.
