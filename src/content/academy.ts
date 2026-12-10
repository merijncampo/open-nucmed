import type { AcademyModule, Lesson, QuizQuestion, TeachingCase } from '../lib/types';
import { LESSONS } from './lessons.ts';

/**
 * The lesson bodies live in `lessons.ts` so this file stays readable, and the
 * module list gets its counts from them: `lessons` used to be a number typed by
 * hand next to prose that promised 52 of them, with nothing to check either. Now
 * the number *is* the list, and a module without lessons fails the content gate.
 */

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'mod-fysica',
    title: 'Stralingsfysica & dosimetrie',
    slug: 'stralingsfysica',
    description:
      'Verval, activiteit, halveringstijd en effectieve dosis. Van de wet van Becquerel tot ALARA in de praktijk.',
    level: 'Basis',
    minutes: LESSONS['mod-fysica'].reduce((n, l) => n + l.minutes, 0),
    lessons: LESSONS['mod-fysica'],
    tag: 'Fysica',
  },
  {
    id: 'mod-hotlab',
    title: 'Hotlab & radiochemie',
    slug: 'radiochemie',
    description:
      'Generatorsystemen, labeling, kwaliteitscontrole en aseptisch werken in de radiopharmacy.',
    level: 'Gevorderd',
    minutes: LESSONS['mod-hotlab'].reduce((n, l) => n + l.minutes, 0),
    lessons: LESSONS['mod-hotlab'],
    tag: 'Radiochemie',
  },
  {
    id: 'mod-interpretatie',
    title: 'Beeldinterpretatie PET/CT',
    slug: 'interpretatie',
    description:
      'Systematisch lezen van PET/CT: SUV, artefacten, fysiologische opname en valkuilen.',
    level: 'Gevorderd',
    minutes: LESSONS['mod-interpretatie'].reduce((n, l) => n + l.minutes, 0),
    lessons: LESSONS['mod-interpretatie'],
    tag: 'Radiologie',
  },
  {
    id: 'mod-veiligheid',
    title: 'Stralingsbescherming in de kliniek',
    slug: 'veiligheid',
    description:
      'Afscherming, afstand, tijd. Praktijkregels voor verpleging, OK en oncologieverpleegkundigen.',
    level: 'Basis',
    minutes: LESSONS['mod-veiligheid'].reduce((n, l) => n + l.minutes, 0),
    lessons: LESSONS['mod-veiligheid'],
    tag: 'Veiligheid',
  },
  {
    id: 'mod-theranostiek',
    title: 'Theranostiek',
    slug: 'theranostiek',
    description:
      'Van diagnostische tracer naar therapeutisch radionuclide: PSMA, PRRT en dosimetrie.',
    level: 'Expert',
    minutes: LESSONS['mod-theranostiek'].reduce((n, l) => n + l.minutes, 0),
    lessons: LESSONS['mod-theranostiek'],
    tag: 'Oncologie',
  },
  {
    id: 'mod-praktijk',
    title: 'Patiëntcommunicatie',
    slug: 'patientcommunicatie',
    description:
      'Hoe leg je straling, voorbereiding en leefregels uit aan patiënten met beperkte gezondheidsvaardigheden.',
    level: 'Basis',
    minutes: LESSONS['mod-praktijk'].reduce((n, l) => n + l.minutes, 0),
    lessons: LESSONS['mod-praktijk'],
    tag: 'Communicatie',
  },
];

/**
 * Flattened lesson index, for search, the sitemap and the "next lesson" link.
 * Built once: the arrays are immutable content, not state.
 */
export interface LessonRef {
  module: AcademyModule;
  lesson: Lesson;
  /** 1-based position within its module. */
  number: number;
}

export const LESSON_INDEX: LessonRef[] = ACADEMY_MODULES.flatMap((module) =>
  module.lessons.map((lesson, i) => ({ module, lesson, number: i + 1 }))
);

