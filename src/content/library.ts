import type { FAQItem, GlossaryTerm, Hospital, UpdateItem, Vacancy } from '../lib/types';

export const FAQS: FAQItem[] = [
  {
    id: 'faq-straling-gevaarlijk',
    question: 'Is de straling van een nucleair onderzoek gevaarlijk?',
    answer:
      'De hoeveelheid straling bij een diagnostisch onderzoek is klein en wordt door het lichaam binnen enkele uren tot dagen uitgeplast. Ter vergelijking: een botscan geeft ongeveer 4 mSv, vergelijkbaar met wat u in twee jaar achtergrondstraling oploopt. Bij een therapeutische dosis is de straling bewust hoger; daarom krijgt u dan concrete leefregels mee.',
    topic: 'veiligheid',
  },
  {
    id: 'faq-radioactief-thuis',
    question: 'Ben ik thuis radioactief?',
    answer:
      'Na een diagnostisch onderzoek is de restactiviteit na 24 uur grotendeels verdwenen. U hoeft geen aparte kamer en geen gezichtsbescherming te gebruiken. Wel verstandig: veel drinken, vaak plassen en langdurig huid-op-huidcontact met baby’s beperken. Na therapie krijgt u een persoonlijk schema met afstanden en duur.',
    topic: 'na-het-onderzoek',
  },
  {
    id: 'faq-zwanger',
    question: 'Ik ben zwanger — kan het onderzoek doorgaan?',
    answer:
      'Meld zwangerschap altijd vóór de injectie. De nucleair geneeskundige weegt de noodzaak van het onderzoek af tegen de stralingsbelasting voor het ongeboren kind. Soms wordt gekozen voor een alternatief zonder straling, een lagere activiteit, of uitstel tot na de zwangerschap.',
    topic: 'zwangerschap',
  },
  {
    id: 'faq-borstvoeding',
    question: 'Mag ik borstvoeding geven na het onderzoek?',
    answer:
      'Dat hangt af van de gebruikte tracer. Bij veel onderzoeken (zoals een botscan) kunt u gewoon doorgaan met borstvoeding. Bij andere tracers wordt geadviseerd om 12–48 uur te onderbreken en af te kolven. Vraag het vooraf aan de afdeling; zij hebben een actueel schema per tracer.',
    topic: 'zwangerschap',
  },
  {
    id: 'faq-kinderen',
    question: 'Mijn kind moet een nucleair onderzoek ondergaan. Wat kan ik verwachten?',
    answer:
      'Kinderen krijgen een aangepaste, lagere dosis. Een pedagogisch medewerker of kinderradioloog bereidt uw kind voor met een spel of foto’s. Soms mag een ouder meekijken. Neem een vertrouwd knuffel of boek mee; stil liggen is het lastigste onderdeel. Soms wordt lichte sedatie gebruikt.',
    topic: 'kinderen',
  },
  {
    id: 'faq-nuchter',
    question: 'Moet ik nuchter komen?',
    answer:
      'Dat verschilt per onderzoek. Bij een botscan niet, bij FDG-PET/CT wel (6 uur). Bij myocardperfusie moet u cafeïne vermijden. Lees de voorbereidingsbrief van uw eigen afdeling goed door; die gaat altijd voor op de algemene uitleg op deze site.',
    topic: 'voorbereiding',
  },
  {
    id: 'faq-medicatie',
    question: 'Moet ik mijn medicijnen staken?',
    answer:
      'Sommige medicijnen beïnvloeden de opname van de tracer, zoals schildkliermedicatie, cafeïnehoudende middelen, bepaalde antidepressiva of ACE-remmers. Stop nooit zelf met medicatie — overleg altijd met de nucleair geneeskundige of uw voorschrijver, die een schema geeft.',
    topic: 'voorbereiding',
  },
  {
    id: 'faq-duur',
    question: 'Hoe lang duurt een bezoek aan de afdeling?',
    answer:
      'Reken op 1,5 tot 4 uur in totaal. De camera zelf staat meestal maar 20–40 minuten aan; de wachttijd tussen injectie en scan is vaak het langste deel. Bij PET-onderzoeken is een uur rust na de injectie gebruikelijk.',
    topic: 'algemeen',
  },
  {
    id: 'faq-uitslag',
    question: 'Wanneer hoor ik de uitslag?',
    answer:
      'De beelden worden door de nucleair geneeskundige beoordeeld en in een verslag gezet. Dat duurt meestal 1 tot 5 werkdagen, afhankelijk van urgentie. De uitslag wordt altijd door uw behandelend arts met u besproken; de afdeling nucleaire geneeskunde geeft zelf geen diagnose.',
    topic: 'na-het-onderzoek',
  },
  {
    id: 'faq-pijn',
    question: 'Doet een nucleair onderzoek pijn?',
    answer:
      'U voelt alleen de injectie, vergelijkbaar met een bloedafname. Soms is een prik in de huid gevoelig, bijvoorbeeld bij een schildwachtklierprocedure. Het stil liggen op een harde tafel is voor sommigen oncomfortabel; vraag gerust om een kussentje of deken.',
    topic: 'algemeen',
  },
  {
    id: 'faq-allergie',
    question: 'Kan ik allergisch reageren op de tracer?',
    answer:
      'Echte allergische reacties op tracers zijn zeldzaam. Soms treedt een milde huidreactie of metaalsmaak op. Meld eerdere reacties op contrastmiddelen of eiwitten (zoals MAA) vooraf, zodat de afdeling kan anticiperen.',
    topic: 'algemeen',
  },
  {
    id: 'faq-werk',
    question: 'Kan ik na het onderzoek naar mijn werk?',
    answer:
      'Na een diagnostisch onderzoek meestal wel, tenzij u van de voorbereiding (nuchter, medicatie) duizelig of moe bent. Na een therapie met radioactief materiaal krijgt u soms een werkadvies, afhankelijk van uw beroep en de dosis.',
    topic: 'na-het-onderzoek',
  },
  {
    id: 'faq-openbaar-vervoer',
    question: 'Mag ik met het openbaar vervoer naar huis?',
    answer:
      'Ja. De straling in uw lichaam is zo laag dat andere reizigers geen relevante dosis oplopen. Reis niet naast een zwangere of een klein kind als u net een therapeutische dosis heeft gehad.',
    topic: 'na-het-onderzoek',
  },
  {
    id: 'faq-eigen-afdeling',
    question: 'Waarom wijkt de uitleg af van wat mijn ziekenhuis zegt?',
    answer:
      'Protocollen verschillen per ziekenhuis en per leverancier van tracers. OpenNucMed legt de algemene principes uit. Volg altijd de brief van uw eigen afdeling; die is juridisch en klinisch leidend.',
    topic: 'algemeen',
  },
];

