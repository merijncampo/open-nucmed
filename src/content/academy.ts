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

  {
    id: 'case-010',
    title: 'Vergeten en een traag wordende taal',
    patientAge: 68,
    sex: 'V',
    modality: 'PET/CT',
    tracer: '18F-FDG',
    indication:
      'Progressieve geheugenklachten en woordvindstoornissen sinds twee jaar, MMSE 22. Vraag: past het beeld bij de ziekte van Alzheimer of bij frontotemporale dementie?',
    findings:
      'Symmetrisch verlaagde FDG-opname in de pariëtale en posterieure cingulate cortex, met sparing van de sensorimotorische schors en de basale ganglia. Het cerebellum is normaal.',
    impression:
      'Hypometabolisme in een patroon dat past bij de ziekte van Alzheimer. Een frontotemporaal patroon (frontaal en anterieur temporaal) ontbreekt.',
    diagnosis: 'Ziekte van Alzheimer (FDG-PET-patroon)',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'brain',
        window: { level: 0.5, width: 0.6 },
        hotspots: [
          { x: 0.36, y: 0.42, r: 0.07, intensity: 0.55, label: 'Pariëtale cortex links' },
          { x: 0.64, y: 0.42, r: 0.07, intensity: 0.55, label: 'Pariëtale cortex rechts' },
        ],
        defects: [
          { x: 0.5, y: 0.36, r: 0.06, label: 'Posterieure cingulate' },
          { x: 0.3, y: 0.55, r: 0.05, label: 'Temporaal links' },
        ],
      },
    ],
    teachingPoints: [
      'FDG-PET laat het glucosemetabolisme zien; een typisch Alzheimer-patroon is pariëtale en posterieure cingulate hypometabolisme met gespaarde sensomotorische cortex.',
      'Amyloïd-PET beantwoordt een andere vraag (is er amyloïd?) dan FDG-PET (welk netwerk doet minder mee?).',
      'De klinische diagnose blijft leidend: een scan ondersteunt, vervangt niet.',
    ],
    differential: {
      options: [
        'Ziekte van Alzheimer',
        'Frontotemporale dementie',
        'Vasculaire dementie met een grote infarctzone',
        'Normaal verouderingspatroon',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-011',
    title: 'Rugpijn met koorts na een spondylodese',
    patientAge: 57,
    sex: 'M',
    modality: 'SPECT/CT',
    tracer: '99mTc-HDP (driefasen)',
    indication:
      'Koorts en toenemende rugpijn vier maanden na een lumbale fusie. CRP 78 mg/L. Vraag: prothese-infectie of normale postoperatieve botombouw?',
    findings:
      'In de driefasenopname is er toegenomen perfusie en een focaal intens gebied rond de pedikelschroef op L4, ook in de late fase. De SPECT/CT localiseert de opname aan de schroef-botinterface, niet diffuus rond de gehele fusie.',
    impression:
      'Focaal verhoogde botombouw rond één schroef, passend bij een geïnfecteerde prothese of een loslatende schroef. Differentiatie met een FDG-PET/CT of punctie is nodig.',
    diagnosis: 'Verdenking prothese-infectie rond een lumbale pedikelschroef',
    difficulty: 'Expert',
    images: [
      {
        pattern: 'skeleton',
        window: { level: 0.48, width: 0.72 },
        hotspots: [
          { x: 0.5, y: 0.48, r: 0.035, intensity: 0.95, label: 'Schroef L4 links' },
          { x: 0.56, y: 0.49, r: 0.025, intensity: 0.75, label: 'Schroef L4 rechts' },
          { x: 0.5, y: 0.42, r: 0.02, intensity: 0.45, label: 'Fusiemateriaal' },
        ],
      },
    ],
    teachingPoints: [
      'Na een fusie is enige opname maandenlang normaal; een driefasenopname helpt om actieve ontsteking van restombouw te onderscheiden.',
      'De SPECT/CT is hier de winst: zonder CT is niet te zeggen welke schroef het betreft.',
      'Bij een prothese in het bot is een negatieve scan sterker dan een positieve.',
    ],
  },
  {
    id: 'case-012',
    title: 'Hoge bloeddruk en aanvallen van hartkloppingen',
    patientAge: 44,
    sex: 'V',
    modality: 'SPECT/CT',
    tracer: '123I-MIBG',
    indication:
      'Periodes van hoofdpijn, zweten en palpitaties met sterk wisselende bloeddruk. Metanefrines verhoogd. CT toont een bijniermassa van 3 cm.',
    findings:
      'Intens verhoogde MIBG-opname in de rechterbijniermassa, met een normale, matige opname in het hart en de speekselklieren. Geen andere haarden in het lichaam.',
    impression:
      'MIBG-avide bijniertumor, passend bij een feochromocytoom. Geen aanwijzingen voor multipele paragangliomen of metastasen.',
    diagnosis: 'Feochromocytoom van de rechterbijnier',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'abdomen',
        window: { level: 0.5, width: 0.65 },
        hotspots: [
          { x: 0.42, y: 0.5, r: 0.06, intensity: 0.95, label: 'Bijnier rechts' },
          { x: 0.38, y: 0.46, r: 0.045, intensity: 0.6, label: 'Lever' },
          { x: 0.56, y: 0.72, r: 0.05, intensity: 0.7, label: 'Blaas' },
        ],
      },
    ],
    teachingPoints: [
      'MIBG gaat via het noradrenaline-transportsysteem de cel in; het is geen receptorligand zoals DOTATATE.',
      'Sommige geneesmiddelen (labetalol, tricyclische antidepressiva, cocaïne) blokkeren de opname; dat moet vooraf gemeld worden.',
      'Voor de operatie is lokalisatie en het uitsluiten van bilaterale ziekte bepalend.',
    ],
    differential: {
      options: [
        'Feochromocytoom',
        'Een adenoom van de bijnierschors',
        'Een myelolipoom',
        'Een normale bijnier met een incidentaloom elders',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-013',
    title: 'Een koude knobbel in een traag werkende schildklier',
    patientAge: 39,
    sex: 'V',
    modality: 'Planair',
    tracer: '99mTc-pertechnetaat',
    indication:
      'Palpabele knobbel in de rechter schildklierkwab, TSH licht verhoogd, echo toont een solide nodus van 2,4 cm met microcalcificaties.',
    findings:
      'De rechter schildklierkwab toont een focaal koude zone ter plaatse van de nodus, met verder een normaal opnamepatroon en een normale traan- en speekselklieropname.',
    impression:
      'Koude nodus in een verder normale schildklier. De scintigrafie sluit een autonoom adenoom uit; de echo-kenmerken vragen om cytologie.',
    diagnosis: 'Koude schildkliernodus, verdacht op maligniteit',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'thyroid',
        window: { level: 0.45, width: 0.6 },
        hotspots: [
          { x: 0.5, y: 0.36, r: 0.03, intensity: 0.55, label: 'Speekselklier' },
        ],
        defects: [
          { x: 0.62, y: 0.55, r: 0.055, label: 'Koude nodus rechts' },
        ],
      },
    ],
    teachingPoints: [
      'Een koude nodus is niet automatisch een carcinoom: de meeste zijn benigne.',
      'De scintigrafie beantwoordt de functievraag; de echo beantwoordt de vormvraag, en die stuurt de punctie.',
      'Bij een autonome nodus is de schildklierfunctie meestal hyperthyreoot — dat verandert het beleid.',
    ],
    differential: {
      options: [
        'Een schildkliernodus met echo-kenmerken die cytologie vragen',
        'Een autonoom adenoom',
        'De ziekte van Graves',
        'Een thyreoïditis',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-014',
    title: 'Luchttekort na een knieoperatie',
    patientAge: 62,
    sex: 'V',
    modality: 'SPECT/CT',
    tracer: '99mTc-MAA (perfusie)',
    indication:
      'Acute dyspneu en tachycardie tien dagen na een knieprothese. D-dimeer verhoogd, echocardiografie toont rechterventrikelbelasting.',
    findings:
      'Meerdere segmentale perfusiedefecten in beide longvelden op de SPECT/CT, met een wigvormig defect in de rechter onderkwab. De ventilatie is ter plaatse normaal (V/Q mismatch).',
    impression:
      'Multipele segmentale mismatches, passend bij longembolieën. Geen tekenen van een groot centrale embolus.',
    diagnosis: 'Longembolieën na recente orthopedische chirurgie',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'lungs',
        window: { level: 0.5, width: 0.65 },
        hotspots: [
          { x: 0.35, y: 0.4, r: 0.06, intensity: 0.6, label: 'Linkerlong' },
          { x: 0.63, y: 0.42, r: 0.06, intensity: 0.6, label: 'Rechterlong' },
        ],
        defects: [
          { x: 0.62, y: 0.6, r: 0.05, label: 'Segmentaal defect rechts' },
          { x: 0.34, y: 0.36, r: 0.035, label: 'Subsegmentaal defect links' },
        ],
      },
    ],
    teachingPoints: [
      'Een V/Q-scan is een mismatch-onderzoek: perfusie zonder ventilatie is de afwijking.',
      'Bij een normale perfusiescan is een longembolie vrijwel uitgesloten.',
      'De stralingsdosis van een V/Q-SPECT ligt rond 1–2 mSv, aanzienlijk lager dan van een CTPA.',
    ],
    differential: {
      options: [
        'Longembolieën',
        'Een exacerbatie van COPD',
        'Pneumonie',
        'Hartfalen met longoedeem',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-015',
    title: 'Onduidelijke oorzaak van chronische diarree',
    patientAge: 47,
    sex: 'V',
    modality: 'Planair',
    tracer: '75Se-SeHCAT',
    indication:
      'Waterige diarree sinds twee jaar na een cholecystectomie. Coloscopie en calprotectine zijn normaal. Vraag: galzuurmalabsorptie?',
    findings:
      'De retentie van de SeHCAT-capsule is na zeven dagen 4 procent van de beginwaarde. De referentiewaarde ligt in de meeste laboratoria boven 15 procent; onder 5 procent wijst op ernstige malabsorptie.',
    impression:
      'Sterk verlaagde galzuurretentie, passend bij galzuurmalabsorptie. Dat past bij de voorgeschiedenis van een cholecystectomie.',
    diagnosis: 'Galzuurmalabsorptie na cholecystectomie',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'abdomen',
        window: { level: 0.5, width: 0.55 },
        hotspots: [
          { x: 0.5, y: 0.5, r: 0.05, intensity: 0.4, label: 'Restactiviteit darm' },
        ],
        defects: [{ x: 0.5, y: 0.62, r: 0.05, label: 'Geen galblaas' }],
      },
    ],
    teachingPoints: [
      'De uitslag is een percentage, geen beeld: de scan meet retentie over tijd.',
      'De grenswaarden verschillen per laboratorium en per protocol (7 dagen versus 4 dagen).',
      'Een proefbehandeling met een galzuurbinder kan de diagnose ondersteunen.',
    ],
  },
  {
    id: 'case-016',
    title: 'Een pijnlijke heup met een schroef erin',
    patientAge: 55,
    sex: 'M',
    modality: 'SPECT/CT',
    tracer: '99mTc-HDP (driefasen)',
    indication:
      'Aanhoudende heuppijn twee jaar na een gecementeerde heupprothese. CRP licht verhoogd, röntgen zonder duidelijke loslating.',
    findings:
      'In de arteriële fase normale perfusie; in de bloedpoolfase en de late fase een bandvormige opname rond de proximale femur aan de zijde van de steel. SPECT/CT toont de opname aan het grensvlak tussen steel en bot, met een smalle radiolucente zone op de CT.',
    impression:
      'Focaal verhoogde botombouw rond de steel met een lucente zone: verdenking op aseptische loslating. Een infectie kan niet op grond van deze scan worden uitgesloten.',
    diagnosis: 'Verdenking aseptische loslating van een heupprothese',
    difficulty: 'Expert',
    images: [
      {
        pattern: 'skeleton',
        window: { level: 0.47, width: 0.7 },
        hotspots: [
          { x: 0.58, y: 0.62, r: 0.045, intensity: 0.9, label: 'Steel proximaal' },
          { x: 0.55, y: 0.52, r: 0.03, intensity: 0.55, label: 'Kom rechts' },
        ],
      },
    ],
    teachingPoints: [
      'Een driefasenopname onderscheidt perfusie, hyperemie en botombouw; alleen de late fase zegt niets over de aard van de opname.',
      'Bij een gecementeerde prothese kan cement zelf een rand rond de steel geven.',
      'Voor infectie versus loslating is een FDG-PET/CT of een leucocyten-scan vaak de volgende stap.',
    ],
    differential: {
      options: [
        'Aseptische loslating van de steel',
        'Periprothetische infectie',
        'Een normale postoperatieve situatie',
        'Een stressfractuur van het femur',
      ],
      answer: 0,
    },
  },
  {
    id: 'case-017',
    title: 'Een pijnlijke schouder zonder duidelijke oorzaak',
    patientAge: 33,
    sex: 'V',
    modality: 'SPECT/CT',
    tracer: '99mTc-HDP (driefasen)',
    indication:
      'Sinds een klein trauma aanhoudende pijn, zwelling en temperatuurverschil in de rechterarm, met stijfheid en huidverkleuring. Vraag: complex regionaal pijnsyndroom?',
    findings:
      'In de bloedpoolfase verhoogde perfusie rond de rechterpols en hand; in de late fase diffuse, periarticulaire opname in dezelfde regio. De contralaterale zijde is normaal.',
    impression:
      'Driefasenpatroon met verhoogde perfusie en periarticulaire opname, passend bij CRPS. De bevindingen zijn ondersteunend, niet bewijzend.',
    diagnosis: 'Complex regionaal pijnsyndroom (CRPS)',
    difficulty: 'Gevorderd',
    images: [
      {
        pattern: 'skeleton',
        window: { level: 0.5, width: 0.68 },
        hotspots: [
          { x: 0.68, y: 0.55, r: 0.05, intensity: 0.8, label: 'Rechterpols' },
          { x: 0.7, y: 0.62, r: 0.045, intensity: 0.7, label: 'Rechterhand' },
          { x: 0.3, y: 0.55, r: 0.04, intensity: 0.3, label: 'Linkerpols' },
        ],
      },
    ],
    teachingPoints: [
      'CRPS is een klinische diagnose; de scan kan het beeld ondersteunen of andere oorzaken uitsluiten.',
      'Het patroon verandert met de ziekteduur: in een late fase kan de opname juist verlaagd zijn.',
      'Vergelijk altijd contralateraal; een symmetrische opname zegt niets.',
    ],
  },
  {
    id: 'case-018',
    title: 'Een pijnlijke knie bij een tiener',
    patientAge: 15,
    sex: 'M',
    modality: 'PET/CT',
    tracer: '18F-NaF',
    indication:
      'Pijn in de proximale tibia sinds enkele weken, toenemend bij sport. Röntgen zonder duidelijke fractuur. Vraag: stressfractuur?',
    findings:
      'Focaal, intens verhoogde NaF-opname in de ventrale cortex van de proximale tibia, precies op de insertie van de patellapees, zonder corticale doorbreking op de CT.',
    impression:
      'Focale verhoogde botombouw op een mechanisch belaste insertie, passend bij een stressreactie of vroege stressfractuur.',
    diagnosis: 'Stressreactie van de proximale tibia',
    difficulty: 'Basis',
    images: [
      {
        pattern: 'skeleton',
        window: { level: 0.5, width: 0.66 },
        hotspots: [
          { x: 0.45, y: 0.72, r: 0.04, intensity: 0.9, label: 'Proximale tibia' },
        ],
      },
    ],
    teachingPoints: [
      'NaF bindt aan botmineraal en heeft een hogere resolutie dan een botscan met 99mTc-HDP.',
      'Een stressreactie zonder corticale breuk is een andere behandelaanpak dan een echte fractuur.',
      'Vergelijk met de MRI; bij kinderen eerst de eenvoudigste modaliteit zonder straling.',
    ],
    differential: {
      options: [
        'Stressreactie van de proximale tibia',
        'Een osteosarcoom',
        'Een infectie van de tibia',
        'Een normale groeischijf',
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
  {
    id: 'q17',
    question: 'Waarom heeft 68Ga-PSMA-11 een kortere wachttijd dan 18F-FDG?',
    options: [
      'De nierklaring van PSMA is sneller, waardoor het doelweefsel eerder contrast geeft',
      'Gallium-68 heeft een langere halveringstijd',
      'PSMA bindt direct aan het bot',
      'FDG heeft geen wachttijd nodig',
    ],
    answer: 0,
    explanation:
      'Na injectie moet de tracer zich verdelen en moet de achtergrond in bloed en weke delen dalen voordat het doelwit afleesbaar is. Die tijd verschilt per tracer en per doelwit, en staat daarom per protocol in de voorbereiding van uw afdeling — niet omdat een van beide "direct" kan.',
    topic: 'Fysica',
  },
  {
    id: 'q18',
    question: 'Wat gebeurt er met de beeldkwaliteit als u een botscan te snel na de injectie start?',
    options: [
      'Er is te veel tracer in het bloed en de weke delen, waardoor het contrast met het bot laag is',
      'Het bot neemt dan juist meer tracer op',
      'De camera kan de tracer dan niet detecteren',
      'Er verandert niets aan het beeld',
    ],
    answer: 0,
    explanation:
      '99mTc-HDP moet zich nog aan het bot binden en de niet-gebonden fractie moet via de nieren verdwijnen. Vandaar de opname van twee tot vier uur: eerder scannen geeft een "vies" beeld met hoge achtergrond.',
    topic: 'Interpretatie',
  },
  {
    id: 'q19',
    question: 'Welke tracer gebruikt u voor een FDG-PET/CT bij een vermoeden op infectie van een vaatprothese?',
    options: [
      '99mTc-HDP',
      '18F-FDG',
      '123I-MIBG',
      '99mTc-MAA',
    ],
    answer: 1,
    explanation:
      'FDG hoopt zich op in cellen met een hoog glucosemetabolisme, waaronder geactiveerde leukocyten. Dat maakt het geschikt voor een ontstekingsbeeld, met de kanttekening dat ook tumor, wondgenezing en recente chirurgie focaal opnemen.',
    topic: 'Interpretatie',
  },
  {
    id: 'q20',
    question: 'Waarom krijgt een patiënt vóór een schildklier-uptakemeting het advies geen jodiumrijk contrastmiddel te ondergaan?',
    options: [
      'Jodium blokkeert de opname van de testdosis en maakt de meting onbetrouwbaar',
      'Jodium verhoogt de stralingsdosis van de camera',
      'Het contrastmiddel reageert met de tracer',
      'Het is alleen een kwestie van smaak',
    ],
    answer: 0,
    explanation:
      'De schildklier reguleert haar jodiumopname. Na een jodiumrijke belasting is de opname dagen tot weken onderdrukt (het Wolff-Chaikoff-effect), waardoor een uptakemeting te laag uitvalt en de dosimetrie voor 131I-therapie onjuist wordt.',
    topic: 'Therapie',
  },
  {
    id: 'q21',
    question: 'Wat is het voordeel van een DMSA-scan boven een gewone nierfunctiescan bij een kind met terugkerende urineweginfecties?',
    options: [
      'DMSA bindt aan de nierschors, waardoor littekenweefsel zichtbaar wordt',
      'DMSA geeft een betere afbeelding van de blaas',
      'DMSA heeft een langere halveringstijd',
      'DMSA meet de glomerulaire filtratiesnelheid',
    ],
    answer: 0,
    explanation:
      'DMSA wordt door de proximale tubuluscellen opgenomen en blijft in de schors achter. Een litteken laat een defect zien; een gewone MAG3-scan laat vooral de afvoer zien.',
    topic: 'Interpretatie',
  },
  {
    id: 'q22',
    question: 'Waarom is een SeHCAT-onderzoek een week lang, terwijl de stralingsdosis zeer laag is?',
    options: [
      'Het verval van Seleen-75 is te langzaam om eerder te meten',
      'De capsule moet eerst door de maag',
      'De meting vergelijkt de retentie op dag 1 met die na enkele dagen tot een week',
      'De camera is een week bezet',
    ],
    answer: 2,
    explanation:
      'De uitslag is een retentiepercentage: hoeveel van de gemerkte galzoutverbinding is na een week nog in het lichaam. Galzuurmalabsorptie geeft een lage retentie. De lange adem van het onderzoek komt uit het protocol, niet uit de straling.',
    topic: 'Fysica',
  },
  {
    id: 'q23',
    question: 'Wat is de rol van carbidopa bij een 18F-DOPA PET/CT?',
    options: [
      'Het remt de perifere decarboxylering, zodat meer tracer de hersenen bereikt',
      'Het beschermt de schildklier',
      'Het versnelt de nierklaring',
      'Het is een narcosemiddel',
    ],
    answer: 0,
    explanation:
      'Carbidopa blokkeert het enzym dat DOPA buiten het centraal zenuwstelsel omzet. Daardoor blijft meer tracer beschikbaar voor opname in de basale ganglia of in neuro-endocriene tumorweefsel.',
    topic: 'Fysica',
  },
  {
    id: 'q24',
    question: 'Waarom wordt een patiënt na een 177Lu-PSMA-therapie geadviseerd om de eerste dagen meer afstand te houden tot kinderen en zwangeren?',
    options: [
      'De patiënt is dan nog besmettelijk voor anderen',
      'De patiënt straalt zelf nog enige tijd, en kinderen zijn gevoeliger voor dezelfde dosis',
      'De urine is radioactief en mag niet worden doorgespoeld',
      'Het is een voorzorgsmaatregel zonder stralingskundige grond',
    ],
    answer: 1,
    explanation:
      'De activiteit vervalt in het lichaam, maar niet direct. De exacte duur en de afstand hangen af van de toegediende activiteit en het protocol van de afdeling; de leefregels van uw eigen afdeling zijn daarom leidend.',
    topic: 'Stralingsveiligheid',
  },
  {
    id: 'q25',
    question: 'Wat betekent het als een PET/CT een SUVmax van 2,5 laat zien in een longhaard?',
    options: [
      'Dat sluit maligniteit uit',
      'Dat bewijst maligniteit',
      'Het is een grensgebied: de waarde alleen beslist niet, de klinische context en het beeld wel',
      'De waarde is niet meetbaar',
    ],
    answer: 2,
    explanation:
      'Er bestaat geen universele afkapwaarde die maligniteit bewijst. Bij een longhaard wegen grootte, groeipatroon (CT), locatie en de vraagstelling mee; een PET/CT is een aanvulling op het CT-beeld, geen vervanging van de pathologie.',
    topic: 'Interpretatie',
  },
];