export const findLesson = (moduleSlug: string, lessonSlug: string): LessonRef | undefined =>
  LESSON_INDEX.find((r) => r.module.slug === moduleSlug && r.lesson.slug === lessonSlug);

export const moduleBySlug = (slug: string): AcademyModule | undefined =>
  ACADEMY_MODULES.find((m) => m.slug === slug);

/** The lessons before and after a given one, across module boundaries. */
export const lessonNeighbours = (ref: LessonRef) => {
  const i = LESSON_INDEX.indexOf(ref);
  return {
    previous: i > 0 ? LESSON_INDEX[i - 1] : undefined,
    next: i < LESSON_INDEX.length - 1 ? LESSON_INDEX[i + 1] : undefined,
  };
};

/** How many questions one quiz session draws from the pool. */
export const QUIZ_SESSION_LENGTH = 8;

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
        window: { level: 0.5, width: 0.62 },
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
        window: { level: 0.45, width: 0.75 },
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
        window: { level: 0.52, width: 0.55 },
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
  {
    id: 'case-004',
    title: 'Bloed bij het plassen en een pijnlijke flank',
    patientAge: 67,
    sex: 'M',
    modality: 'SPECT/CT',
    tracer: '99mTc-MAG3',
    indication:
      'Recidiverende macrohematurie met pijn in de linkerflank. Echo toont een verwijde nierhilus; nierfunctie grenswaardig.',
    findings:
      'Vertraagde secretie in de linkernier met een gefocale, intens koude zone in het midden-bovenpoolgebied. Rechts een normale secretie- en excretiefase. Geen obstructie in de ureter.',

    impression:
      'Focaal functieverlies in de linkernier, passend bij een ruimte-innemend proces; geen obstructie. Aanvullende CT of MRI is nodig voor morfologische duiding.',
    diagnosis: 'Ruimte-innemend proces in de linkernier (niercelcarcinoom tot bewezen)',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'kidney',
        window: { level: 0.48, width: 0.7 },
        hotspots: [
          { x: 0.34, y: 0.47, r: 0.075, intensity: 0.85, label: 'Rechternier' },
          { x: 0.66, y: 0.5, r: 0.055, intensity: 0.4, label: 'Linkernier' },
        ],
        defects: [
          { x: 0.66, y: 0.42, r: 0.05, label: 'Koude zone bovenpool' },
          { x: 0.5, y: 0.66, r: 0.02, label: 'Blaas' },
        ],
      },
    ],
    teachingPoints: [
      'Een fotopene zone in een functionele nierscan is aspecifiek: cyste, tumor en abces geven hetzelfde beeld.',
      'Vergelijk altijd met de contralaterale nier: absolute opname zegt minder dan het verschil in secretie en excretie.',
      'Bij een grenswaardige nierfunctie bepaalt de splitfunctie of een ingreep veilig is.',
    ],
    differential: {
      options: [
        'Niercelcarcinoom',
        'Obstructie door een niersteen',
        'Pyelonefritis',
        'Een normale variant van de bovenpool',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-005',
    title: 'Plotselinge kortademigheid na een knieoperatie',
    patientAge: 34,
    sex: 'V',
    modality: 'SPECT/CT',
    tracer: '99mTc-MAA / 99mTc-Technegas',
    indication:
      'Acute dyspneu en pijn op de borst twee weken na arthroscopie. Zwanger tot bewezen onwaar; D-dimeer verhoogd.',
    findings:
      'Meerdere wigvormige, pleuraal gelegen perfusiedefecten in beide longen met normale ventilatie in dezelfde segmenten. Geen parenchymafwijking op de low-dose CT.',
    impression:
      'Mismatch tussen ventilatie en perfusie: hoog verdacht voor longembolieën. Behandeling kan starten zonder CTPA.',
    diagnosis: 'Longembolieën (V/Q-mismatch)',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'lungs',
        window: { level: 0.5, width: 0.8 },
        hotspots: [
          { x: 0.38, y: 0.4, r: 0.06, intensity: 0.7, label: 'Perfusie rechts' },
          { x: 0.62, y: 0.42, r: 0.06, intensity: 0.7, label: 'Perfusie links' },
        ],
        defects: [
          { x: 0.36, y: 0.34, r: 0.045, label: 'Wigvormig defect' },
          { x: 0.64, y: 0.52, r: 0.04, label: 'Wigvormig defect' },
        ],
      },
    ],
    teachingPoints: [
      'Een V/Q-scan is een mismatch-onderzoek: zonder ventilatiebeeld is een perfusiedefect niet te duiden.',
      'Bij jonge vrouwen en zwangeren weegt de veel lagere dosis op tegen de betere anatomie van CTPA.',
      'Pleuraal gelegen, wigvormige defecten zijn kenmerkend; COPD geeft juist matched defects.',
    ],
    differential: {
      options: [
        'Longembolieën',
        'Longontsteking',
        'COPD-exacerbatie',
        'Een normaal V/Q-beeld',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-006',
    title: 'Vermoeidheid en een traag werkende schildklier',
    patientAge: 45,
    sex: 'V',
    modality: 'Planair',
    tracer: '99mTc-pertechnetaat',
    indication:
      'Vermoeden op de ziekte van Graves met palpitaties, tremor en een zichtbaar vergrote schildklier; TSH verlaagd.',
    findings:
      'Diffuus en symmetrisch verhoogde opname in beide schildklierkwabben met een sterk verlaagde achtergrond. Geen koude nodus. Speekselklieren kleuren fysiologisch mee.',
    impression:
      'Diffuus verhoogde opname past bij de ziekte van Graves. Voor differentiatie met thyroiditis is de kliniek en het TSH-receptor-antilichaam doorslaggevend.',
    diagnosis: 'Ziekte van Graves (diffuse toxische struma)',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'thyroid',
        window: { level: 0.44, width: 0.66 },
        hotspots: [
          { x: 0.4, y: 0.46, r: 0.075, intensity: 0.95, label: 'Rechterkwab' },
          { x: 0.6, y: 0.46, r: 0.075, intensity: 0.95, label: 'Linkerkwab' },
          { x: 0.5, y: 0.52, r: 0.03, intensity: 0.5, label: 'Isthmus' },
        ],
      },
    ],
    teachingPoints: [
      'Diffuse opname = Graves; een enkel hete nodus met onderdrukte rest = toxisch adenoom.',
      'Bij thyroiditis is de opname juist laag, terwijl het klinische beeld op Graves kan lijken.',
      'Pertechnetaat beeldt opname af, niet organificatie; voor trapfunctie gebruikt men 123I of 131I.',
    ],
    differential: {
      options: [
        'Ziekte van Graves',
        'Subacute thyroiditis',
        'Toxisch adenoom',
        'Een multinodosa struma',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-007',
    title: 'Vage buikpijn en een verhoogd bilirubine',
    patientAge: 52,
    sex: 'V',
    modality: 'Planair',
    tracer: '99mTc-HIDA',
    indication:
      'Postprandiale pijn rechts bovenin, verhoogd bilirubine en een echo zonder galstenen. Verdenking op galblaasdyskinesie.',
    findings:
      'Normale leveropname en excretie naar de darm. De galblaas komt niet in beeld, ook niet na 90 minuten en na een vetrijke prikkel. Geen lekkage.',
    impression:
      'Non-visualisatie van de galblaas bij een normale lever- en darmfase: cysticusobstructie of chronische cholecystitis. Echo en kliniek bepalen het vervolg.',
    diagnosis: 'Niet-visualiserende galblaas (chronische cholecystitis of cysticusobstructie)',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'abdomen',
        window: { level: 0.46, width: 0.72 },
        hotspots: [
          { x: 0.38, y: 0.4, r: 0.09, intensity: 0.85, label: 'Lever' },
          { x: 0.52, y: 0.72, r: 0.05, intensity: 0.55, label: 'Darmactiviteit' },
        ],
        defects: [{ x: 0.46, y: 0.55, r: 0.045, label: 'Geen galblaas' }],
      },
    ],
    teachingPoints: [
      'Non-visualisatie is pas afwijkend na de juiste timing en prikkel; een vroege opname zegt niets.',
      'Een normale darmfase sluit een totale ductusobstructie uit.',
      'Bij een hoge bilirubine is de gevoeligheid van HIDA laag: eerst de obstructie oplossen.',
    ],
    differential: {
      options: [
        'Chronische cholecystitis met cysticusobstructie',
        'Een totale afsluiting van de ductus choledochus',
        'Een normaal HIDA-onderzoek',
        'Een lekkage van de galwegen',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-008',
    title: 'Stadiumbepaling bij longkanker',
    patientAge: 68,
    sex: 'M',
    modality: 'PET/CT',
    tracer: '18F-FDG',
    indication:
      'Recent vastgesteld niet-kleincellig longcarcinoom in de rechterbovenkwab; staging voor curatieve behandeling.',
    findings:
      'Intens FDG-avide tumor in de rechterbovenkwab met een SUVmax van 14. Eveneens FDG-avide ipsilaterale hiluslymfeklier. Geen mediastinale of supraclaviculaire opname, geen afstandsmetastasen. Hersenen niet beoordeeld (aparte MRI).',
    impression:
      'T2N1M0: tumor met ipsilaterale hilaire lymfeklierbetrokkenheid, zonder mediastinale of afstandsmetastasen. Chirurgie lijkt mogelijk; mediastinale stagering blijft nodig.',
    diagnosis: 'Niet-kleincellig longcarcinoom, stadium IIB (T2N1M0)',
    difficulty: 'Expert',
    images: [
      {
        pattern: 'thorax',
        window: { level: 0.5, width: 0.6 },
        hotspots: [
          { x: 0.62, y: 0.34, r: 0.075, intensity: 0.95, label: 'Tumor rechterbovenkwab' },
          { x: 0.56, y: 0.46, r: 0.035, intensity: 0.8, label: 'Hiluslymfeklier' },
          { x: 0.5, y: 0.2, r: 0.03, intensity: 0.45, label: 'Fysiologisch myocard' },
        ],
      },
    ],
    teachingPoints: [
      'FDG-PET verandert de staging bij een aanzienlijk deel van de longkankerpatiënten en voorkomt futile chirurgie.',
      'Een SUVmax alleen is geen bewijs van maligniteit; vergelijk met de CT-morfologie en de kliniek.',
      'Hersenen zijn een blinde vlek op PET/CT: hersenschade vraagt om een MRI met contrast.',
    ],
    differential: {
      options: [
        'Stadium IIB (T2N1M0)',
        'Stadium IV met afstandsmetastasen',
        'Stadium IA zonder lymfeklierbetrokkenheid',
        'Een ontstekingshaard zonder maligniteit',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-009',
    title: 'Toenemende botpijn en een hoge PSA',
    patientAge: 74,
    sex: 'M',
    modality: 'SPECT/CT',
    tracer: '99mTc-HDP',
    indication:
      'Bekende prostaatkanker met een snel stijgend PSA (12 ng/mL) en pijn in het bekken. Vraag: ossale metastasering?',
    findings:
      'Meerdere focaal intens verhoogde opnamen in het bekken, de lumbale wervelkolom en een rib, met de typische boogvormige stapeling in de wervelboog op de SPECT/CT. Fysiologische opname in de nieren en blaas.',
    impression:
      'Multipele ossale metastasen, passend bij gemetastaseerd prostaatcarcinoom. Voor responsevaluatie is een baseline PSMA-PET/CT te verkiezen boven herhaalde botscans.',
    diagnosis: 'Ossaal gemetastaseerd prostaatcarcinoom',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'skeleton',
        window: { level: 0.47, width: 0.78 },
        hotspots: [
          { x: 0.5, y: 0.44, r: 0.045, intensity: 0.9, label: 'Wervel L1' },
          { x: 0.5, y: 0.58, r: 0.04, intensity: 0.9, label: 'Wervel L4' },
          { x: 0.63, y: 0.66, r: 0.04, intensity: 0.85, label: 'Bekken rechts' },
          { x: 0.34, y: 0.5, r: 0.03, intensity: 0.85, label: 'Rib links' },
          { x: 0.5, y: 0.74, r: 0.03, intensity: 0.6, label: 'Blaas' },
        ],
      },
    ],
    teachingPoints: [
      'Een botscan toont botombouw, niet de tumor zelf: ook fracturen en artrose geven opname.',
      'De "superscan" (diffuus intense opname met weggevallen nieren) wijst op uitgebreide metastasering en wordt vaak gemist.',
      'Voor responsevaluatie bij prostaatkanker is PSMA-PET/CT sensitiever dan een botscan.',
    ],
    differential: {
      options: [
        'Ossale metastasen van prostaatcarcinoom',
        'Artrose van de wervelkolom',
        'De ziekte van Paget in één bot',
        'Een normaal botscanbeeld bij ouderen',
      ],
      answer: 0,
    },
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
      'De effectieve dosis is ongeveer tien keer lager',
      'De V/Q-scan is sneller klaar',
      'CTPA werkt niet bij jonge patiënten',
      'De V/Q-scan gebruikt geen radioactiviteit',
    ],
    answer: 0,
    explanation:
      'Een V/Q-SPECT geeft rond 1–2 mSv, terwijl een CTPA vaak 5–10 mSv geeft, met extra stralingsbelasting voor de borstklier. Bij jongere patiënten en zwangeren weegt dit verschil sterk.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q3',
    question: 'Wat betekent een SUVmax van 12 in een longlaesie op FDG-PET/CT?',
    options: [
      'Bewijs voor maligniteit',
      'Een meetfout',
      'Een waarde in mSv',
      'Een hoge glucosemetabolisme-waarde, passend bij onder andere maligniteit of actieve inflammatie',
    ],
    answer: 3,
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
      'Twee dagen in bed blijven',
      'Frequent plassen en veel drinken om de blaasdosis te verlagen',
      'Meteen weer autorijden en sporten',
    ],
    answer: 2,
    explanation:
      'De urinewegen zijn de belangrijkste excretieroute. Veel drinken en frequent plassen verlaagt de stralingsdosis in blaas en nieren aanzienlijk.',
    topic: 'Therapie',
  },
  {
    id: 'q6',
    question: 'Wat beschrijft het ALARA-principe?',
    options: [
      'Straling is altijd schadelijk',
      'Elke scan is verplicht',
      'Alleen alfastraling is gevaarlijk',
      'Dosis zo laag als redelijkerwijs mogelijk houden',
    ],
    answer: 3,
    explanation:
      'ALARA = As Low As Reasonably Achievable. Optimaliseer tijd, afstand en afscherming zonder de diagnostische kwaliteit of klinische noodzaak te ondermijnen.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q7',
    question: 'Waarom moet een patiënt bij FDG-PET/CT nuchter zijn?',
    options: [
      'Om misselijkheid te voorkomen',
      'Omdat contrast anders niet werkt',
      'Om competitie tussen glucose en FDG om opname te minimaliseren',
      'Om straling sneller uit te plassen',
    ],
    answer: 2,
    explanation:
      'FDG concurreert met glucose om dezelfde transporters. Een verhoogd bloedglucose verlaagt de tumoropname en daarmee de gevoeligheid van het onderzoek.',
    topic: 'Interpretatie',
  },
  {
    id: 'q8',
    question: 'Bij welke tracer ziet u fysiologisch intense opname in de speekselklieren op PET?',
    options: [
      '18F-FDG',
      '18F-PSMA',
      '99mTc-MDP',
      '68Ga-DOTATATE',
    ],
    answer: 3,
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
      'Ongeveer 4 mSv',
      'Ongeveer 0,1 mSv',
      'Ongeveer 50 mSv',
      'Ongeveer 100 mSv',
    ],
    answer: 0,
    explanation:
      'Een botscan met 500–700 MBq 99mTc-HDP geeft ongeveer 4 mSv. Ter vergelijking: de jaarlijkse achtergrondstraling in Nederland is circa 2,5 mSv.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q11',
    question: 'Welke tracer is receptor-specifiek voor prostaatkankercellen?',
    options: ['18F-PSMA-1007', '18F-FDG', '99mTc-MAA', '123I-FP-CIT'],
    answer: 0,
    explanation:
      'PSMA (prostaat-specifiek membraanantigeen) is sterk verhoogd op prostaatkankercellen. FDG is niet specifiek en minder gevoelig bij prostaatkanker.',
    topic: 'Oncologie',
  },
  {
    id: 'q13',
    question: 'Hoe localiseert een SPECT-camera de gammastraling van een tracer?',
    options: [
      'Met een supergeleidende magneet',
      'Met een röntgenbuis die door de patiënt schijnt',
      'Met een loodcollimator en een NaI(Tl)-kristal met fotomultiplierbuizen',
      'Door de vervaltijd van de tracer te meten',
    ],
    answer: 2,
    explanation:
      'De collimator laat alleen gamma’s uit één richting door; het NaI(Tl)-kristal zet ze om in lichtflitsen, die fotomultiplierbuizen versterken en omzetten in een positie. Zonder collimator is er geen richtingsinformatie en dus geen beeld.',
    topic: 'Fysica',
  },
  {
    id: 'q14',
    question: 'Hoeveel van de beginactiviteit is er over na drie halveringstijden?',
    options: [
      'Ongeveer 33 % van de beginwaarde',
      'Ongeveer 50 % van de beginwaarde',
      'Ongeveer 12,5 % van de beginwaarde',
      'Er is dan niets meer over',
    ],
    answer: 2,
    explanation:
      'Elke halveringstijd halveert de activiteit: 50 %, dan 25 %, dan 12,5 %. Bij technetium-99m (6,01 uur) is dat na ongeveer achttien uur — de reden dat een gemorste dosis na een werkdag grotendeels vervallen is.',
    topic: 'Fysica',
  },
  {
    id: 'q15',
    question: 'Waarom is PSMA-PET/CT gevoeliger dan een botscan bij prostaatkanker?',
    options: [
      'Omdat een botscan te lang duurt om kleine tumoren te zien',
      'Omdat PSMA bindt aan een eiwit dat prostaatkankercellen sterk tot expressie brengen, ook buiten het skelet',
      'Omdat PSMA-PET/CT geen radioactieve tracer gebruikt',
      'Omdat een botscan alle prostaatkankercellen mist',
    ],
    answer: 1,
    explanation:
      'Een botscan toont alleen botreactie op een metastase. PSMA bindt aan het prostaat-specifieke membraanantigeen en maakt daardoor ook lymfeklier- en orgaametastasen zichtbaar, vaak al bij een veel lagere PSA-waarde.',
    topic: 'Oncologie',
  },
  {
    id: 'q16',
    question: 'Wat is de belangrijkste reden voor een diagnostische scan vóór 177Lu-PSMA-therapie?',
    options: [
      'De nierfunctie meten',
      'Het gewicht van de patiënt bepalen',
      'De schildklier blokkeren',
      'Vaststellen of de tumor PSMA tot expressie brengt',
    ],
    answer: 3,
    explanation:
      'De theranostiek-gedachte: alleen tumoren met voldoende PSMA-opname hebben baat bij 177Lu-PSMA. De diagnostische scan met een PSMA-tracer voorspelt dus of de therapie zin heeft.',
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