export const HOSPITALS: Hospital[] = [
  { id: 'umcu', name: 'UMC Utrecht', city: 'Utrecht', province: 'Utrecht', lat: 52.0856, lng: 5.1786, type: 'Academisch', profile: 'PET-centrum, 177Lu-PSMA en PRRT' },
  { id: 'radboud', name: 'Radboudumc', city: 'Nijmegen', province: 'Gelderland', lat: 51.8217, lng: 5.8637, type: 'Academisch', profile: 'Neuro-imaging en radionuclidetherapie' },
  { id: 'amsterdam-umc', name: 'Amsterdam UMC', city: 'Amsterdam', province: 'Noord-Holland', lat: 52.3552, lng: 4.9574, type: 'Academisch', profile: 'PET/MRI en cardiovasculaire research' },
  { id: 'lumc', name: 'LUMC', city: 'Leiden', province: 'Zuid-Holland', lat: 52.1657, lng: 4.4809, type: 'Academisch', profile: 'SIRT en hepatobiliaire diagnostiek' },
  { id: 'erasmus', name: 'Erasmus MC', city: 'Rotterdam', province: 'Zuid-Holland', lat: 51.9106, lng: 4.4689, type: 'Academisch', profile: 'Kinderradiologie en total-body PET' },
  { id: 'mumc', name: 'Maastricht UMC+', city: 'Maastricht', province: 'Limburg', lat: 50.8347, lng: 5.6805, type: 'Academisch', profile: 'Cardiologische PET en vasculaire imaging' },
  { id: 'umcg', name: 'UMC Groningen', city: 'Groningen', province: 'Groningen', lat: 53.2218, lng: 6.5892, type: 'Academisch', profile: 'Cyclotronfaciliteit en neuro-PET' },
  { id: 'nki', name: 'Antoni van Leeuwenhoek', city: 'Amsterdam', province: 'Noord-Holland', lat: 52.3392, lng: 4.8362, type: 'Gespecialiseerd', profile: 'Oncologische PET en theranostiek' },
  { id: 'isala', name: 'Isala', city: 'Zwolle', province: 'Overijssel', lat: 52.4941, lng: 6.1126, type: 'Perifeer', profile: 'SPECT/CT en klinische PET-diagnostiek' },
  { id: 'etz', name: 'ETZ Elisabeth', city: 'Tilburg', province: 'Noord-Brabant', lat: 51.5556, lng: 5.0911, type: 'Perifeer', profile: 'Diagnostische nucleaire geneeskunde' },
  { id: 'catharina', name: 'Catharina Ziekenhuis', city: 'Eindhoven', province: 'Noord-Brabant', lat: 51.4634, lng: 5.4846, type: 'Perifeer', profile: 'Hart-, bot- en oncologische scans' },
  { id: 'jeroen-bosch', name: 'Jeroen Bosch Ziekenhuis', city: '’s-Hertogenbosch', province: 'Noord-Brabant', lat: 51.6945, lng: 5.3162, type: 'Perifeer', profile: 'Regionale SPECT/CT-voorziening' },
  { id: 'amphia', name: 'Amphia', city: 'Breda', province: 'Noord-Brabant', lat: 51.5806, lng: 4.7497, type: 'Perifeer', profile: 'Niet-academisch topklinisch ziekenhuis' },
  { id: 'mst', name: 'Medisch Spectrum Twente', city: 'Enschede', province: 'Overijssel', lat: 52.2223, lng: 6.8786, type: 'Perifeer', profile: 'PET-scanner en radionuclidetherapie' },
  { id: 'umcu-gg', name: 'Gelre Ziekenhuizen', city: 'Apeldoorn', province: 'Gelderland', lat: 52.2033, lng: 5.9515, type: 'Perifeer', profile: 'Partner in regionale oncologische zorg' },
  { id: 'rijnstate', name: 'Rijnstate', city: 'Arnhem', province: 'Gelderland', lat: 51.9784, lng: 5.8982, type: 'Perifeer', profile: 'PET/CT en multidisciplinaire oncologie' },
  { id: 'diakonessen', name: 'Diakonessenhuis', city: 'Utrecht', province: 'Utrecht', lat: 52.0766, lng: 5.1477, type: 'Perifeer', profile: 'Klinische nucleaire diagnostiek' },
  { id: 'hagaziekenhuis', name: 'HagaZiekenhuis', city: 'Den Haag', province: 'Zuid-Holland', lat: 52.0733, lng: 4.2855, type: 'Perifeer', profile: 'Hart- en oncologische beeldvorming' },
  { id: 'sint-antonius', name: 'Sint Antonius Ziekenhuis', city: 'Nieuwegein', province: 'Utrecht', lat: 52.0236, lng: 5.0795, type: 'Perifeer', profile: 'Topklinische oncological imaging' },
  { id: 'mcl', name: 'Medisch Centrum Leeuwarden', city: 'Leeuwarden', province: 'Friesland', lat: 53.1866, lng: 5.7921, type: 'Perifeer', profile: 'Regionale PET-voorziening Noord-Nederland' },
  { id: 'zuyderland', name: 'Zuyderland MC', city: 'Sittard', province: 'Limburg', lat: 50.9948, lng: 5.8743, type: 'Perifeer', profile: 'Diagnostiek en radiotherapeutische samenwerking' },
  { id: 'franciscus', name: 'Franciscus Gasthuis & Vlietland', city: 'Rotterdam', province: 'Zuid-Holland', lat: 51.9288, lng: 4.4612, type: 'Perifeer', profile: 'Hart- en vatencentrum met PET' },
  { id: 'martini', name: 'Martini Ziekenhuis', city: 'Groningen', province: 'Groningen', lat: 53.1998, lng: 6.5739, type: 'Perifeer', profile: 'Topklinisch ziekenhuis met eigen afdeling' },
  { id: 'spaarne', name: 'Spaarne Gasthuis', city: 'Haarlem', province: 'Noord-Holland', lat: 52.3873, lng: 4.6354, type: 'Perifeer', profile: 'Regionale oncologische beeldvorming' },
];

