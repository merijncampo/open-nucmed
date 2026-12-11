/**
 * De lessen van de academie.
 *
 * Elk les is kort genoeg om in één zitting te lezen en eindigt met één ding dat de
 * lezer moet onthouden, plus—waar dat kan—één oefening met feedback. Dat is met
 * opzet: een curriculum dat alleen uit kopjes bestaat leert niemand iets, en de
 * site beweerde tot nu toe "52 lessen" zonder er één te hebben.
 *
 * Over de inhoud. De getallen zijn de algemeen aanvaarde waarden uit de leerboeken
 * en de ICRP-aanbevelingen (halveringstijden, dosislimieten, EF-fysiologie); de
 * bron per onderwerp staat in `content/sources.ts`. Waar de praktijk per afdeling
 * verschilt—protocollen, activiteiten, wachttijden—staat dat er expliciet bij in
 * plaats van één getal als "de waarheid" te presenteren. Niets hier is medisch
 * advies: het is lesmateriaal, en de casuïstiek is synthetisch.
 */
import type { Lesson } from '../lib/types';

export const LESSONS: Record<string, Lesson[]> = {
  'mod-fysica': [
    {
      slug: 'verval-en-activiteit',
      title: 'Verval, activiteit en de wet van Becquerel',
      goal: 'U rekent uit hoeveel activiteit er na een aantal halveringstijden over is, zonder rekenmachine.',
      minutes: 9,
      paragraphs: [
        'Een radioactieve kern vervalt zonder dat iets van buiten hem hoeft te duwen: het is een kansproces per kern per seconde. Bij een grote hoeveelheid kernen wordt die kans wetmatig, en dat is de wet van Becquerel: A = A₀ · e^(−λt). De vervalconstante λ hangt alleen van het nuclide af, via λ = ln 2 / T½.',
        'Voor de kliniek is de exponentiële vorm zelden nodig. Elke halveringstijd halveert de activiteit, dus na n halveringstijden is er nog A₀ / 2ⁿ over. Dat is de hele rekensom, en hij is nauwkeurig genoeg om te beslissen of een restant van gisteren nog de moeite is.',
        'De becquerel (Bq) is één verval per seconde. Een patiënt krijgt bij een botscan enkele honderden megabecquerel 99mTc; de activiteit in de spuit is dus een getal met acht cijfers, terwijl de dosis in millisievert twee cijfers heeft. Verwar de twee niet: Bq zegt hoe vaak er iets vervalt, Sv zegt wat dat in weefsel aanricht.',
        'Omdat 99mTc een halveringstijd van zes uur heeft, is een dagproductie in de middag al half op. Een berekening die om 8:00 klopt, klopt om 14:00 niet meer. Daarom staat op elke spuit niet alleen de activiteit op het moment van bereiden, maar ook het tijdstip—en rekent de hotlab medewerker die twee altijd samen.',
      ],
      keyPoint:
        'Na n halveringstijden is de activiteit A₀ / 2ⁿ. Bij 99mTc is dat elke 6 uur, bij 18F elke 110 minuten.',
      check: {
        question:
          'Een spuit bevat om 8:00 800 MBq 99mTc (T½ = 6 uur). Hoeveel is er om 20:00 nog over?',
        options: ['400 MBq', '200 MBq', '100 MBq', '50 MBq'],
        answer: 1,
        explanation:
          'Tussen 8:00 en 20:00 zitten twaalf uur, dus twee halveringstijden. 800 → 400 → 200 MBq. De derde optie zou drie halveringstijden zijn (18 uur).',
      },
      terms: ['Activiteit', 'Halveringstijd'],
    },
    {
      slug: 'effectieve-dosis',
      title: 'Effectieve dosis: waarom mSv niet hetzelfde is als Gy',
      goal: 'U legt aan een patiënt uit wat een effectieve dosis van 6 mSv wel en niet betekent.',
      minutes: 10,
      paragraphs: [
        'Geabsorbeerde dosis (gray, Gy) is energie per kilogram weefsel. Die is niet genoeg om risico te vergelijken: 1 Gy op de huid is iets anders dan 1 Gy in longweefsel. De equivalente dosis (sievert, Sv) vermenigvuldigt per orgaantype met een stralingswegingsfactor—1 voor gamma en bèta, ongeveer 20 voor alfa.',
        'De effectieve dosis telt vervolgens de orgaandoses op, gewogen naar de gevoeligheid van elk orgaan. Het resultaat is één getal voor het hele lichaam, en dat getal is bedoeld voor stralingsbescherming: vergelijken van onderzoeken, plannen van werk, onderbouwen van ALARA. Het is uitdrukkelijk geen persoonlijke kans op ziekte.',
        'Voor de nucleaire geneeskunde zijn de orde-groottes bruikbaar: een botscan met 99mTc rond de 4–6 mSv, een FDG-PET rond de 5–8 mSv, een schildklierscan minder dan 1 mSv. Een CT van de buik zit in dezelfde orde als een PET-scan, en een jaar achtergrondstraling in Nederland rond de 2–3 mSv.',
        'Twee valkuilen. De eerste: een effectieve dosis van 10 mSv betekent niet "tien keer zo gevaarlijk als 1 mSv" voor een individu; het is een populatiemaat en de onzekerheid bij lage doses is groot. De tweede: bij therapie met hoge activiteiten is de effectieve dosis niet het juiste getal—daar telt de orgaandosis (nier, beenmerg, speekselklier), en die bereken je per patiënt met dosimetrie.',
      ],
      keyPoint:
        'Effectieve dosis vergelijkt onderzoeken en onderbouwt ALARA. Voor een individu is het geen kans, en voor therapie is het niet de juiste maat.',
      check: {
        question: 'Waarvoor is de effectieve dosis het minst geschikt?',
        options: [
          'Het vergelijken van twee diagnostische onderzoeken',
          'Het onderbouwen van een ALARA-afweging',
          'Het bepalen van de orgaandosis bij een therapie met 177Lu',
          'Het uitdrukken van de dosis van een röntgenfoto',
        ],
        answer: 2,
        explanation:
          'Bij therapie zijn de orgaandoses (nier, beenmerg) bepalend voor veiligheid en effect. Een effectieve dosis telt die uit tot één getal en verbergt precies wat je wilt weten.',
      },
      terms: ['Effectieve dosis', 'ALARA', 'Dosimetrie'],
    },
    {
      slug: 'dosislimieten',
      title: 'Dosislimieten en ALARA in de praktijk',
      goal: 'U kent de wettelijke orde van grootte en weet waarom optimalisatie belangrijker is dan de limiet.',
      minutes: 8,
      paragraphs: [
        'De ICRP adviseert voor beroepsmatige blootstelling een effectieve dosis van 20 mSv per jaar, gemiddeld over vijf jaar, met maximaal 50 mSv in één jaar. Voor het publiek is de limiet 1 mSv per jaar, en voor de lens van het oog 20 mSv per jaar (na de herziene aanbeveling uit 2011, lager dan de vroegere 150 mSv).',
        'Die getallen zijn geen streefwaarden. De limiet is de grens waarbij de wetgever zegt "tot hier en niet verder"; de optimalisatie zegt "blijf zo ver eronder als redelijkerwijs kan". Een afdeling die structureel op 15 mSv zit, is niet in orde omdat 20 mag: er is kennelijk iets te winnen.',
        'In de praktijk komt de winst bijna altijd uit drie dingen: tijd, afstand en afscherming—in die volgorde van effectiviteit. Tijd is gratis: een handeling voorbereiden zodat je niet met een spuit in de hand hoeft na te denken. Afstand werkt kwadratisch: twee keer zo ver is vier keer minder dosis. Afscherming is het duurste en het minst flexibel.',
        'Wat vaak vergeten wordt: de dosis van een medewerker is de som van veel kleine handelingen, niet van de spectaculaire. De ringdosimeter naast de hand vertelt iets anders dan de buisdosimeter op de borst, en dat verschil is precies de informatie die je nodig hebt om een handeling te verbeteren.',
      ],
      keyPoint:
        '20 mSv per jaar (beroeps) en 1 mSv per jaar (publiek) zijn limieten, geen doelen. Optimaliseer met tijd, dan afstand, dan afscherming.',
      check: {
        question: 'Wat levert de grootste dosisreductie bij gelijke moeite?',
        options: [
          'De loodschort een klasse zwaarder nemen',
          'De handeling dichter bij de bron uitvoeren, maar sneller',
          'De afstand tot de bron verdubbelen',
          'De dosimeter vaker aflezen',
        ],
        answer: 2,
        explanation:
          'De dosis valt kwadratisch met de afstand: twee keer zo ver is vier keer minder. Een zwaarder schort helpt, maar lineair en met meer belasting voor de rug; sneller werken bij de bron helpt minder dan afstand nemen.',
      },
      terms: ['ALARA', 'Effectieve dosis'],
    },
    {
      slug: 'bf-halveringstijd',
      title: 'Rekenen met de halveringstijd',
      goal: 'U lost de vier typen rekenopgave op die in de kliniek en op een tentamen langskomen.',
      minutes: 11,
      paragraphs: [
        'Bijna elke rekensom over verval is één van vier vormen. Eén: hoeveel is er na een tijd over? Twee: hoe lang duurt het tot een activiteit onder een grens zakt? Drie: welke activiteit moet ik nu afmeten om op tijdstip T de juiste dosis te hebben? Vier: welk nuclide past bij deze wachttijd?',
        'Bij alle vier is de sleutel hetzelfde: reken in halveringstijden, niet in uren. 600 MBq 99mTc over 4,5 uur is 600 / 2^0,75 ≈ 357 MBq; de exponent mag een breuk zijn. Wie eerst omrekent naar "hoeveel halve levens", hoeft daarna alleen maar te delen.',
        'De omgekeerde richting—hoe lang tot een grens—is een logaritme: n = ln(A₀ / A) / ln 2. Voor "van 800 naar 100 MBq" is dat ln 8 / ln 2 = 3 halveringstijden, 18 uur bij 99mTc. In de praktijk gebruikt niemand dat in zijn hoofd; je telt halveringen tot je onder de grens zit, en dat is sneller en minder foutgevoelig.',
        'De derde vorm is de belangrijkste in het hotlab: terugrekenen. Staat er om 14:00 200 MBq op de planning en is de elutie om 9:00, dan moet de activiteit bij elutie 200 × 2^(5/6) ≈ 356 MBq zijn. Wie dat niet doet, spuit te weinig en moet opnieuw—met een nieuwe dosis voor de patiënt en een nieuwe afspraak.',
      ],
      keyPoint:
        'Reken in halveringstijden, niet in uren; de exponent mag een breuk zijn. Terugrekenen naar het tijdstip van bereiding is de meest gemaakte som in het hotlab.',
      check: {
        question:
          'Om 9:00 geëlueerd en om 14:00 is 200 MBq nodig. Hoeveel moet de elutie bevatten bij een halveringstijd van 6 uur?',
        options: ['ongeveer 178 MBq', 'ongeveer 250 MBq', 'ongeveer 356 MBq', 'ongeveer 400 MBq'],
        answer: 2,
        explanation:
          'Vijf uur is 5/6 halveringstijd, dus de activiteit is met 2^(5/6) ≈ 1,78 gedaald. Terugrekenen: 200 × 1,78 ≈ 356 MBq.',
      },
      terms: ['Activiteit', 'Halveringstijd'],
    },
    {
      slug: 'beeldkwaliteit-ruis',
      title: 'Ruis, resolutie en counts',
      goal: 'U begrijpt waarom een scherper beeld soms een slechtere beslissing oplevert.',
      minutes: 10,
      paragraphs: [
        'Een gammacamera telt fotonen. Het aantal counts in een regio bepaalt de statistische ruis: de relatieve onzekerheid is ongeveer 1/√N. Vier keer zoveel counts halveert de ruis—dat is de wet van de vierkantswortel, en hij bepaalt elke scantijd en elke activiteit.',
        'Resolutie en ruis zijn communicerende vaten. Een collimator met fijne septa geeft een scherper beeld, maar laat minder fotonen door, dus meer ruis bij dezelfde scantijd. Een botscan met een hogeresolutiecollimator kan er daarom "lelijk" uitzien terwijl hij diagnostisch beter is: de kleinere laesie is zichtbaar ondanks de korrel.',
        'Voor PET ligt dat anders. De fysica begrenst de resolutie op ongeveer 4–5 mm door de afstand die het positron aflegt voordat het annihileert; scherper krijg je het niet, hoe mooi de reconstructie ook is. Wat reconstructie wél kan, is de ruis dempen—maar ten koste van scherpte of van een kunstmatig gladde indruk.',
        'De praktische conclusie: vraag bij een onduidelijk beeld niet "kan het scherper", maar "hoeveel counts heb ik en wat wil ik zien". Een klein herhaald beeld met veel ruis is zelden beter dan één beeld met genoeg counts, en een filter dat de ruis wegpoetst kan een echte laesie wegpoetsen.',
      ],
      keyPoint:
        'Relatieve ruis ≈ 1/√N: vier keer zoveel counts halveert de ruis. Scherpte en ruis ruilen; een filter dat ruis dempt, dempt soms ook de laesie.',
      check: {
        question: 'De scantijd gaat van 10 naar 40 minuten. Wat gebeurt er met de ruis?',
        options: ['Hij halveert', 'Hij neemt met een factor 4 af', 'Hij blijft gelijk', 'Hij verdubbelt'],
        answer: 0,
        explanation:
          'Viermaal zoveel counts betekent √4 = 2 keer minder relatieve ruis: hij halveert. Om hem te halveren is altijd vier keer zoveel tijd of activiteit nodig.',
      },
      terms: ['SPECT', 'PET'],
    },
    {
      slug: 'van-counts-naar-dosis',
      title: 'Van counts naar dosis: de keten in één schema',
      goal: 'U wijst de vier stappen aan waar een dosisgetal vandaan komt en waar het kan afwijken.',
      minutes: 7,
      paragraphs: [
        'Een dosisgetal in een rapport komt niet uit de camera. De keten is: activiteit in de spuit → biokinetiek (waar gaat de stof naartoe, hoe snel) → cumulatieve activiteit in het orgaan over de tijd → stralingsenergie per verval → geabsorbeerde dosis per orgaan → gewogen effectieve dosis.',
        'Elke stap heeft een eigen onzekerheid. De activiteit is meetbaar binnen enkele procenten. De biokinetiek is de grootste bron van variatie: een patiënt met een vertraagde nierfunctie houdt de tracer langer vast, en dan klopt het modelmatige getal niet meer. De energie per verval is fysisch vast. De laatste stappen zijn modelmatig, met vaste weefselgewichten.',
        'Daarom staan er op deze site populatiegemiddelden bij de onderzoeken en niet "uw dosis". Voor een individu kan de werkelijke dosis bij eenzelfde protocol tientallen procenten afwijken—en bij herhaalde therapie is dat precies de reden om per patiënt te dosimetreren in plaats van een vaste activiteit te geven.',
        'Wie dit schema kent, kan ook uitleggen waarom twee ziekenhuizen voor hetzelfde onderzoek verschillende getallen publiceren: andere activiteit, ander model, ander tijdstip van meten. Het is geen fout van één van beide; het is een andere plek in de keten.',
      ],
      keyPoint:
        'Activiteit → biokinetiek → cumulatieve activiteit → energie → orgaandosis → effectieve dosis. De biokinetiek is de grootste onzekerheid, niet de camera.',
      terms: ['Dosimetrie', 'Effectieve dosis', 'Activiteit'],
    },
    {
      slug: 'waarom-99mtc',
      title: 'Waarom 99mTc het werkpaard is',
      goal: 'U legt uit waarom één nuclide de helft van de nucleaire diagnostiek doet.',
      minutes: 8,
      paragraphs: [
        'Technetium-99m is bijna te mooi om waar te zijn. Het vervalt met een halveringstijd van 6,01 uur—lang genoeg om een dag te werken, kort genoeg om de patiënt niet lang bloot te stellen. Het heeft één dominante gamma bij 140 keV, precies waar een gammacamera gevoelig is en waar weefsel nog niet te veel verstrooit. En het is metaal dat zich aan bijna elke chemie laat hangen.',
        'De bron is een generator: 99Mo (T½ 66 uur) vervalt in een kolom tot 99mTc, dat met zoutoplossing wordt uitgespoeld—elutie. Een generator gaat ongeveer een week mee, met een elutie elke ochtend; de opbrengst loopt in die week terug omdat het moedernuclide vervalt.',
        'Die 140 keV is geen detail. Bij lagere energie verstrooit het foton in het lichaam en verlies je contrast; bij hogere energie wordt de loodafscherming onpraktisch zwaar en de detectie in de camera minder efficiënt. 140 keV is een compromis dat toevallig precies goed valt.',
        'De beperking is de biologie, niet de fysica: 99mTc is een vreemd metaal in het lichaam en moet aan een drager worden gehangen (MDP voor bot, MAG3 voor nieren, sestamibi voor het hart). Elk van die dragers heeft eigen kinetiek, eigen kwaliteitscontrole en eigen valkuilen—en dat is de reden dat het hotlab meer is dan een generator en een spuit.',
      ],
      keyPoint:
        '99mTc: T½ 6,01 uur, 140 keV, uit een 99Mo-generator. De fysica is bijna ideaal; de uitdaging zit in de labeling en de kwaliteitscontrole.',
      check: {
        question: 'Waarom is 140 keV juist gunstig voor een gammacamera?',
        options: [
          'Het is de hoogste energie die een camera kan meten',
          'Het is laag genoeg om goed gedetecteerd te worden en hoog genoeg om niet te veel te verstrooien',
          'Het is de energie waarbij 99mTc het snelst vervalt',
          'Het is de enige energie die lood tegenhoudt',
        ],
        answer: 1,
        explanation:
          'Lager geeft meer verstrooiing en minder contrast; hoger vraagt onpraktisch zware afscherming en geeft minder detectie-efficiëntie. 140 keV zit in het gunstige midden.',
      },
      terms: ['Generatorsysteem', 'Halveringstijd'],
    },
  ],
  'mod-hotlab': [
    {
      slug: 'generator-en-elutie',
      title: 'De generator: elutie, opbrengst en het moedernuclide',
      goal: 'U bepaalt wanneer een generator nog bruikbaar is en waarom de ochtendelutie anders is dan de middagelutie.',
      minutes: 9,
      paragraphs: [
        'Een 99Mo/99mTc-generator is een kolom met moedernuclide op een drager. 99Mo vervalt (T½ 66 uur) tot 99mTc, dat zich in de kolom ophoopt tot een evenwicht: na ongeveer vier halveringstijden van het dochter (24 uur bij 99mTc) is er niet méér te halen dan de verhouding toelaat.',
        'Daarom levert de eerste elutie van de ochtend het meest en elke volgende minder. Een generator die 24 uur heeft gestaan, zit dicht bij dat evenwicht; een generator die twee uur eerder is geëlueerd, geeft een fractie. De opbrengst hangt dus aan tijd en aan de leeftijd van de generator, niet aan geluk.',
        'De vuistregel voor de houdbaarheid: een generator is bruikbaar zolang de 99Mo-activiteit genoeg dochter oplevert voor de geplande onderzoeken, en de fabrikant geeft daarvoor een uiterste elutiedatum. Wie de opbrengst iedere ochtend noteert, ziet die curve aflopen en kan een week vooruit plannen in plaats van pas de volgende ochtend te ontdekken dat het niet meer lukt.',
        'Eén kwaliteitspunt dat vaak wordt overgeslagen: 99Mo lekt bij een versleten kolom door in het eluaat. Daarom meet de kwaliteitscontrole niet alleen de 99mTc-opbrengst maar ook het 99Mo-doorslagpercentage, met een eigen grens. Te veel doorslag betekent een nieuwe generator, geen grotere activiteit.',
      ],
      keyPoint:
        'De ochtendelutie is de grootste; de opbrengst daalt met elke elutie en met de leeftijd van de generator. Controleer ook het 99Mo-doorslag, niet alleen de opbrengst.',
      check: {
        question: 'Waarom geeft de tweede elutie op dezelfde ochtend minder 99mTc dan de eerste?',
        options: [
          'De kolom raakt uitgeput aan 99Mo',
          'Er heeft zich sinds de vorige elutie te weinig nieuw 99mTc opgebouwd',
          'De zoutoplossing is kouder',
          'Het eluaat bevat meer 99Mo',
        ],
        answer: 1,
        explanation:
          'De 99Mo-activiteit is nauwelijks veranderd in twee uur. Wat ontbreekt is de dochter die sinds de vorige elutie had moeten aangroeien; na een paar uur is dat maar een fractie van een volle dag.',
      },
      terms: ['Generatorsysteem', 'Halveringstijd'],
    },
    {
      slug: 'labelen-en-rendement',
      title: 'Labelen: rendement, zuiverheid en wat er mis kan gaan',
      goal: 'U rekent een labelingrendement uit en weet wat radiochemische zuiverheid betekent voor het beeld.',
      minutes: 10,
      paragraphs: [
        'Labelen is het vastmaken van 99mTc aan een dragermolecuul, meestal met een reductiemiddel dat het pertechnetaat omzet in een reactieve vorm. Het deel dat aan de drager zit heet gebonden; de rest blijft vrij pertechnetaat. Het rendement is gebonden activiteit gedeeld door de totale activiteit, in procenten.',
        'Vrij pertechnetaat is niet onschuldig. Het gaat naar de schildklier, de maagslijmhuid en de speekselklieren—organen die het actief opnemen. Een botscan met 5 % vrij pertechnetaat laat een schildklier oplichten die er niet hoort, en in het slechtste geval leest iemand dat als metastase. Daarom is radiochemische zuiverheid geen administratieve checkbox.',
        'De gebruikelijk eis ligt rond 90–95 % gebonden, afhankelijk van de kit en het farmacopee-voorschrift. Meten gebeurt met chromatografie: een strook waar gebonden en vrij zich verschillend gedragen, waarna je de twee delen meet. Het is een eenvoudige proef die je elke bereiding opnieuw doet, omdat elke bereiding anders kan uitpakken.',
        'Wat misgaat: te weinig reductiemiddel (weinig binding), te veel (colloidaal 99mTc dat in de lever blijft hangen), te lang wachten (rendement loopt terug), of lucht in de fles (oxidatie). Geen van die fouten is zichtbaar in de activiteitsmeter—je ziet ze alleen als je de zuiverheid meet.',
      ],
      keyPoint:
        'Rendement = gebonden / totaal. Onder de ~90–95 % gebonden is de bereiding niet bruikbaar; vrij pertechnetaat geeft fysiologische opname die als pathologie kan worden gelezen.',
      check: {
        question:
          'Een bereiding heeft 900 MBq totaal, waarvan 810 MBq aan de drager gebonden is. Wat is het rendement?',
        options: ['81 %', '90 %', '95 %', '99 %'],
        answer: 1,
        explanation: '810 / 900 = 0,90, dus 90 %. Precies op de ondergrens van wat voor veel kits acceptabel is.',
      },
      terms: ['Hotlab', 'Activiteit'],
    },
    {
      slug: 'aseptisch-werken',
      title: 'Aseptisch werken onder tijdsdruk',
      goal: 'U past de aseptische regels toe in een handeling die ook stralingshygiënisch moet kloppen.',
      minutes: 8,
      paragraphs: [
        'Een tracer gaat intraveneus, dus elke bereiding is een bereiding voor injectie. Dat betekent werken volgens de regels van aseptisch werken: handhygiëne, desinfectie van de fles, geen aanraking van de naaldpunt, en een schone werkplek. De stralingsbescherming komt daar bovenop, niet in de plaats ervan.',
        'De spanning zit in de combinatie. Afscherming dwingt je handen achter lood, wat de bewegingen onhandig maakt; tijdsdruk door verval duwt naar snelheid; en de aseptische regels vragen om rust. Wie sneller gaat dan zijn techniek toelaat, raakt de naald aan of desinfecteert half—en dan is de bereiding niet meer steriel, hoe netjes het label ook is.',
        'De praktijkoplossing is voorbereiding: alles wat je nodig hebt binnen handbereik en in de juiste volgorde, de spuit klaar, de desinfectie gedaan voordat de afscherming dichtgaat. De handeling zelf is dan kort en saai—en saai is precies goed.',
        'Voor de kwaliteit van het product geldt: een bereiding die aseptisch twijfelachtig is, wordt niet gebruikt, ook niet bij een perfect rendement. De twee controles zijn onafhankelijk en beide bindend.',
      ],
      keyPoint:
        'Bereid de handeling voor zodat de beweging onder de afscherming kort en saai is. Aseptische twijfel betekent afkeuren, ongeacht het rendement.',
      terms: ['Hotlab'],
    },
    {
      slug: 'kwaliteitscontrole',
      title: 'De drie controles: zuiverheid, activiteit, en de patiënt',
      goal: 'U noemt de drie controles die elke bereiding doorgaat en wat elk ervan uitsluit.',
      minutes: 8,
      paragraphs: [
        'Voor een dosis de deur uit gaat, zijn er drie vragen. Is de activiteit op het juiste tijdstip de juiste? Zit er geen 99Mo-doorslag en geen te grote fractie vrij pertechnetaat in? En is de bereiding steriel en vrij van deeltjes?',
        'De activiteitscontrole lijkt triviaal en is dat niet. De meter meet op het moment van meten, het label zegt het moment van toedienen, en het verschil ertussen is verval. Een dosis die om 10:00 klopt, kan om 14:00 te laag zijn—en dat is de meest voorkomende fout in de keten, omdat niemand hem als fout herkent.',
        'Zuiverheid en doorslag zijn de twee chemische controles; steriliteit is de procescontrole. Die laatste kun je niet meten per dosis (een kweek duurt dagen), dus die borg je met de manier van werken en met periodieke controles van de werkplek. Dat is de reden dat aseptisch werken streng is: het is de enige controle die je niet achteraf kunt doen.',
        'De derde vraag in de titel is de patiënt: klopt de tracer bij de indicatie, de activiteit bij het protocol, en is er iets wat de opname kan verstoren (jodiumhoudend contrast, recente behandeling, zwangerschap)? Die vraag stel je voordat je doseert, niet erna.',
      ],
      keyPoint:
        'Drie controles: activiteit op het juiste tijdstip, radiochemische zuiverheid inclusief 99Mo-doorslag, en steriliteit via proces. Plus de vraag of tracer en activiteit bij deze patiënt passen.',
      check: {
        question: 'Welke controle kun je niet per dosis achteraf uitvoeren?',
        options: ['De activiteit', 'Het 99Mo-doorslag', 'De radiochemische zuiverheid', 'De steriliteit'],
        answer: 3,
        explanation:
          'Een kweek duurt dagen. Steriliteit borg je met aseptisch werken en periodieke controle van de werkplek; de andere drie meet je per bereiding.',
      },
      terms: ['Hotlab', 'Activiteit'],
    },
    {
      slug: 'foutenfouten',
      title: 'Vijf fouten die er in het hotlab toe doen',
      goal: 'U herkent de vijf fouten die het vaakst tot een onbruikbaar beeld of een onveilige dosis leiden.',
      minutes: 9,
      paragraphs: [
        'Eén: rekenen met de verkeerde tijd. Zie de les over halveringstijd—het is de meest voorkomende fout en de moeilijkste om te zien, omdat het getal op het label er correct uitziet.',
        'Twee: verkeerde tracer bij de verkeerde kit. De namen lijken op elkaar, de verpakkingen ook, en de gevolgen zijn een niet-diagnostisch beeld of een verkeerde biologische verdeling. Dubbele controle van kit en tracer, hardop, is de goedkoopste maatregel die er is.',
        'Drie: de kwaliteitscontrole overslaan "omdat het de vorige keer ook goed was". Elke bereiding is een nieuwe bereiding; de vorige zegt niets over deze.',
        'Vier: te veel activiteit toedienen om een onduidelijk beeld te redden. Meer activiteit geeft meer counts, maar ook meer dosis en vaak meer verstrooiing; het lost de vraag niet op als de collimator of de timing niet klopt.',
        'Vijf: de patiënt niet voorbereiden. Jodiumhoudend contrast, een recente schildklierbehandeling of een niet nuchtere patiënt kan een beeld onbruikbaar maken—en dat ontdek je pas als de camera klaar is.',
      ],
      keyPoint:
        'De vijf: verkeerde tijd, verkeerde kit, overgeslagen QC, compenseren met activiteit, en de patiënt niet voorbereid. Vier ervan zijn procesfouten, geen kennisproblemen.',
      terms: ['Hotlab', 'Generatorsysteem'],
    },
    {
      slug: 'afval-en-logistiek',
      title: 'Afval en logistiek bij korte halveringstijd',
      goal: 'U legt uit waarom radioactief afval in de nucleaire geneeskunde meestal "wachten" betekent.',
      minutes: 7,
      paragraphs: [
        'Afval met een halveringstijd van uren is geen langdurig probleem: het is een wachtprobleem. 99mTc-restanten zijn na tien halveringstijden—ongeveer tweeënhalve dag—verwaarloosbaar, dus de standaard is opslaan tot de activiteit onder de vrijgavegrens zit en dan als gewoon afval afvoeren, volgens de regels van de instelling en de vergunning.',
        'Dat vraagt ruimte, niet techniek: een afgeschermde, geventileerde opslag waar niemand per ongeluk bij kan, met een administratie die bijhoudt wat erin zit en wanneer het eruit mag. De fout die hier wordt gemaakt is niet stralingskundig maar administratief: iets eruit halen zonder te controleren of de wachttijd verstreken is.',
        'Dezelfde korte halveringstijd bepaalt de logistiek van de dag. Een 18F-productie uit een cyclotron op twee uur afstand is na transport grotendeels vervallen; daarom staat een FDG-afdeling dicht bij een cyclotron of heeft ze er zelf een. Bij 68Ga uit een generator (T½ 68 minuten) is de afstand tot de generator de beperkende factor.',
        'Voor de therapistoffen ligt het anders: 177Lu heeft een halveringstijd van 6,6 dagen, dus afval, besmetting en logistiek zijn daar een ander verhaal met dezelfde regels. Het onderscheid tussen "kort" en "lang" bepaalt of je een wachtruimte nodig hebt of een afvalstroom met vergunning.',
      ],
      keyPoint:
        'Korte halveringstijd maakt afval tot een wachtprobleem met een administratie. De afstand tot de cyclotron of generator bepaalt de dagplanning.',
      terms: ['Halveringstijd', 'Generatorsysteem'],
    },
  ],
  'mod-interpretatie': [
    {
      slug: 'systematisch-lezen',
      title: 'Systematisch lezen: een PET/CT in vaste volgorde',
      goal: 'U loopt een PET/CT af in een vaste volgorde zodat u niets vergeet en niets dubbel doet.',
      minutes: 11,
      paragraphs: [
        'Een PET/CT lees je niet door naar de mooiste afbeelding te kijken. De volgorde die in de opleiding wordt aangeleerd is er een van uitsluiten: eerst de kwaliteit (is de opname technisch bruikbaar?), dan de fysiologische verdeling (wat hoort er te zien te zijn?), dan de laesies (wat wijkt af?), en pas dan de vraag van de aanvrager.',
        'Begin bij de kwaliteit omdat een slechte opname de rest onbetrouwbaar maakt: patiënt bewogen, te weinig counts, verkeerde uptake-tijd, of contrast in de buurt van de tracer. Een laesie die je op een bewogen beeld ziet, is misschien een artefact; een laesie die je op een goede opname niet ziet, is er niet.',
        'De fysiologische verdeling is uw referentie. FDG hoort in de hersenen, het hart (wisselend), de lever, de nieren en de blaas; PSMA in de speekselklieren, de lever, de nieren en de darm. Wie die kaart in zijn hoofd heeft, ziet afwijkingen als afwijking—en niet als "opname die er nou eenmaal is".',
        'Daarna komt het vergelijken met de CT: is de hete plek ook structureel zichtbaar, of is het een functie zonder morfologie? En omgekeerd: is de afwijking op CT heet op PET, of koud? Dat verschil—discordantie—is vaak de klinisch belangrijkste bevinding.',
      ],
      keyPoint:
        'Vaste volgorde: kwaliteit → fysiologie → laesies → vraag van de aanvrager. De fysiologische kaart is je referentie, niet je startpunt.',
      check: {
        question: 'Waarom lees je de kwaliteit van de opname eerst?',
        options: [
          'Omdat de kwaliteit in het verslag moet staan',
          'Omdat een technisch slechte opname alle volgende stappen onbetrouwbaar maakt',
          'Omdat de CT anders niet te beoordelen is',
          'Omdat de vraag van de aanvrager dan duidelijker is',
        ],
        answer: 1,
        explanation:
          'Beweging, te weinig counts of een verkeerde uptake-tijd veranderen de betekenis van wat je daarna ziet. Eerst vaststellen of het beeld bruikbaar is, dan pas interpreteren.',
      },
      terms: ['PET', 'SUV'],
    },
    {
      slug: 'suv-en-wat-het-niet-zegt',
      title: 'SUV: wat het getal wel en niet betekent',
      goal: 'U relativeert een SUV-waarde met drie factoren die hem beïnvloeden.',
      minutes: 10,
      paragraphs: [
        'SUV staat voor Standardized Uptake Value: de activiteit in een regio, gecorrigeerd voor de toegediende dosis en het lichaamsgewicht van de patiënt. Het maakt opnames van verschillende patiënten enigszins vergelijkbaar, en het is daarom populair in verslagen en trials.',
        'Maar SUV is een verhouding met drie zwakke plekken. Het gewicht is een ruwe maat voor het volume waarin de tracer zich verdeelt; bij obesitas geeft de formule een te hoge waarde, bij cachexie een te lage. De uptake-tijd verschilt per protocol en tussen scans van dezelfde patiënt. En de regio-trekening (hoe teken je de ROI?) is deels handwerk, dus deels onnauwkeurig.',
        'Daar komt bij dat SUV een puntmeting is in een dynamisch proces. Een laesie met een lage SUV kan agressief zijn; een ontsteking kan een hoge SUV hebben. De waarde is een hulpmiddel bij het vergelijken van dezelfde laesie in de tijd, op dezelfde scanner, met hetzelfde protocol—niet een diagnose.',
        'Gebruik SUV dus als trend, niet als drempel. Een daling van 30 % tussen twee scans kan behandelingseffect zijn; dezelfde waarde op twee verschillende scanners kan scannerdrift zijn. Wie dat onderscheid maakt, voorkomt dat een getal een beslissing neemt die de clinicus zou moeten nemen.',
      ],
      keyPoint:
        'SUV is een trend, geen diagnose. Vergelijk dezelfde laesie, dezelfde scanner, hetzelfde protocol—en twijfel bij verschillen die net zo goed techniek kunnen zijn.',
      check: {
        question: 'Twee PET-scans van dezelfde patiënt, zes maanden uit elkaar, verschillende scanners. SUV daalt 15 %. Wat concludeert u?',
        options: [
          'De behandeling slaat aan',
          'De ziekte is progressief',
          'Het verschil kan net zo goed scanner- of protocolverschil zijn',
          'De laesie is verdwenen',
        ],
        answer: 2,
        explanation:
          'Bij 15 % en een andere scanner is het verschil niet te onderscheiden van technische variatie. Herhaal op dezelfde scanner met hetzelfde protocol, of beoordeel met de CT en de kliniek erbij.',
      },
      terms: ['SUV', 'PET'],
    },
    {
      slug: 'fysiologische-opname',
      title: 'Fysiologische opname: de kaart die je moet kennen',
      goal: 'U noemt per tracer de organen die normaal oplichten, zodat u ze niet als afwijking leest.',
      minutes: 9,
      paragraphs: [
        'Elke tracer heeft een normale kaart. FDG gaat naar de hersenen (hoog, altijd), het hart (wisselend, afhankelijk van substraat), de lever, de nieren, de urinewegen en de darm (wisselend). Na een maaltijd of inspanning verschuift die kaart—spieren worden heet, bruin vet wordt heet.',
        'PSMA heeft een andere kaart: speekselklieren, traanklieren, lever, milt, nieren, dunne darm en blaas. Dat is deels echte expressie van het eiwit in die weefsels en deels excretie. Een hete speekselklier is dus geen metastase; een hete lymfeklier in de hals wel een vraag.',
        'Botscans (99mTc-MDP) laten het hele skelet zien, met meer opname waar bot actief remodeleert: gewrichten, wervelkolom, en de insertieplaatsen van pezen. Ook de nieren en blaas lichten op. Symmetrische opname in een gewricht is meestal degeneratief; asymmetrisch en nieuw is een vraag.',
        'De regel is: leer per tracer drie organen die altijd oplichten en twee die wisselen. Wie dat paraat heeft, besteedt zijn aandacht aan de plekken die van de kaart afwijken—en dat is precies waar de diagnose zit.',
      ],
      keyPoint:
        'Per tracer: drie organen die altijd oplichten en twee die wisselen. Afwijking van de kaart is de vraag; op de kaart is de achtergrond.',
      terms: ['Tracer', 'PET'],
    },
    {
      slug: 'artefacten',
      title: 'Artefacten: beweging, verzwakking en de bijna-laesie',
      goal: 'U herkent de drie artefacten die het vaakst een schijnlaesie of een gemiste laesie veroorzaken.',
      minutes: 10,
      paragraphs: [
        'Beweging is artefact nummer één. Ademhaling beweegt de longbases en de lever; wie 30 seconden niet stil ligt, smeert een kleine longlaesie uit tot een vage vlek of laat hem helemaal verdwijnen. Ademhalingscorrectie helpt, maar niet altijd, en dan zie je op PET een laesie die op CT op een iets andere plek zit.',
        'Verzwakking is nummer twee. PET-fotonen worden in weefsel verzwakt; de CT wordt gebruikt om dat te corrigeren. Zit er metaal in de buurt (tandvulling, heupprothese, pacemaker), dan is de correctie lokaal fout en kan een koude of hete plek ontstaan die er niet is. Kijk altijd naar de CT bij een verdachte plek naast metaal.',
        'Nummer drie is de patiënt zelf: hoge bloedglucose verlaagt de FDG-opname in tumor maar niet in de hersenen, waardoor de verhouding verschuift. Insulinegebruik vlak voor de scan kan spieropname geven en het contrast verkleinen. Beide veranderen de interpretatie zonder dat er iets mis is met de scanner.',
        'De vuistregel: een artefact zit op een plek waar je het kunt verwachten—naast metaal, in een@bewegend orgaan, bij een extreme glucose. Een echte laesie zit waar je hem niet verwacht. Verplaats de vraag van "is dit heet" naar "kan dit heet zijn?"',
      ],
      keyPoint:
        'Drie artefacten: beweging, verzwakkingsfout naast metaal, en patiëntfactoren als glucose en insuline. Een artefact zit waar je het kunt verwachten.',
      check: {
        question:
          'Een hete plek in de longbasis op PET, net boven de lever, op CT niet goed te zien. Wat is de eerste verdenking?',
        options: ['Een longmetastase', 'Bewegingsartefact door ademhaling', 'Een verzwakkingsfout door bot', 'Een fysiologische opname'],
        answer: 1,
        explanation:
          'De longbasis beweegt met de ademhaling en ligt naast de lever; een hete plek die op CT niet terug te vinden is, is eerst een bewegingsartefact. Herhaal of bekijk de ademhalingscorrectie voordat je een metastase noteert.',
      },
      terms: ['PET', 'SUV'],
    },
    {
      slug: 'spect-versus-pet',
      title: 'SPECT of PET: wanneer welk apparaat',
      goal: 'U kiest op basis van tracer, resolutie en beschikbaarheid het juiste apparaat.',
      minutes: 8,
      paragraphs: [
        'PET detecteert twee fotonen die gelijktijdig in tegengestelde richting vrijkomen (annihilatie) en is daardoor gevoeliger en ruimtelijk scherper dan SPECT, dat één foton per verval detecteert met een collimator. Dat verschil in fysica bepaalt de inzet: PET voor kleine laesies en kwantificering, SPECT voor beschikbaarheid en voor tracers die geen positron hebben.',
        'SPECT heeft een groot praktisch voordeel: de generator staat op de afdeling, de tracer is goedkoop, en de halveringstijd van 99mTc past bij een werkdag. Voor bot, nier, schildklier en long (V/Q) is SPECT/CT nog steeds de standaard, en niet omdat PET slechter is, maar omdat de tracer er niet is.',
        'PET wint waar de vraag fijnmazig is: kleine lymfeklieren, hersenopname, therapierespons. De prijs is logistiek (cyclotron of generator voor 68Ga), duurder en een lagere beschikbaarheid. In de praktijk is de keuze dus vaak een combinatie van klinische vraag en wat er in de buurt staat.',
        'Voor theranostiek is de koppeling expliciet: een diagnostische scan met 68Ga-PSMA en een therapie met 177Lu-PSMA richten zich op hetzelfde target. Daar is niet "PET of SPECT" de vraag, maar "past de diagnostische tracer bij de therapeutische?"—en dat is een vraag over chemie, niet over camera.',
      ],
      keyPoint:
        'PET: gevoeliger en scherper, logistiek zwaarder. SPECT: beschikbaar, goedkoop, 99mTc. Theranostiek koppelt de diagnostische tracer aan de therapeutische.',
      terms: ['PET', 'SPECT', 'Theranostiek'],
    },
    {
      slug: 'rapporteren',
      title: 'Rapporteren: wat de aanvrager echt nodig heeft',
      goal: 'U schrijft een PET-verslag dat de klinische vraag beantwoordt in de eerste zin.',
      minutes: 9,
      paragraphs: [
        'Een verslag begint met de vraag, niet met de techniek. "Vraag: respons op behandeling na vier kuren, PSMA-PET" is informatie; "er is 3 MBq/kg 68Ga-PSMA toegediend" is dat ook, maar niet degene die de aanvrager als eerste nodig heeft.',
        'Daarna de bevindingen in de volgorde van de vraag, met de vergelijking erbij: groter, kleiner, heter, heter? Een verslag dat alleen de huidige scan beschrijft, laat de clinicus zelf het verschil uitzoeken—en dat is precies het werk dat de nucleair geneeskundige doet.',
        'De conclusie is één of twee zinnen en gaat over de vraag: is er respons, progressie of stabiele ziekte? Zijn er nieuwe laesies? Verandert het beleid? Onzekerheid hoort erbij, in gewone taal: "niet te onderscheiden van ontsteking" is beter dan een SUVegetal zonder betekenis.',
        'Wat er niet in hoort: een lijst met alle hete plekken zonder weging, en een conclusie die de vraag niet beantwoordt. De aanvrager leest de conclusie; de bevindingen zijn de onderbouwing, niet het doel.',
      ],
      keyPoint:
        'Begin met de vraag, vergelijk met de vorige scan, en eindig met een conclusie die de vraag beantwoordt. Onzekerheid in gewone taal.',
      terms: ['PET', 'SUV'],
    },
    {
      slug: 'respons-criteria',
      title: 'Respons meten: waarom "minder heet" geen criterium is',
      goal: 'U legt uit waarom responscriteria bestaan en wat ze niet kunnen.',
      minutes: 9,
      paragraphs: [
        'Respons meten lijkt eenvoudig: is de tumor kleiner of minder heet? In trials is dat te vaag, dus bestaan er criteria—PERCIST voor PET, RECIST voor CT, en voor PSMA-bestraling de E-PSMA-criteria. Ze leggen vast welke laesies meetellen, hoe je meet en vanaf welk verschil je van respons spreekt.',
        'Dat is nuttig omdat het vergelijkbaar maakt: twee ziekenhuizen die dezelfde criteria gebruiken, kunnen elkaars resultaten lezen. Het is ook beperkend: criteria zijn ontworpen voor populaties, en voor één patiënt kan een afwijking van 20 % net buiten de drempel klinisch veel betekenen.',
        'De belangrijkste beperking is dat "minder heet" niet hetzelfde is als "minder tumor". Een ontsteking wordt ook minder heet als de behandeling werkt; een tumor die dood weefsel bevat, kan op PET koud zijn terwijl er nog tumorcellen zitten. En een nieuwe laesie die klein is, valt soms onder de drempel terwijl hij prognostisch wel uitmaakt.',
        'Gebruik criteria dus als gezamenlijke taal, niet als rechter. Het verslag hoort zowel de formele respons als de klinische lezing te geven, en waar die twee uiteenlopen, is dat de belangrijkste zin van het verslag.',
      ],
      keyPoint:
        'Criteria (PERCIST, RECIST) maken respons vergelijkbaar tussen centra, maar zijn populatiedrempels. Wijk je af voor deze patiënt, zeg dat dan expliciet.',
      terms: ['SUV', 'PET'],
    },
    {
      slug: 'herhalen-en-twijfelen',
      title: 'Wanneer je een scan herhaalt (en wanneer niet)',
      goal: 'U weegt de informatie van een herhaalscan tegen de extra dosis en tijd.',
      minutes: 7,
      paragraphs: [
        'Een herhaalscan kost een nieuwe dosis, een nieuwe wachttijd en een nieuwe plek in de planning. De vraag is dus niet "kan het beter", maar "verandert de uitkomst het beleid".',
        'Herhalen is zinvol bij een technisch mislukte opname (beweging, te weinig counts), bij een artefact dat de vraag raakt, en bij een bevinding die niet past bij de kliniek en waarvan de uitslag het beleid bepaalt. Herhalen is meestal niet zinvol om een getal preciezer te maken dat de beslissing toch niet verandert.',
        'Bij therapie is de timing belangrijker dan de techniek. Een scan te vroeg na de behandeling meet ontsteking en niet-effect; te laat meet gemiste tijd. De protocollen per tumor type bestaan precies om die timing vast te leggen, en afwijken vraagt een reden.',
        'Dezelfde afweging geldt voor de CT die met de PET meekwam: soms is een extra CT met contrast nuttiger dan een tweede PET, en dat is een keuze die je met de aanvrager maakt, niet alleen.',
      ],
      keyPoint:
        'Herhaal als de uitslag het beleid verandert, niet om een getal preciezer te maken. Bij therapie is timing belangrijker dan techniek.',
      terms: ['PET', 'Effectieve dosis'],
    },
  ],
  'mod-theranostiek': [
    {
      slug: 'van-diagnose-naar-therapie',
      title: 'Van diagnostiek naar therapie: het theranostische paar',
      goal: 'U legt uit waarom hetzelfde target voor scan en therapie een ander gesprek oplevert.',
      minutes: 10,
      paragraphs: [
        'Theranostiek is het gebruik van hetzelfde moleculaire target voor diagnostiek en therapie. 68Ga-PSMA laat zien waar prostaatkankercellen zitten; 177Lu-PSMA brengt straling naar precies die plekken. Het verschil tussen de twee is het radionuclide, niet het molecuul.',
        'Dat klinkt als een elegante twee-eenheid en is in de praktijk een reeks afwegingen. De diagnostische tracer heeft een korte halveringstijd en een lage massa; de therapeutische heeft een langere halveringstijd, een hogere activiteit en een ander stralingssoort (bèta of alfa). De opname op de scan voorspelt dus de verdeling, niet de dosis.',
        'De echte winst van het paar is selectie: een patiënt bij wie de scan geen PSMA-opname in de tumor laat zien, heeft waarschijnlijk geen baat bij PSMA-therapie. Dat is een test die de behandeling voorkomt—en dat is even waardevol als een behandeling die werkt.',
        'Daar hoort de eerlijke kant bij: opname op de scan betekent niet automatisch respons, en respons betekent niet automatisch overleving. Theranostiek is een hulpmiddel om de juiste patiënt te kiezen, geen garantie.',
      ],
      keyPoint:
        'Theranostiek: hetzelfde target, een ander radionuclide. De scan voorspelt de verdeling en selecteert de patiënt, niet de dosis of de uitkomst.',
      check: {
        question: 'Wat is de belangrijkste functie van de diagnostische PSMA-scan vóór 177Lu-therapie?',
        options: [
          'De dosis voor de therapie berekenen',
          'Selecteren of de tumor het target tot expressie brengt',
          'De nierfunctie meten',
          'De halveringstijd van 177Lu bepalen',
        ],
        answer: 1,
        explanation:
          'De scan toont of de tumor PSMA tot expressie brengt. Zonder opname is de kans op baat klein; dat is de selecterende functie. De dosis bereken je met dosimetrie, niet met de scan alleen.',
      },
      terms: ['Theranostiek', 'Dosimetrie'],
    },
    {
      slug: 'psma',
      title: 'PSMA: een target met een eigen kaart',
      goal: 'U noemt de organen met fysiologische PSMA-opname en waarom dat voor therapie extra telt.',
      minutes: 9,
      paragraphs: [
        'PSMA (prostaat-specifiek membraanantigeen) is een eiwit dat sterk tot expressie komt in prostaatkankercellen—en, minder bekend, in speekselklieren, traanklieren, nieren, lever en dunne darm. Dat is geen bijwerking van de tracer; het is biologie.',
        'Voor diagnostiek is die kaart een referentie: een hete speekselklier is normaal, een hete lymfeklier in de hals is een vraag. Voor therapie is dezelfde kaart een dosisprobleem: de speekselklieren en de nieren krijgen straling mee, en dat bepaalt de grenzen van wat je kunt geven.',
        'De nieren zijn de belangrijkste rem. 177Lu-PSMA wordt via de nieren uitgescheiden, en de nierdosis is de beperkende factor bij herhaalde cycli. Daarom hoort bij elke kuur een nierfunctie, en bij twijfel dosimetrie in plaats van een vaste activiteit.',
        'De les is breder dan PSMA: elk target dat in tumor tot expressie komt, komt vaak ook ergens anders voor. Het verschil tussen diagnostiek en therapie is dat dezelfde opname bij therapie een dosislimiet wordt.',
      ],
      keyPoint:
        'PSMA zit ook in speekselklieren, lever, nieren en darm. Bij therapie is de nierdosis de beperkende factor, niet de tumoropname.',
      terms: ['Theranostiek', 'Dosimetrie'],
    },
    {
      slug: 'prrt',
      title: 'PRRT: peptide-receptor radionuclide therapie',
      goal: 'U legt uit hoe PRRT werkt en waarom de nieren ook hier de grens bepalen.',
      minutes: 9,
      paragraphs: [
        'PRRT gebruikt een peptide dat bindt aan somatostatine-receptoren, die in goed gedifferentieerde neuro-endocriene tumoren sterk tot expressie komen. Met 177Lu (of 90Y) eraan is het een gerichte bestraling van binnenuit, meestal in vier cycli met tussenpozen van enkele weken.',
        'Het peptide wordt, net als bij PSMA, deels via de nieren uitgescheiden. De nieren krijgen daardoor een aanzienlijke dosis, en dat is dezelfde beperking als bij PSMA-therapie: de nierfunctie bepaalt hoeveel cycli er mogelijk zijn. Aminozureninfusie tijdens de toediening beschermt de tubuli en is onderdeel van het protocol.',
        'De bijwerkingen zijn deels endocrinologisch: somatostatine-analoga beïnvloeden de hormoonhuishouding, en de tumor zelf kan hormonen gaan lekken. Daarom is de behandeling een samenwerking tussen nucleaire geneeskunde en endocrinologie, niet een solo-handeling.',
        'De respons is vaak niet "de tumor is weg" maar "de tumor groeit niet meer". Dat is bij neuro-endocriene tumoren een reëel en waardevol doel, en het is de reden dat progressievrije overleving vaker het eindpunt is dan volledige respons.',
      ],
      keyPoint:
        'PRRT: peptide + 177Lu/90Y tegen somatostatine-receptoren. Nierbescherming met aminozuren is onderdeel van het protocol; nierfunctie bepaalt het aantal cycli.',
      terms: ['Theranostiek', 'Dosimetrie'],
    },
    {
      slug: 'dosimetrie-per-patient',
      title: 'Dosimetrie per patiënt',
      goal: 'U beargumenteert waarom een vaste activiteit een compromis is en wanneer dosimetrie beter is.',
      minutes: 11,
      paragraphs: [
        'De meeste therapieprotocollen werken met een vaste activiteit per vierkante meter of per kilogram, of met een vast aantal GBq per cyclus. Dat is praktisch en reproduceerbaar, en het is gebaseerd op populatiegemiddelden. Voor de gemiddelde patiënt klopt het; voor de patiënt voor u soms niet.',
        'Dosimetrie per patiënt doet het omgekeerde: het meet de activiteit in organen over de tijd (met seriële scans of met een scanner na toediening), rekent die om naar cumulatieve activiteit en vervolgens naar orgaandosis, en past de activiteit aan op de grens die u wilt respecteren—meestal het beenmerg of de nier.',
        'Dat kost tijd en scans, en het is niet voor elke patiënt nodig. Het is waardevol bij hoge activiteiten, bij herhaalde cycli, bij een afwijkende nierfunctie of bij een patiënt die eerder beenmerg-belastende therapie had. Daar is de vraag niet "wat is gemiddeld", maar "wat kan deze patiënt verdragen".',
        'De eerlijke grens: dosimetrie is niet overal beschikbaar en de modellen hebben onzekerheid. De keuze tussen vaste activiteit en dosimetrie is dus een afweging van beschikbaarheid, tijd en risico—en hoort in het protocol te staan, niet per patiënt opnieuw te worden bedacht.',
      ],
      keyPoint:
        'Vaste activiteit is een populatiegemiddelde; dosimetrie past de dosis aan op de orgaangrens van deze patiënt. Beide zijn verdedigbaar als de keuze in het protocol staat.',
      terms: ['Dosimetrie', 'Effectieve dosis'],
    },
    {
      slug: 'alfa-versus-beta',
      title: 'Alfa of bèta: de stralingssoort',
      goal: 'U vergelijkt alfa- en bèta-emitters op dracht, dosis en logistiek.',
      minutes: 9,
      paragraphs: [
        'Bèta-emitters zoals 177Lu en 90Y dragen hun energie over enkele millimeters tot een centimeter. Dat betekent dat ze ook cellen raken die niet zelf de tracer binden—het "cross-fire"-effect—wat nuttig is bij een heterogene tumor en hinderlijk bij klein weefsel dat je wilt sparen.',
        'Alfa-emitters zoals 225Ac en 223Ra dragen hun energie over enkele cel-diameters. Ze zijn dodelijker per verval en laten het omringende weefsel met rust, maar ze vragen een target dat op vrijwel elke tumorcel zit: één gemiste cel is één overlevende. De heterogeniteit van de tumor wordt dus ineens een groter probleem.',
        'De logistiek verschilt enorm. 177Lu heeft een halveringstijd van 6,6 dagen en is redelijk te transporteren; 225Ac heeft een halveringstijd van 10 dagen maar een dochtersketen met alfa-emitters, waardoor de afscherming en de afvalstroom complexer zijn. 223Ra wordt gebruikt bij botmetastasen en heeft eigen regels voor veiligheid en afval.',
        'De keuze is dus niet "alfa is beter". Het is een afweging van tumorheterogeniteit, orgaansparing, beschikbaarheid en logistiek—en dat is een keuze die per tumor en per instelling verschilt.',
      ],
      keyPoint:
        'Bèta: langere dracht, cross-fire, vergevingsgezind bij heterogeniteit. Alfa: korte dracht, krachtiger per verval, maar eist een target op elke tumorcel en meer logistiek.',
      terms: ['Theranostiek', 'Halveringstijd'],
    },
    {
      slug: 'bijwerkingen-en-leefregels',
      title: 'Bijwerkingen en leefregels na therapie',
      goal: 'U informeert een patiënt over de eerste dagen na een therapie zonder te overdrijven of te bagatelliseren.',
      minutes: 8,
      paragraphs: [
        'Na een therapie met 177Lu is de patiënt zelf enige tijd een bron. De activiteit zakt volgens de halveringstijd van 6,6 dagen, maar in de eerste dagen is de dosis voor mensen in de buurt niet verwaarloosbaar. Daarom krijgt de patiënt leefregels mee: afstand houden tot kleine kinderen en zwangeren, niet langdurig dicht bij iemand zitten, en hygiënemaatregelen voor het toilet.',
        'De regels zijn per instelling en per land verschillend in duur en strengheid, en dat is geen onwil: ze hangen af van de toegediende activiteit en van de lokale regelgeving. Wat overal geldt: de eerste dagen zijn het belangrijkst, en de regels verdwijnen niet vanzelf—ze moeten worden uitgelegd en opgeschreven.',
        'De bijwerkingen zijn deels stralingsgerelateerd (beenmerg, nierfunctie, speekselklieren) en deels niet (misselijkheid, vermoeidheid). Patiënten verwachten vaak het eerste en worden verrast door het tweede. Wie beide noemt, voorkomt een telefoontje dat achteraf onnodig was.',
        'Er is ook een psychologische kant: na een therapie met straling voelen sommige patiënten zich "besmet". Een nuchtere uitleg over wat de leefregels wel en niet betekenen—dat ze de mensen om hen heen beschermen, niet dat ze gevaarlijk zijn—is onderdeel van de behandeling.',
      ],
      keyPoint:
        'Na therapie is de patiënt enige tijd een bron: afstand tot kleine kinderen en zwangeren, hygiëne, en regels die per instelling verschillen. Leg uit dat de regels anderen beschermen, niet dat de patiënt gevaarlijk is.',
      terms: ['Halveringstijd', 'Effectieve dosis'],
    },
    {
      slug: 'na-de-kuur',
      title: 'Na de kuur: opvolging en het gesprek over verwachtingen',
      goal: 'U plant de opvolging en voert het gesprek over wat therapie wel en niet gaat doen.',
      minutes: 8,
      paragraphs: [
        'Opvolging na therapie is meer dan een scan. Bloedbeeld en nierfunctie volgen de twee organen die de dosis beperken; een scan volgt de tumor; en het gesprek volgt de patiënt. Die drie lopen niet altijd gelijk op, en dat is precies waarom ze samen horen.',
        'Het gesprek vooraf is belangrijker dan de scan erna. Wat is het doel—genezung, groeivertraging, klachtenverlichting? Wat is een realistische verwachting, en wat betekent het als de tumor niet kleiner wordt maar ook niet groeit? Patiënten die dat vooraf weten, zijn achteraf minder teleurgesteld en beter in staat om door te gaan of te stoppen.',
        'Bij herhaalde cycli is de cumulatieve dosis de vraag. Beenmerg en nieren herstellen maar niet volledig, en de grens verschuift met elke kuur. Een vaste "vier cycli" is een protocol, geen wet; wie de tussenliggende waarden volgt, kan eerder stoppen of juist doorgaan met een reden.',
        'En dan het einde: niet elke therapie werkt, en sommige patiënten komen niet meer in aanmerking. Dat tijdig zeggen—met een alternatief en met palliatieve zorg in het vizier—is beter dan een volgende kuur die de verwachting niet kan waarmaken.',
      ],
      keyPoint:
        'Volg bloedbeeld, nierfunctie en tumor apart; bespreek vooraf het doel en wat "stabiel" betekent. De cumulatieve dosis is de grens, niet het vaste aantal cycli.',
      terms: ['Dosimetrie', 'Theranostiek'],
    },
    {
      slug: 'veiligheid-voor-omstanders',
      title: 'Veiligheid voor omstanders',
      goal: 'U past de basisregels voor open bronnen toe op een therapeutische dosis.',
      minutes: 8,
      paragraphs: [
        'Een therapeutische dosis is een open bron: de stof zit in de patiënt en verlaat die via urine en ontlasting. Dat vraagt andere maatregelen dan een diagnostische dosis, waar de activiteit honderd keer lager is.',
        'De basis is dezelfde drie: tijd, afstand, afscherming. Maar de weging verschilt. Bij een hoge activiteit is afstand het belangrijkste—niet naast de patiënt zitten in de eerste uren—en is afscherming met lood vaak onpraktisch, omdat het volume en gewicht oplevert zonder de patiënt te helpen.',
        'Voor het personeel geldt: handelingen plannen, dosimeters dragen, en de dosis per handeling kennen. De ringdosimeter is hier belangrijker dan bij diagnostiek, omdat de handen bij toediening en bij het aansluiten van infusen het dichtst bij de bron zijn.',
        'En de omstanders: partner, kinderen, huisdieren. De regel is niet "geen contact" maar "minder en korter contact, op afstand, in de eerste dagen". Wie dat concreet maakt—"geen kind op schoot de eerste twee dagen, wel samen in de kamer"—geeft de patiënt iets wat hij kan doen in plaats van iets wat hij moet laten.',
      ],
      keyPoint:
        'Open bron: tijd, afstand, afscherming, met afstand voorop. Maak de leefregels concreet in wat wél kan, niet alleen in wat niet mag.',
      terms: ['ALARA', 'Effectieve dosis'],
    },
  ],
  'mod-veiligheid': [
    {
      slug: 'tijd-afstand-afscherming',
      title: 'Tijd, afstand, afscherming: de drie die altijd werken',
      goal: 'U past de drie basisprincipes toe op een concrete handeling op de afdeling.',
      minutes: 8,
      paragraphs: [
        'Er zijn drie manieren om minder dosis te krijgen, en ze zijn niet gelijkwaardig. Tijd werkt lineair: half zo lang is half zo veel. Afstand werkt kwadratisch: twee keer zo ver is vier keer minder. Afscherming werkt exponentieel met de dikte en het materiaal, maar kost geld, gewicht en zicht.',
        'In de praktijk is de volgorde daarom altijd: eerst kijken of de handeling korter kan (voorbereiden, klaarleggen, twee mensen die het samen doen in plaats van één die zoekt), dan of je verder weg kunt staan (een lange tang, een spuitverlenger, een stap achteruit), en pas dan of er lood tussen moet.',
        'Dat is ook de volgorde waarin een stralingsdeskundige een nieuwe handeling beoordeelt. De vraag is niet "hoe dik moet het schort", maar "waarom staat deze persoon hier". Een handeling die je op afstand kunt doen, heeft geen schort nodig.',
        'En de vierde, die vaak vergeten wordt: de bron zelf. Minder activiteit, een kortere halfwaardetijd, of een betere methode om dezelfde informatie te krijgen. Dat is de grootste winst, en die wordt zelden als stralingsmaatregel gezien.',
      ],
      keyPoint:
        'Tijd lineair, afstand kwadratisch, afscherming exponentieel. Optimaliseer in die volgorde, en kijk eerst of de bron kleiner kan.',
      check: {
        question: 'Een handeling duurt 10 minuten op 50 cm van de bron. Wat is het effect van naar 1 meter gaan?',
        options: [
          'De helft minder dosis',
          'Een kwart van de dosis',
          'Dezelfde dosis, want de tijd verandert niet',
          'Geen meetbaar verschil',
        ],
        answer: 1,
        explanation:
          'Twee keer zo ver is vier keer minder dosis, want de straling spreidt zich over een bol waarvan het oppervlak met het kwadraat groeit. De tijd blijft gelijk, de afstand verdubbelt.',
      },
      terms: ['ALARA'],
    },
    {
      slug: 'dosimeters-lezen',
      title: 'Dosimeters: wat ze meten en wat je eruit leert',
      goal: 'U leest een dosimeterrapport en weet wanneer een meting iets zegt over de werkwijze.',
      minutes: 8,
      paragraphs: [
        'Een dosimeter meet niet "de straling" maar een dosis op één plek aan het lichaam. De buisdosimeter op de borst representeert het lichaam; de ringdosimeter aan de hand representeert de vingers. Ze meten dus verschillende dingen, en het verschil ertussen is de informatie.',
        'Een hoge ringdosis bij een normale buisdosis betekent: de handen doen het werk, het lichaam staat op afstand. Dat is precies de situatie waarin een spuitverlenger of een betere voorbereiding helpt. Een hoge buisdosis betekent: het lichaam staat te dichtbij. De maatregel is dan een andere.',
        'De rapportage is per periode, met een drempel waaronder "niet geregistreerd" staat. Dat betekent niet nul; het betekent onder de detectiegrens. Wie daaruit concludeert dat er niets gebeurt, mist het punt: de waarde is een signaal over de werkwijze, niet een rapportcijfer.',
        'De belangrijkste les: een dosimeter die je niet draagt, meet niets—en een dosimeter die je deelt, meet het gemiddelde van twee mensen. Beide zijn administratieve fouten met stralingsgevolgen, en beide komen vaker voor dan een echte overschrijding.',
      ],
      keyPoint:
        'Buisdosimeter = lichaam, ringdosimeter = handen. Het verschil vertelt welke maatregel helpt. "Niet geregistreerd" is geen nul.',
      terms: ['ALARA', 'Effectieve dosis'],
    },
    {
      slug: 'besmetting',
      title: 'Besmetting versus bestraling',
      goal: 'U legt het verschil uit tussen bestraling en besmetting, en wat je bij een besmetting doet.',
      minutes: 9,
      paragraphs: [
        'Bestraling is van buiten: de bron staat naast je en je krijgt dosis zolang je er bent. Weg van de bron is weg van de dosis. Besmetting is van binnen of op de huid: radioactief materiaal is op of in je lichaam en blijft straling geven tot het vervalt of wordt verwijderd.',
        'Dat verschil bepaalt de maatregelen. Bij bestraling: afstand en tijd. Bij besmetting: verwijderen en meten—de besmetting van de huid afwassen, kleding uit, en meten tot de teller onder de grens zit. Een patiënt die na een therapie naar het toilet gaat, kan urine morsen; dat is een besmettingsrisico, geen bestralingsrisico.',
        'In de nucleaire geneeskunde is besmetting zeldzaam maar niet denkbeeldig: een gemorste spuit, een lekkende infuuslijn, een patiënt die braakt. Het protocol is dan altijd hetzelfde: stoppen, anderen weren, de bron verwijderen, meten, documenteren. Niet improviseren, en niet verbergen.',
        'De verwarring is ook voorlichtingsprobleem. Patiënten zeggen "ik ben radioactief" en bedoelen soms bestraling, soms besmetting, en de leefregels die ze krijgen gaan over het eerste. Wie het verschil uitlegt, maakt de regels begrijpelijk in plaats van beangstigend.',
      ],
      keyPoint:
        'Bestraling: weg van de bron is weg van de dosis. Besmetting: verwijderen en meten tot onder de grens. Bij een morsing: stoppen, weren, verwijderen, meten, documenteren.',
      check: {
        question: 'Een patiënt morst urine na een 177Lu-therapie. Wat is het juiste eerste principe?',
        options: [
          'Afstand houden en wachten tot het vervallen is',
          'De besmetting verwijderen en meten tot onder de grens',
          'De kamer een week sluiten',
          'De patiënt naar huis sturen',
        ],
        answer: 1,
        explanation:
          'Urine op de grond is besmetting, geen bestraling. Verwijderen en meten is het principe; wachten is voor afval, niet voor een gemorste vloeistof waar iemand kan lopen.',
      },
      terms: ['ALARA', 'Halveringstijd'],
    },
    {
      slug: 'zwangerschap-en-kinderen',
      title: 'Zwangerschap, borstvoeding en kinderen',
      goal: 'U past de juiste voorzorg toe per situatie, zonder onnodige ongerustheid.',
      minutes: 9,
      paragraphs: [
        'De foetus is gevoeliger voor straling dan een volwassene, vooral in de eerste maanden. Daarom is de eerste vraag bij elke diagnostische aanvraag bij een vrouw in de vruchtbare leeftijd: is er een kans op zwangerschap? Dat is geen formaliteit—een gemiste zwangerschap is een van de weinige situaties waarin een diagnostische dosis echt gevolgen kan hebben.',
        'Bij borstvoeding hangt het advies af van de tracer. Veel tracers gaan in kleine hoeveelheden over in de melk; voor sommige is onderbreken nodig, voor andere niet. Het juiste antwoord komt uit een tabel per tracer, niet uit een algemene regel, en het hoort bij de voorbereiding te worden besproken—niet pas na de injectie.',
        'Bij kinderen is de activiteit aangepast aan het gewicht, en dat is niet alleen een schaalkwestie: een kind heeft relatief meer orgaan per kilogram, en de beeldkwaliteit bij lage activiteit is een aparte afweging. Kinderen hebben ook vaker beweging, en dus vaker een herhaalscan—wat de dosis verdubbelt.',
        'De kunst is proportionaliteit. Een onderzoek dat nodig is, uitstellen omdat het "toch straling" is, kan meer kwaad dan de dosis. De vraag is altijd: wat verandert de uitslag aan het beleid, en kan het met minder activiteit of een andere modaliteit?',
      ],
      keyPoint:
        'Vraag altijd naar zwangerschap bij vruchtbare leeftijd. Borstvoedingsadvies is per tracer, niet algemeen. Bij kinderen: gewichtsgebaseerd en extra aandacht voor beweging.',
      terms: ['Effectieve dosis', 'Tracer'],
    },
    {
      slug: 'afscherming-materialen',
      title: 'Afscherming: welk materiaal bij welke energie',
      goal: 'U kiest het juiste afschermingsmateriaal bij een gegeven nuclide.',
      minutes: 8,
      paragraphs: [
        'Afscherming hangt af van de energie en het stralingssoort. Voor de 140 keV van 99mTc volstaat enkele millimeters lood; voor de 511 keV van PET is lood minder efficiënt en heb je dikker of dichter materiaal nodig, of je kiest bewust voor afstand in plaats van lood.',
        'Voor bèta-straling geldt een aparte regel: eerst een laag plastic of acryl om de bètadeeltjes te stoppen, dan pas lood. Bètadeeltjes die op lood botsen, veroorzaken remstraling (bremsstrahlung)—röntgenstraling die je juist wilde vermijden. Deze fout wordt gemaakt bij 90Y en bij sterke bètabronnen.',
        'Voor alfa-emitters is afscherming bijna triviaal: een vel papier of de dode huidlaag stopt ze. Het gevaar zit in inwendige besmetting, niet in bestraling van buiten. De maatregelen zijn dan ook gericht op insluiten en op meten, niet op lood.',
        'De praktische les: vraag bij een nieuw nuclide eerst naar de energie en het stralingssoort, en kies daarna het materiaal. "Lood" is geen antwoord; "lood voor gamma vanaf 100 keV, plastic eerst voor bèta" is dat wel.',
      ],
      keyPoint:
        '99mTc: mm lood. PET (511 keV): dikker of liever afstand. Bèta: eerst plastic, dan lood (bremsstrahlung). Alfa: insluiten, niet afschermen.',
      terms: ['ALARA', 'Activiteit'],
    },
  ],
  'mod-praktijk': [
    {
      slug: 'uitleggen-zonder-jargon',
      title: 'Uitleggen zonder jargon: straling in gewone taal',
      goal: 'U legt een onderzoek uit in taal die een patiënt met beperkte gezondheidsvaardigheden begrijpt.',
      minutes: 8,
      paragraphs: [
        'De meeste patiënten weten dat een scan "iets met straling" is en niet veel meer. Een uitleg die begint met "het is een radiofarmacon dat zich bindt aan..." verliest de helft van de kamer. Begin bij wat de patiënt meemaakt, niet bij wat het is.',
        'Een werkende volgorde: wat gaat er gebeuren (u krijgt een prik, dan wachten we, dan gaat u in de scanner), hoeveel tijd kost het, wat merkt u ervan, en wat moet u daarna doen. Vier vragen, in die volgorde. De techniek kan daarna, als de patiënt nog wil.',
        'Vermijd drie woorden: "radioactief" zonder uitleg, "isotopen" en "tracer". Vervang ze door "een kleine hoeveelheid van een stof die vanzelf verdwijnt" en "die gaat naar de plek die we willen zien". Dat is niet minder waar, het is alleen eerder te begrijpen.',
        'En check altijd of het geland is, met een open vraag: "wat gaat u morgen doen?" Niet "snapt u het?"—daar zegt iedereen ja op. De eerste vraag laat zien of de voorbereiding echt is overgekomen.',
      ],
      keyPoint:
        'Vier vragen in vaste volgorde: wat gebeurt er, hoe lang duurt het, wat merkt u, wat moet u daarna doen. Check met een open vraag, niet met "snapt u het?".',
      check: {
        question: 'Welke vraag controleert het beste of een patiënt de voorbereiding heeft begrepen?',
        options: ['Snapt u het?', 'Heeft u nog vragen?', 'Wat gaat u morgen doen?', 'Is het duidelijk?'],
        answer: 2,
        explanation:
          'De eerste drie zijn gesloten of beleefd; mensen zeggen ja. "Wat gaat u morgen doen?" vraagt om de handeling in eigen woorden en laat zien wat er is blijven hangen.',
      },
      terms: ['Tracer'],
    },
    {
      slug: 'voorbereiding-klopt-niet',
      title: 'Als de voorbereiding niet klopt',
      goal: 'U beslist wat te doen bij een patiënt die niet nuchter is of medicatie gebruikte.',
      minutes: 8,
      paragraphs: [
        'De helft van de onbruikbare PET-scans heeft een voorbereidingsoorzaak: niet nuchter, wel gegeten, insuline gebruikt, of een recente behandeling. De neiging is om toch te scannen—de patiënt is er, de camera is vrij—en dat is meestal de duurdere keuze.',
        'De eerste vraag is of het onderzoek de vraag nog kan beantwoorden. Een FDG-PET bij een niet-nuchtere patiënt is niet per definitie onbruikbaar, maar de opname in tumor en achtergrond kan verschuiven, en een klein verschil wordt onbetrouwbaar. Bij een vraag over respons is dat erger dan bij een globale indruk.',
        'De tweede vraag is wat de patiënt zelf kan vertellen. "Ik heb om zeven uur een boterham gegeten" is bruikbare informatie; "volgens mij mocht ik niet eten" is dat niet. Vraag naar tijdstip en inhoud, niet naar of het mocht.',
        'De beslissing hoort bij de nucleair geneeskundige of de arts, niet bij de laborant alleen, en de afweging hoort in het verslag: "opname niet nuchter, interpretatie met voorbehoud". Liever een gedocumenteerde beperking dan een stille aanname.',
      ],
      keyPoint:
        'Vraag naar tijdstip en inhoud van eten en medicatie, niet naar wat mocht. Documenteer de beperking in het verslag in plaats van te hopen dat het meevalt.',
      terms: ['PET', 'SUV'],
    },
    {
      slug: 'slecht-nieuws',
      title: 'Een uitslag die niemand wil horen',
      goal: 'U brengt een ongunstige uitslag over zonder de regie over te nemen.',
      minutes: 9,
      paragraphs: [
        'Soms is de scan de eerste die laat zien dat de ziekte is uitgebreid. De nucleair geneeskundige heeft dan de uitslag, maar niet altijd de behandelrelatie—en dat verschil bepaalt hoe je het gesprek voert.',
        'Begin met vragen wat de patiënt al weet en wil weten. "Wat is er tot nu toe met u besproken?" is niet beleefdheid; het voorkomt dat je informatie geeft die de patiënt al heeft of niet verwacht. En "wat wilt u weten" is een echte vraag, geen formule.',
        'Geef de kern in één of twee zinnen, in gewone taal, en stop dan. Stilte is onderdeel van het gesprek; de neiging om door te praten komt van de professional, niet van de patiënt. Daarna: wat betekent dit voor de volgende stap, en wie doet die stap.',
        'Neem nooit de behandeling over als dat niet je rol is. "Dat bespreekt u met uw oncoloog" is geen afschuiven als je erbij zegt wat die kan verwachten en wanneer. De grens bewaken is ook zorg.',
      ],
      keyPoint:
        'Vraag wat de patiënt al weet en wil weten, geef de kern in twee zinnen, en stop. Neem de behandeling niet over als dat niet je rol is.',
      terms: ['PET'],
    },
    {
      slug: 'leefregels-uitleggen',
      title: 'Leefregels uitleggen die niemand onthoudt',
      goal: 'U geeft leefregels mee die de patiënt zich herinnert en kan uitvoeren.',
      minutes: 8,
      paragraphs: [
        'Leefregels zijn een lijst met dingen die niet mogen, op een moment dat de patiënt moe is en net een behandeling heeft gehad. Dat is een slechte combinatie, en de reden dat veel patiënten ze niet naleven—niet uit onwil, maar omdat ze het zich niet herinneren.',
        'Drie dingen helpen. Eén: maak het concreet in gedrag, niet in duur—"de eerste twee nachten niet naast uw partner slapen" in plaats van "houd 1 meter afstand tot 48 uur". Twee: geef het op papier mee, met de belangrijkste regel bovenaan. Drie: herhaal het bij het afscheid in één zin.',
        'Vraag ook naar de thuissituatie. Een alleenwonende patiënt heeft andere regels nodig dan iemand met drie kleine kinderen; een patiënt met een hond heeft een andere vraag dan een patiënt zonder. De standaardlijst is een startpunt, geen antwoord.',
        'En wees eerlijk over het doel. De regels beschermen de mensen om de patiënt heen, niet de patiënt zelf. Dat is een opluchting voor veel patiënten, die denken dat ze gevaarlijk zijn geworden.',
      ],
      keyPoint:
        'Concreet gedrag in plaats van duur, op papier mee, bij het afscheid herhaald. Vraag naar de thuissituatie, en zeg dat de regels anderen beschermen.',
      terms: ['ALARA', 'Effectieve dosis'],
    },
  ],
};
