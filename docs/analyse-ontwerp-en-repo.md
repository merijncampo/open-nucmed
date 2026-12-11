# Analyse: het AI Studio-ontwerp naast deze repo

Dit is de vergelijking die aan de nieuwe inhoud voorafging. Links het ontwerp in
`Website Ng → Website → nucleaire-geneeskunde-info-centrum-5.3` (hierna: *het
ontwerp*), rechts de repo op het moment van schrijven (102 pagina's, 18
onderzoeken, 8 therapieën, 38 lessen). Na deze ronde: 128 pagina's, 35
onderzoeken, 18 casussen, 25 quizvragen.

Doel van de analyse: niet "wat is mooier", maar **welke inhoud en welke functies
ontbreken hier werkelijk**, en welke juist niet moeten worden overgenomen.

---

## 1. Wat het ontwerp heeft dat de repo niet heeft

### 1.1 Een oncologie- en neurologie-breedte die de repo mist

Het ontwerp deelt zijn onderzoeken in naar **orgaanstelsel** en heeft daar 39
onderzoeken in negen categorieën. De repo heeft 18 onderzoeken in negen kleinere
categorieën. Het gat zit vooral bij tracer-specifieke PET/CT-onderzoeken die in een
 academisch centrum routine zijn en hier ontbreken:

| Ontwerp | Hier | Waarde |
| --- | --- | --- |
| FAPI PET/CT | — | een tracer die FDG aanvult bij tumoren met lage FDG-opname |
| FES PET/CT | — | oestrogeenreceptorstatus bij gemetastaseerd borstkanker |
| Amyloïd PET | — | vroegdiagnostiek dementie, Centiloid |
| FET PET | — | glioom versus stralingsnecrose |
| ¹²³I-MIBG-scintigrafie | — | feochromocytoom, paraganglioom, neuroblastoom |
| Fluorocholine PET/CT | — | bijschildklier als echo en sestamibi tekortschieten |
| ¹⁸F-DOPA PET/CT | — | medullair schildkliercarcinoom, congenitaal hyperinsulinisme |
| Driefasen-skeletscintigrafie | — | prothese-infectie, CRPS, stressfractuur |
| ¹⁸F-NaF PET/CT | — | botmetastasen, vergelijkbaar met botscan maar scherper |
| DMSA-nierscintigrafie | — | nierschade/litteken bij kinderen, links-rechts |
| GFR-bepaling | — | dosering carboplatine, donornierscreening |
| SeHCAT | — | galzuurmalabsorptie bij chronische diarree |
| Darmbloeding (erytrocyten) | — | onbegrepen bloedverlies |
| Schildklier-uptakemeting | — | dosimetrie vóór ¹³¹I-therapie |
| ¹⁸F-FDG PET hersenen | — | dementie, epilepsiefocus |
| Hersenperfusie SPECT | — | aanvullend bij dementie en focale epilepsie |

Dat zijn **zestien onderzoeken** die een patiënt of MBRT-student hier zou zoeken en
niet vindt. Ze zijn toegevoegd met hetzelfde schema (subtitle, tracer, activiteit,
opnametijd, dosis, indicaties, voorbereiding, verloop, nazorg, caveat), met eigen
tekst en met de dosis als populatiegemiddelde waar de literatuur dat toelaat.

### 1.2 Een tweede as om op te filteren: orgaanstelsel

Het ontwerp groepeert naar cardiologie, oncologie, neurologie, pneumologie,
nefrologie, gastro-enterologie, endocrinologie, skelet en infectie/inflammatie. De
repo groepeert naar bot, cardio, neuro, oncologie, nier, long, schildklier,
maag-darm, overig — fijnmaziger, maar niet wat een verwijzer denkt.

Overgenomen als **tweede as**: elke categorie krijgt een `system`-veld
(`hart-vaten`, `oncologie`, `zenuwstelsel`, …). De filterbalk kan daarmee op
stelsel filteren zonder de bestaande URL's te breken.

### 1.3 Functies die het ontwerp heeft en de repo niet

| Functie | Ontwerp | Hier | Besluit |
| --- | --- | --- | --- |
| Nieuwsfeed met 12 berichten en bronvermelding | ja | nee (wel `/updates`, changelog van de site) | **overnemen als redactionele rubriek**, maar alleen met berichten die echt zijn na te lezen. |
| Vacatures | 6, met opleidingseisen | ja, maar dun | uitbreiden naar het formaat van het ontwerp |
| Quiz met 25 vragen | ja | 16 | **gedaan**: 25 vragen, zelfde schema (vier opties, uitleg, onderwerp) |
| Diagnostische atlas (PET/SPECT-casussen per orgaan) | 16 casussen | 9 casussen | **gedaan**: 18 casussen, met differentiaalopties waar die didactisch iets toevoegen |
| Fysiologie-paden (FDG, PSMA, bot, myocard) | 5 | deels in `/biodistributie` | niet dupliceren: de biodistributiekaart doet dit beter |
| PACS-simulator | ja, met DICOM-achtige viewer | nee | **niet overnemen** — zie `docs/pacs-en-3d.md` |
| 3D-anatomie | ja | nee | **niet overnemen** — idem |
| Hoog-contrast-schakelaar | ja (`filter: grayscale`) | nee | **niet overnemen**: dat is geen toegankelijkheidsvoorziening maar een filter over de pagina |
| Donatiepagina met "koffie"-knop | ja | ja (`/samenwerken`) | laten zoals het is |