export const UPDATES: UpdateItem[] = [
  {
    id: 'update-psma-2026',
    title: 'PSMA PET/CT: nieuwe drempelwaarden in de landelijke richtlijn',
    date: '2026-11-18',
    category: 'Klinisch',
    summary:
      'De indicatiestelling voor PSMA PET/CT bij biochemisch recidief is verruimd. Wij hebben de uitleg en patiëntinformatie daarop aangepast.',
    body:
      'In de herziene landelijke richtlijn prostaatcarcinoom is de PSA-drempel voor PSMA PET/CT bij biochemisch recidief verlaagd. Dat betekent dat patiënten eerder in aanmerking komen voor een gevoelige scan. Onze redactie heeft de patiëntenpagina herschreven in begrijpelijke taal en de klinische samenvatting voorzien van de nieuwe verwijzing. Let op: lokale protocollen kunnen nog afwijken.',
    author: 'Drs. M. Campo, nucleair geneeskundige',
  },
  {
    id: 'update-veiligheid-2026',
    title: 'Nieuwe leefregels na 177Lu-PSMA',
    date: '2026-10-02',
    category: 'Veiligheid',
    summary:
      'Op basis van dosimetriestudies zijn de contactbeperkingen na 177Lu-PSMA versoepeld. Onze patiëntkaart is bijgewerkt.',
    body:
      'Uit recente dosimetrische evaluaties blijkt dat de effectieve dosis voor huisgenoten bij 177Lu-PSMA-therapie onder de internationale advieswaarde blijft bij een afstand van één meter en beperkt huidcontact. Wij hebben de leefregels herschreven naar praktische, haalbare adviezen zonder onnodige angst. De nucleair geneeskundige blijft verantwoordelijk voor het individuele advies.',
    author: 'Redactie stralingsveiligheid',
  },
  {
    id: 'update-platform-2026',
    title: 'OpenNucMed 2.0: nieuwe leeromgeving en casusbibliotheek',
    date: '2026-09-14',
    category: 'Platform',
    summary:
      'Volledig vernieuwde interface, snellere laadtijden en een interactieve casusbibliotheek met synthetische beelden.',
    body:
      'Deze release brengt een nieuw design system, volledige toetsenbordnavigatie, een donkere leesmodus en een herbouwde academie. Alle casusbeelden zijn synthetisch gegenereerd en bevatten geen patiëntgegevens. De applicatie is nu volledig self-hostbaar met één commando.',
    author: 'Engineering',
  },
  {
    id: 'update-onderwijs-2026',
    title: 'Nieuwe quizvragen over dosimetrie en stralingsbescherming',
    date: '2026-08-21',
    category: 'Onderwijs',
    summary:
      'Twintig nieuwe toetsvragen met uitleg, gericht op MBRT-studenten en coassistenten.',
    body:
      'De toetsmodule is uitgebreid met vragen over effectieve dosis, ALARA, afscherming en de omgang met therapeutische activiteiten. Elke vraag heeft een onderbouwd antwoord met verwijzing naar de onderliggende fysica.',
    author: 'Onderwijsredactie',
  },
];

