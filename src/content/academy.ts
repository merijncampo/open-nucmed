import type { AcademyModule, QuizQuestion, TeachingCase } from '../lib/types';

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'mod-fysica',
    title: 'Stralingsfysica & dosimetrie',
    description:
      'Verval, activiteit, halveringstijd en effectieve dosis. Van de wet van Becquerel tot ALARA in de praktijk.',
    level: 'Basis',
    minutes: 90,
    lessons: 7,
    progress: 100,
    tag: 'Fysica',
  },
  {
    id: 'mod-hotlab',
    title: 'Hotlab & radiochemie',
    description:
      'Generatorsystemen, labeling, kwaliteitscontrole en aseptisch werken in de radiopharmacy.',
    level: 'Gevorderd',
    minutes: 75,
    lessons: 6,
    progress: 64,
    tag: 'Radiochemie',
  },
  {
    id: 'mod-interpretatie',
    title: 'Beeldinterpretatie PET/CT',
    description:
      'Systematisch lezen van PET/CT: SUV, artefacten, fysiologische opname en valkuilen.',
    level: 'Gevorderd',
    minutes: 120,
    lessons: 9,
    progress: 35,
    tag: 'Radiologie',
  },
  {
    id: 'mod-veiligheid',
    title: 'Stralingsbescherming in de kliniek',
    description:
      'Afscherming, afstand, tijd. Praktijkregels voor verpleging, OK en oncologieverpleegkundigen.',
    level: 'Basis',
    minutes: 60,
    lessons: 5,
    progress: 0,
    tag: 'Veiligheid',
  },
  {
    id: 'mod-theranostiek',
    title: 'Theranostiek',
    description:
      'Van diagnostische tracer naar therapeutisch radionuclide: PSMA, PRRT en dosimetrie.',
    level: 'Expert',
    minutes: 105,
    lessons: 8,
    progress: 0,
    tag: 'Oncologie',
  },
  {
    id: 'mod-praktijk',
    title: 'Patiëntcommunicatie',
    description:
      'Hoe leg je straling, voorbereiding en leefregels uit aan patiënten met beperkte gezondheidsvaardigheden.',
    level: 'Basis',
    minutes: 45,
    lessons: 4,
    progress: 0,
    tag: 'Communicatie',
  },
];

