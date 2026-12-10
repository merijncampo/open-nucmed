# Waarom er geen Web-PACS en geen 3D-anatomie in deze repo zit

Er is een uitgebreide specificatie langsgekomen voor een browserapplicatie met drie
modules: een real-time 3D-anatomie-explorer met biodistributiesimulator, een
kennisbank met rekentools, en een werkende Web-PACS met DICOM-import, MPR, MIP,
SUV-kwantificatie en een Orthanc-backend. Dit document legt uit wat daarvan is
gebouwd, wat bewust niet, en waarom — zodat de afweging niet elke keer opnieuw
wordt gemaakt.

De regel eronder: **een onderdeel komt er alleen in als het waar te maken is.**
Een viewer die eruitziet als een PACS maar geen DICOM leest, is geen halve
functionaliteit; het is een verkeerde indruk bij precies de mensen die het verschil
kunnen beoordelen.

## Wat er wél staat

| Uit de spec | Hier gebouwd | Waar |
| --- | --- | --- |
| Biodistributie in de tijd, per orgaan, met verval | Ja, als scroll-gedreven simulator met vijf tracers | `/biodistributie` |
| Kennisbank met isotopen, farmaca, protocollen, afscherming | Ja | `/kennisbank`, `/kennisbank/isotopen` |
| Verval- en activiteitsrekenmachine | Ja, met de halveringstijden uit de NNDC-databank | `/academie/isotopen` |
| Elutie, labeling en rendement | Ja, als simulator met de echte generator-curve | `/academie/hotlab` |
| Multi-viewport met window/level | Ja, één tot vier viewports met auto/lineair/percentage | `/academie` |
| PET/CT-fusie met instelbare balans | Ja, met een **schematische** CT-onderlaag | `/academie` |
| MIP | Ja, als projectiestrip naast de doorsnede | `/academie` |
| MDR-banner, geen patiëntdata | Ja, op elke pagina met beelden | overal |

De dragende keuze achter de beelden: ze zijn **count-based**. Een gammacamera
tekent geen vormen maar telt fotonen, dus de renderer tekent een zwakke romp, per
orgaan een onregelmatig geblurd silhouet, en daaroverheen duizenden individuele
counts in drie dichtheidslagen. Het skelet heeft eigen geometrie — schedel, acht
ribbenparen, wervelkolom, bekken, femur — omdat een ellips voor "bot" een groene
blob geeft in plaats van een botscan.

## Wat er niet staat, en waarom

### Geen DICOM-parser en geen upload

De spec vraagt een viewer waarin je een map of ZIP met `.dcm`-bestanden sleept, met
verwerking in de browser. Dat kan technisch (Cornerstone3D, of een eigen parser),
maar het botst met drie eigenschappen van dit project die niet onderhandelbaar
zijn:

1. **Geen externe requests, strikte CSP.** De site laadt niets van buiten en heeft
   een CSP zonder `connect-src` naar andere hosts. Een DICOMweb-client praat met
   een PACS elders; dat is per definitie een externe verbinding.
2. **De site is statisch.** Er is geen backend, geen database, geen volume. Een
   upload-endpoint is een nieuw aanvalsvlak plus een bewaarplicht, voor een site
   die nu niets te bewaren heeft.
3. **Geen patiëntgegevens, ooit.** Een drop-zone voor `.dcm` is een uitnodiging om
   echte studies in een publieke webapp te laden. Wie dat per ongeluk doet, heeft
   een datalek gecreëerd op een pagina die zegt dat er geen patiëntdata in zit.

De onderwijs­waarde zit niet in het bestandsformaat maar in het lezen: waar zit de
hotspot, wat doet het venster, wat verandert er met anatomie eronder. Dat is
gebouwd, met synthetische data, en zonder de belofte dat het een PACS is.

### Geen 3D-meshes (BodyParts3D, Three.js)

Een echte 3D-anatomie vergt:

- mesh-assets van tientallen megabytes, met een licentie (BodyParts3D is CC BY-SA
  4.0, Z-Anatomy CC BY-SA) die naamsvermelding en share-alike eist;
- Three.js plus `@react-three/fiber`, samen ruim boven het hele budget van de
  eerste lading (105 kB gzip) — voor één pagina;
- en een tweede, veel luidere visuele taal naast de rustige kaart die er nu staat.

De spec vraagt bovendien een *fallback* voor als de meshes er nog niet zijn. Een
fallback die procedurele geometrie tekent is precies wat er nu staat, maar dan
zonder de 40 MB aan modellen erachter. De 2D-kaart met een tijdlijn levert de
leeropbrengst — opkomst, stapeling, uitscheiding, valkuilen per orgaan — en weegt
in kilobytes in plaats van megabytes.

Wat er wél zou moeten gebeuren als 3D ooit de moeite wordt: één pagina, lazy
geladen, assets in `public/models/` met de licentie en de bron in
`docs/repo-settings.md`, en een eigen budgetregel in `scripts/check-budget.mjs`
zodat de rest van de site niet meebetaalt.

### Geen Orthanc in docker-compose

Een Orthanc-container naast de site zet een DICOM-server met een webinterface in
dezelfde compose-file als de statische site. Dat is een medisch gegevenopslagsysteem
dat niemand hoeft te beheren, met standaardcredentials, in een project dat tot nu
toe geen staat heeft die iets kan lekken. Wie een PACS wil om mee te oefenen, kan
Orthanc beter los draaien met de eigen documentatie; deze repo hoort daar geen
tweede, slechter onderhouden exemplaar van te zijn.

## De stack uit de spec, en de stack hier

| Spec | Hier | Waarom |
| --- | --- | --- |
| React 19 | React 18 | React 19 is eerder op precies dit budget geweigerd; de winst was er niet. |
| shadcn/ui, Zustand, TanStack Query | Eigen componenten, `useState`/`useReducer` | Er is geen server-state en geen themasysteem nodig; drie dependencies voor wat hier 200 regels zijn, is ruis. |
| Cornerstone3D | Eigen SVG-renderer | Zie hierboven: zonder DICOM geen Cornerstone. |
| Orthanc + DICOMweb | — | Zie hierboven. |
| Three.js / R3F | — | Zie hierboven. |
| Tailwind, Vite, TypeScript strict | Idem | Ongewijzigd. |

## Als dit ooit wél moet

De eerlijke route, in volgorde:

1. **Besluit of de site een hulpmiddel wordt of blijft.** Een PACS met echte
   studies is een medisch hulpmiddel onder de MDR. Dat is een CE-traject, een
   kwaliteitssysteem en een meldplicht voor incidenten — geen sprint.
2. **Scheid het.** Een tweede applicatie in een eigen repository, met een eigen
   deployment, eigen authenticatie en een eigen bewaarbeleid. Niet een route in een
   statische publieke site.
3. **Begin met anonieme voorbeeldstudies.** Geen eigen ziekenhuisdata tot de
   verwerking en de opslag aantoonbaar kloppen.
4. **Houd de onderwijslaag hier.** De biodistributiekaart, de isotopen, de
   hotlab-simulator en de casusbibliotheek zijn juist waardevol omdat ze niets
   hoeven te bewaren.