export const VACANCIES: Vacancy[] = [
  {
    id: 'vac-1',
    title: 'Nucleair geneeskundige (m/v/x)',
    hospital: 'UMC Utrecht',
    city: 'Utrecht',
    hours: '36–40 uur',
    contract: 'Vast',
    posted: '2026-11-20',
    summary:
      'Versterk het PET-centrum met focus op theranostiek en onderwijs aan AIOS en MBRT-studenten.',
    requirements: [
      'Registratie als nucleair geneeskundige',
      'Ervaring met PSMA- en DOTATATE-PET',
      'Affiniteit met onderwijs en research',
    ],
  },
  {
    id: 'vac-2',
    title: 'Medisch nucleair werker / laborant',
    hospital: 'Catharina Ziekenhuis',
    city: 'Eindhoven',
    hours: '32–36 uur',
    contract: 'Vast',
    posted: '2026-11-04',
    summary: 'Hotlab-werkzaamheden, labeling en kwaliteitscontrole binnen een topklinische afdeling.',
    requirements: [
      'Diploma MBRT of vergelijkbaar',
      'Ervaring met 99mTc-generator en QC',
      'Bereidheid tot avonddiensten',
    ],
  },
  {
    id: 'vac-3',
    title: 'AIOS nucleaire geneeskunde',
    hospital: 'Radboudumc',
    city: 'Nijmegen',
    hours: '40 uur',
    contract: 'Opleiding',
    posted: '2026-10-15',
    summary: 'Volledige opleiding tot nucleair geneeskundige met sterke researchlijn in neuro-imaging.',
    requirements: [
      'Afgeronde basisopleiding geneeskunde',
      'Onderzoekservaring is een pre',
      'Nederlandse taalvaardigheid op C1-niveau',
    ],
  },
];