export const CASES: TeachingCase[] = [
  {
    id: 'case-001',
    title: 'Toenemende rugpijn bij prostaatcarcinoom',
    patientAge: 71,
    sex: 'M',
    modality: 'PET/CT',
    tracer: '18F-PSMA-1007',
    indication: 'Biochemisch recidief na prostatectomie, PSA 1,8 ng/mL, pijn in de lumbale wervelkolom.',
    findings:
      'Intensieve PSMA-opname in de processus spinosus van L3 en in de rechterbekkenhelft. Geen pathologische lymfeklieren. Fysiologische opname in speekselklieren en nieren.',
    impression:
      'Twee PSMA-avide ossale laesies zonder viscerale of lymfogene metastasering. Patroon past bij oligometastatische prostaatkanker.',
    diagnosis: 'Oligometastatisch prostaatcarcinoom (2 ossale laesies)',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'wholebody',
        hotspots: [
          { x: 0.5, y: 0.34, r: 0.055, intensity: 0.95, label: 'Speekselklier' },
          { x: 0.36, y: 0.44, r: 0.05, intensity: 0.8, label: 'Lever' },
          { x: 0.52, y: 0.63, r: 0.075, intensity: 0.9, label: 'Nier links' },
          { x: 0.44, y: 0.64, r: 0.075, intensity: 0.85, label: 'Nier rechts' },
          { x: 0.49, y: 0.72, r: 0.035, intensity: 0.75, label: 'Blaas' },
          { x: 0.47, y: 0.58, r: 0.03, intensity: 0.92, label: 'L3' },
          { x: 0.61, y: 0.7, r: 0.028, intensity: 0.88, label: 'Bekken rechts' },
        ],
      },
    ],
    teachingPoints: [
      'PSMA-opname in speekselklieren is fysiologisch; verwar dit niet met ziekte.',
      'Bij oligometastatische ziekte kan stereotactische radiotherapie of SBRT een optie zijn.',
      'Correleer altijd met de MRI voor morfologische bevestiging van ossale laesies.',
    ],
  },
  {
    id: 'case-002',
    title: 'Blozen en diarree met levermetastasen',
    patientAge: 58,
    sex: 'V',
    modality: 'PET/CT',
    tracer: '68Ga-DOTATATE',
    indication: 'Vermoeden op neuro-endocriene tumor bij carcinoid syndroom en leverafwijkingen op echo.',
    findings:
      'Intensieve somatostatine-receptor expressie in het ileum en in meerdere levermetastasen. Milde fysiologische opname in hypofyse, milt en bijnieren. Milde opname in nieren.',
    impression:
      'DOTATATE-avide NET van het ileum met bilobaire levermetastasen. Geschikt voor PRRT-overweging.',
    diagnosis: 'Gastro-enteropancreatische NET met levermetastasen',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'abdomen',
        hotspots: [
          { x: 0.38, y: 0.46, r: 0.07, intensity: 0.95, label: 'Levermetastase' },
          { x: 0.55, y: 0.44, r: 0.055, intensity: 0.9, label: 'Levermetastase' },
          { x: 0.5, y: 0.6, r: 0.04, intensity: 0.9, label: 'Ileum' },
          { x: 0.68, y: 0.5, r: 0.045, intensity: 0.7, label: 'Milt' },
        ],
      },
    ],
    teachingPoints: [
      'DOTATATE bindt aan somatostatine-receptoren; niet alle NET zijn receptor-positief.',
      'Lever is de dominante metastaselocatie en bepaalt mede de prognose.',
      'PRRT vereist voldoende receptor-expressie en een acceptabele nierfunctie.',
    ],
  },
  {
    id: 'case-003',
    title: 'Onverklaarde koorts na vaatprothese',
    patientAge: 64,
    sex: 'M',
    modality: 'PET/CT',
    tracer: '18F-FDG',
    indication: 'Recidiverende koorts en verhoogde CRP na aortabifurcatieprothese, echo negatief.',
    findings:
      'Focaal verhoogde FDG-opname rond de distale anastomose van de prothese zonder duidelijke vochtcollectie. Geen andere ontstekingshaard.',
    impression:
      'Beeld past bij een prothese-infectie ter hoogte van de distale anastomose. Aanvullende chirurgische exploratie wordt geadviseerd.',
    diagnosis: 'Vaatprothese-infectie',
    difficulty: 'Expert',
    images: [
      {
        pattern: 'abdomen',
        hotspots: [
          { x: 0.5, y: 0.5, r: 0.05, intensity: 0.95, label: 'Anastomose' },
          { x: 0.5, y: 0.42, r: 0.032, intensity: 0.6, label: 'Protheselijn' },
        ],
      },
    ],
    teachingPoints: [
      'FDG is niet specifiek: differentieer met kliniek, CRP en eventueel labelled-leukocyten-scan.',
      'Periprosthetische opname kan tot maanden na implantatie fysiologisch zijn.',
      'Onderdruk ontstekingsremmers indien klinisch verantwoord vóór het onderzoek.',
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Wat is de halveringstijd van technetium-99m?',
    options: ['6,01 uur', '13,2 uur', '67,7 minuten', '8,02 dagen'],
    answer: 0,
    explanation:
      '99mTc heeft een fysische halveringstijd van 6,01 uur. Dat is praktisch: na een werkdag is een gemorste dosis grotendeels vervallen, en de patiëntendosis is binnen 24 uur bijna verdwenen.',
    topic: 'Fysica',
  },
  {
    id: 'q2',
    question: 'Waarom is een V/Q-scan vaak geschikter dan CTPA bij jonge vrouwen?',
    options: [
      'De V/Q-scan is sneller klaar',
      'De effectieve dosis is ongeveer tien keer lager',
      'CTPA werkt niet bij jonge patiënten',
      'De V/Q-scan gebruikt geen radioactiviteit',
    ],
    answer: 1,
    explanation:
      'Een V/Q-SPECT geeft rond 1–2 mSv, terwijl een CTPA vaak 5–10 mSv geeft, met extra stralingsbelasting voor de borstklier. Bij jongere patiënten en zwangeren weegt dit verschil sterk.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q3',
    question: 'Wat betekent een SUVmax van 12 in een longlaesie op FDG-PET/CT?',
    options: [
      'Bewijs voor maligniteit',
      'Een hoge glucosemetabolisme-waarde, passend bij onder andere maligniteit of actieve inflammatie',
      'Een meetfout',
      'Een waarde in mSv',
    ],
    answer: 1,
    explanation:
      'SUVmax is een semikwantitatieve maat voor FDG-opname. Een hoge waarde is suggestief maar niet bewijzend: ook tuberculose, sarcoïdose en een abces geven hoge SUV-waarden.',
    topic: 'Interpretatie',
  },
  {
    id: 'q4',
    question: 'Welk radionuclide wordt gebruikt bij SIRT van levertumoren?',
    options: ['177Lu', '90Y', '223Ra', '68Ga'],
    answer: 1,
    explanation:
      'Yttrium-90 zendt pure bèta-straling uit met een dracht van ongeveer 2,5 mm in weefsel. Daardoor blijft de dosis in de lever gelokaliseerd.',
    topic: 'Therapie',
  },
  {
    id: 'q5',
    question: 'Wat is de eerste en belangrijkste maatregel na een therapeutische 131I-dosis?',
    options: [
      'Zo min mogelijk drinken om de blaas te sparen',
      'Frequent plassen en veel drinken om de blaasdosis te verlagen',
      'Twee dagen in bed blijven',
      'Meteen weer autorijden en sporten',
    ],
    answer: 1,
    explanation:
      'De urinewegen zijn de belangrijkste excretieroute. Veel drinken en frequent plassen verlaagt de stralingsdosis in blaas en nieren aanzienlijk.',
    topic: 'Therapie',
  },
  {
    id: 'q6',
    question: 'Wat beschrijft het ALARA-principe?',
    options: [
      'Straling is altijd schadelijk',
      'Dosis zo laag als redelijkerwijs mogelijk houden',
      'Elke scan is verplicht',
      'Alleen alfastraling is gevaarlijk',
    ],
    answer: 1,
    explanation:
      'ALARA = As Low As Reasonably Achievable. Optimaliseer tijd, afstand en afscherming zonder de diagnostische kwaliteit of klinische noodzaak te ondermijnen.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q7',
    question: 'Waarom moet een patiënt bij FDG-PET/CT nuchter zijn?',
    options: [
      'Om misselijkheid te voorkomen',
      'Om competitie tussen glucose en FDG om opname te minimaliseren',
      'Omdat contrast anders niet werkt',
      'Om straling sneller uit te plassen',
    ],
    answer: 1,
    explanation:
      'FDG concurreert met glucose om dezelfde transporters. Een verhoogd bloedglucose verlaagt de tumoropname en daarmee de gevoeligheid van het onderzoek.',
    topic: 'Interpretatie',
  },
  {
    id: 'q8',
    question: 'Bij welke tracer ziet u fysiologisch intense opname in de speekselklieren op PET?',
    options: ['18F-FDG', '68Ga-DOTATATE', '18F-PSMA', '99mTc-MDP'],
    answer: 1,
    explanation:
      'DOTATATE bindt aan somatostatine-receptoren, die in speekselklieren, hypofyse, milt en bijnieren fysiologisch aanwezig zijn.',
    topic: 'Interpretatie',
  },
  {
    id: 'q9',
    question: 'Wat is het doel van schildklierblokkade met jodiumtabletten bij 131I-MIBG-therapie?',
    options: [
      'De tumor gevoeliger maken',
      'Opname van vrij jodium in de schildklier voorkomen',
      'De nierfunctie beschermen',
      'De bloeddruk stabiliseren',
    ],
    answer: 1,
    explanation:
      'Vrij 131I zou zich in de schildklier ophopen en daar onbedoeld schade geven. Verzadiging met stabiel jodium voorkomt dat.',
    topic: 'Therapie',
  },
  {
    id: 'q10',
    question: 'Welke bewering over de effectieve dosis van een botscan is juist?',
    options: [
      'Ongeveer 0,1 mSv',
      'Ongeveer 4 mSv',
      'Ongeveer 50 mSv',
      'Ongeveer 100 mSv',
    ],
    answer: 1,
    explanation:
      'Een botscan met 500–700 MBq 99mTc-HDP geeft ongeveer 4 mSv. Ter vergelijking: de jaarlijkse achtergrondstraling in Nederland is circa 2,5 mSv.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q11',
    question: 'Welke tracer is receptor-specifiek voor prostaatkankercellen?',
    options: ['18F-FDG', '18F-PSMA-1007', '99mTc-MAA', '123I-FP-CIT'],
    answer: 1,
    explanation:
      'PSMA (prostaat-specifiek membraanantigeen) is sterk verhoogd op prostaatkankercellen. FDG is niet specifiek en minder gevoelig bij prostaatkanker.',
    topic: 'Oncologie',
  },
  {
    id: 'q12',
    question: 'Wat is een veelvoorkomende oorzaak van fout-positieve FDG-opname in de darm?',
    options: [
      'Metforminegebruik',
      'Fysiologische darmactiviteit en recente maaltijd',
      'IJzergebrek',
      'Onvoldoende hydratatie',
    ],
    answer: 1,
    explanation:
      'De darmwand gebruikt glucose en kan focaal of diffuus opnemen. Een goede voorbereiding (nuchter, soms laxeerschema) en klinische correlatie zijn essentieel.',
    topic: 'Interpretatie',
  },
];