### 1.4 Vormgeving

Zie `docs/ontwerp.md`: overgenomen zijn het azuurblauwe accent, Plus Jakarta Sans,
de plategolf, de asymmetrische pillen, de mega-kop en de beweging. Niet overgenomen:
neumorphic schaduwen, Google Fonts, bodytekst op 4,83:1.

---

## 2. Wat de repo heeft dat het ontwerp niet heeft

| Onderdeel | Waarom het blijft |
| --- | --- |
| **Biodistributiekaart** met vijf tracers en 24 uur tijdlijn | Het ontwerp heeft fysiologie-pagina's met tekst; dit is een scroll-gedreven model met kinetiek per orgaan. Uniek. |
| **Viewport-grid** met window/level, PET/CT-fusie en MIP | Het ontwerp heeft een PACS-simulator die doet alsof; hier is het een eerlijke onderwijsviewer met een schematische CT. |
| **Hotlab-simulator** (generator, elutie, labeling, rendement) | Het ontwerp noemt radiofarmacie in tekst; hier is het een rekenmodel met de echte halfwaardetijden. |
| **Isotopenlab** met vervalcurve en dosimetrie | Idem. |
| **38 lessen** in zes modules met voortgang | Het ontwerp heeft een dashboard zonder lessen. |
| **Voorbereidingschecklists** die een reload overleven | Het ontwerp heeft voorbereidingstekst, geen state. |
| **Dagvraag** met deterministische trekking | Niet in het ontwerp. |
| **Volledige statische prerender** (102 pagina's, 98 sitemap-URL's) | Het ontwerp is een SPA zonder SEO-pagina's. |
| **Kwaliteitspoorten**: 384 tests, a11y 2510 checks, budget, CSP, geen externe requests | Het ontwerp laadt Google Fonts, Leaflet en Cloudflare-scripts. |

**Conclusie:** het ontwerp is sterker in *breedte van de klinische inhoud* en in
*één duidelijke vormtaal*. De repo is sterker in *diepgang van de interactieve
modellen* en in *technische betrouwbaarheid*. De juiste combinatie is: de vorm en
de klinische breedte overnemen, de modellen houden, en niets overnemen dat een
belofte doet die niet waar te maken is (DICOM, 3D-meshes, "Info Centrum" als
naam).

---

## 3. Uitgevoerd in deze ronde

1. Het designsysteem (kleur, type, vorm, beweging, logo) — zie `docs/ontwerp.md`.
2. Zestien onderzoeken toegevoegd, in dezelfde vorm als de bestaande achttien.
3. Een tweede categorisatie-as (`system`) op elk onderzoek, plus de filterengine die
   de tellingen binnen de andere as berekent (`src/lib/catalogue.ts`).
4. De homepage in de vorm van het ontwerp: filosofie-blok met vier tegels.
5. Footer, donkere secties en de Biodistributie-chrome naar hetzelfde systeem.
6. De quiz naar 25 vragen en de atlas naar 18 casussen.
7. De bezoekduur: `Procedure.visit` voor protocollen die geen "wachten + scannen"
   zijn, zodat de MIBG-scan niet als 21 uur op de afdeling wordt weergegeven.

## 4. Nog niet gedaan, en waarom

- **Nieuwsfeed**: de berichten in het ontwerp verwijzen naar congressen en
  publicaties met datums in 2026. Die overnemen zou verzonnen nieuws zijn. Een
  nieuwsrubriek hoort pas te bestaan als er een redactie is die hem bijhoudt; tot
  die tijd is `/updates` (de changelog van de site zelf) het eerlijke alternatief.
- **Quiz en atlas**: uitgebreid naar 25 vragen en 18 casussen. De onderwerpen zijn
  gekozen op wat de nieuwe onderzoeken oproepen (SeHCAT-retentie, DMSA-litteken,
  carbidopa, NaF) en niet op een rond getal; 18 casussen is meer dan het ontwerp er
  heeft, en er zijn er geen bijgemaakt om er 20 te halen.
- **PACS-simulator en 3D-anatomie**: zie `docs/pacs-en-3d.md`.