export const GLOSSARY: GlossaryTerm[] = [
  {
    term: 'Activiteit',
    unit: 'Bq',
    definition:
      'Het aantal kernvervallen per seconde. 1 becquerel = 1 verval per seconde. Vroeger gebruikte men de curie (1 Ci = 37 GBq).',
  },
  {
    term: 'Effectieve dosis',
    unit: 'Sv',
    definition:
      'Maat voor de stralingsbelasting van het hele lichaam, gecorrigeerd voor de gevoeligheid van organen. Meestal in millisievert (mSv).',
  },
  {
    term: 'Halveringstijd',
    unit: 'T½',
    definition:
      'De tijd waarin de helft van een radioactieve stof is vervallen. 99mTc: 6,01 uur; 18F: 110 minuten.',
  },
  {
    term: 'Tracer',
    unit: '—',
    definition:
      'Een radioactief gelabeld molecuul dat een fysiologisch proces zichtbaar maakt, zoals botombouw of glucosemetabolisme.',
  },
  {
    term: 'SPECT',
    unit: '—',
    definition:
      'Single Photon Emission Computed Tomography: 3D-beeldvorming met gammastralende tracers zoals 99mTc.',
  },
  {
    term: 'PET',
    unit: '—',
    definition:
      'Positron Emission Tomography: 3D-beeldvorming met positron-emitters zoals 18F en 68Ga, doorgaans gevoeliger dan SPECT.',
  },
  {
    term: 'SUV',
    unit: '—',
    definition:
      'Standardized Uptake Value: semikwantitatieve maat voor traceropname in een laesie op PET, gecorrigeerd voor gewicht en dosis.',
  },
  {
    term: 'PSMA',
    unit: '—',
    definition:
      'Prostaat-specifiek membraanantigeen: eiwit dat sterk tot expressie komt in prostaatkankercellen en, in mindere mate, in speekselklieren, nieren en darm. Target voor zowel 68Ga-PSMA-PET als 177Lu-PSMA-therapie.',
  },
  {
    term: 'Theranostiek',
    unit: '—',
    definition:
      'Het koppelen van een diagnostische scan en een gerichte therapie met hetzelfde moleculaire target, zoals PSMA.',
  },
  {
    term: 'ALARA',
    unit: '—',
    definition:
      'As Low As Reasonably Achievable: dosis zo laag houden als redelijkerwijs mogelijk is, rekening houdend met het klinische doel.',
  },
  {
    term: 'Hotlab',
    unit: '—',
    definition:
      'De radiopharmacy waar tracers worden bereid, gelabeld en gecontroleerd voordat ze naar de patiënt gaan.',
  },
  {
    term: 'Generatorsysteem',
    unit: '—',
    definition:
      'Een kolom waarin een moedernuclide vervalt tot een dochter nuclide dat dagelijks kan worden geëlueerd, zoals de 99Mo/99mTc-generator.',
  },
  {
    term: 'Dosimetrie',
    unit: '—',
    definition:
      'Het berekenen van de stralingsdosis in organen en tumor, onder andere met behulp van seriële scans en het MIRD-model.',
  },
];
