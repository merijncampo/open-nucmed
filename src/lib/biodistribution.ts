/**
 * Biodistributie in de tijd: waar zit een tracer, en wanneer.
 *
 * Dit is het rekenhart van de biodistributiekaart op /biodistributie. Het model is
 * bewust simpel en expliciet: elk orgaan heeft een opkomst en een afname, en wat
 * je ziet is hun verschil.
 *
 *   A(t) = opkomst(t) − afname(t)
 *
 * De opkomst is een eendimensionale benadering van een perfusie-gedreven opname:
 *
 *   opkomst(t) = 1 − e^(−ln2 · t / T½op)
 *
 * De afname is een som van twee exponenten, één voor de snelle klaring (bloed,
 * vrij pertechnetaat) en één voor de langzame (retentie in het doelweefsel of
 * uitscheiding via nier of lever). Beide met een halveringstijd, geen willekeurige
 * kromme: een halveringstijd is iets wat een clinicus kan natrekken.
 *
 *   afname(t) = snelle fractie · 2^(−t/T½snel) + (1 − snelle fractie) · 2^(−t/T½traag)
 *
 * Daaroverheen gaat het fysische verval van de nuclide. Die twee zijn níet
 * hetzelfde en dat is precies het punt van deze kaart: de biologie neemt af
 * (klaring) en de nuclide vervalt (fysica), en bij 99mTc zit daar maar een factor
 * twee tussen — bij 68Ga is het verval zo snel dat de biologie het amper haalt.
 *
 * ## Wat dit model wél en niet is
 *
 * Wél: de volgorde en de verhoudingen kloppen met hoe deze studies worden gelezen.
 * Een FDG-hersenopname is op 60 minuten ongeveer zoals een echte FDG-hersenopname
 * eruitziet; de blaas is bij PSMA heter dan de lever; bij een MDP-botscan is het
 * skelet na drie uur het helderst en is de weke delen achtergrond weggetrokken.
 *
 * Niet: dit is geen farmacokinetisch model en geen vervanging van een
 * dosimetriepakket. De getallen zijn relatieve gewichten (0–1) per orgaan, geen
 * SUV's en geen MBq. De waarden zijn gekozen op basis van de beschreven
 * biokinetiek in de literatuur en de vulkaangegevens van de tracers, maar ze zijn
 * niet aan een specifieke camera of patiënt gekalibreerd. Op de kaart staat dat ook.
 *
 * Medisch-honest: de tijdperken waarin de kaart "leeft" zijn die van de
 * beeldvorming. Na 24 uur is er bij de meeste diagnostische tracers niets meer te
 * zien behalve bij de renale route, en dat is ook wat de kaart laat zien.
 */

import type { Radionuclide } from './types';

export type OrganId =
  | 'cortex'
  | 'myocard'
  | 'lever'
  | 'milt'
  | 'nieren'
  | 'blaas'
  | 'speeksel'
  | 'darmen'
  | 'skelet'
  | 'long'
  | 'schildklier'
  | 'hersenen'
  | 'tumor'
  | 'bloed';

export interface Organ {
  id: OrganId;
  label: string;
  /** Korte anatomische aanduiding voor in de lijst. */
  region: string;
  /** Middelpunt en afmetingen in het 0–100 × 0–160 viewbox van de kaart. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Hoe diffuus het orgaan zich aftekent. */
  soft?: number;
  /** Uit welke kant van het lichaam dit orgaan zijn signaal haalt, voor de legenda. */
  note: string;
}

/**
 * De orgaanlijst is één keer gedefinieerd: de kaart, de kliklijst en de
 * berekeningen gebruiken dezelfde ids, zodat een orgaan niet op twee plekken
 * anders kan heten.
 */
export const ORGANS: Organ[] = [
  {
    id: 'cortex',
    label: 'Hersenschors',
    region: 'CZS',
    x: 50,
    y: 15,
    rx: 11,
    ry: 7,
    soft: 3,
    note: 'Gebruikt glucose, dus FDG hoopt zich op in de cortex en de basale kernen.',
  },
  {
    id: 'myocard',
    label: 'Myocard',
    region: 'Hart',
    x: 54,
    y: 44,
    rx: 7,
    ry: 5.5,
    soft: 2,
    note: 'Vetzuur- en glucoseverbruik; bij FDG afhankelijk van nuchterheid en dieet.',
  },
  {
    id: 'lever',
    label: 'Lever',
    region: 'Abdomen',
    x: 45,
    y: 63,
    rx: 10,
    ry: 7.5,
    soft: 3,
    note: 'Grootste orgaan, eerste-passage; bijna elke tracer komt hier langs.',
  },
  {
    id: 'milt',
    label: 'Milt',
    region: 'Abdomen',
    x: 60,
    y: 64,
    rx: 4.5,
    ry: 6,
    soft: 2,
    note: 'Reticulo-endothelieel weefsel; bij sommige tracers een normale, soms felle opname.',
  },
  {
    id: 'nieren',
    label: 'Nieren',
    region: 'Urogenitaal',
    x: 41,
    y: 72,
    rx: 3.6,
    ry: 6,
    soft: 2,
    note: 'Uitscheidingsroute voor vrijwel elke kleine tracer. Fysiologisch heet, geen afwijking.',
  },
  {
    id: 'blaas',
    label: 'Urineblaas',
    region: 'Urogenitaal',
    x: 50,
    y: 89,
    rx: 5.5,
    ry: 5,
    soft: 3,
    note: 'Verzamelbekken van alles wat de nier uitscheidt: vaak het heetste punt van de scan.',
  },
  {
    id: 'speeksel',
    label: 'Speeksel- en traanklieren',
    region: 'Hoofd/hals',
    x: 50,
    y: 23,
    rx: 8,
    ry: 2.4,
    soft: 2,
    note: 'Klieren met actief transport; bij PSMA en DOTATOC een bekende fysiologische opname.',
  },
  {
    id: 'darmen',
    label: 'Darm',
    region: 'Abdomen',
    x: 50,
    y: 70,
    rx: 13,
    ry: 6,
    soft: 4,
    note: 'Beweeglijk en wisselend gevuld — de meest voorkomende bron van twijfel op een buikscan.',
  },
  {
    id: 'skelet',
    label: 'Skelet',
    region: 'Bot',
    x: 50,
    y: 78,
    rx: 8,
    ry: 60,
    soft: 4,
    note: 'Botombouw: waar osteoblasten werken, wordt botzoekende tracer ingebouwd.',
  },
  {
    id: 'long',
    label: 'Longen',
    region: 'Thorax',
    x: 50,
    y: 42,
    rx: 13,
    ry: 10,
    soft: 5,
    note: 'Capillaire doorstroming; bij MAA blijft de tracer hier fysiek steken.',
  },
  {
    id: 'schildklier',
    label: 'Schildklier',
    region: 'Hoofd/hals',
    x: 50,
    y: 27,
    rx: 3.6,
    ry: 2.2,
    soft: 1.5,
    note: 'Jodiumtransport; bij pertechnetaat normaal zichtbaar, bij FDG niet.',
  },
  {
    id: 'hersenen',
    label: 'Hersenstam en kleine hersenen',
    region: 'CZS',
    x: 50,
    y: 20,
    rx: 4.5,
    ry: 2.8,
    soft: 2,
    note: 'Lager glucosegebruik dan de cortex; het contrast hiertussen is wat een FDG-scan leesbaar maakt.',
  },
  {
    id: 'tumor',
    label: 'Tumor / metastase',
    region: 'Pathologie',
    x: 60,
    y: 55,
    rx: 3,
    ry: 3,
    soft: 1.5,
    note: 'Geen orgaan maar een voorbeeldlaesie: laat zien wanneer pathologie boven achtergrond uitkomt.',
  },
  {
    id: 'bloed',
    label: 'Bloedpool',
    region: 'Vaten',
    x: 50,
    y: 62,
    rx: 20,
    ry: 56,
    soft: 6,
    note: 'Wat nog in de circulatie zit voordat het weefsel het opneemt of de nier het uitprint.',
  },
];

export const ORGAN_BY_ID: Record<OrganId, Organ> = Object.fromEntries(
  ORGANS.map((organ) => [organ.id, organ])
) as Record<OrganId, Organ>;

/**
 * Tijdverloop van één orgaan, in fracties van zijn eigen maximum.
 *
 * `onsetMinutes` is de tijdconstante van de opkomst, `fastMinutes` en
 * `slowMinutes` die van de twee afnames. `fastShare` is welk deel van het signaal
 * via de snelle route verdwijnt (bloedpool) en welk deel via de langzame blijft
 * hangen (doelweefsel, bot, tumor).
 */
export interface OrganKinetics {
  onsetMinutes: number;
  fastMinutes: number;
  slowMinutes: number;
  fastShare: number;
  /** Relatief gewicht ten opzichte van het heetste orgaan van deze tracer. */
  weight: number;
}

export type Kinetics = Record<OrganId, OrganKinetics>;

/**
 * Eén tracer, volledig beschreven.
 *
 * De kinetiek per tracer is een *profiel*, geen meting: het is de vorm die een
 * ervaren lezer verwacht, vertaald naar vier tijdconstanten. Wie een tracer wil
 * toevoegen hoeft alleen dit object te maken — de kaart, de grafiek en de
 * berekeningen lezen verder niets anders.
 */
export interface Tracer {
  id: string;
  /** Weergavenaam, met de nuclide in de notatie die in publicaties wordt gebruikt. */
  name: string;
  short: string;
  /** Radionuclide-id uit src/content/radionuclides.ts, voor het verval. */
  nuclide: string;
  modality: 'PET/CT' | 'SPECT/CT' | 'SPECT';
  /** Het onderzoek waar deze tracer bij hoort, als slug in procedures.ts. */
  procedure: string;
  /** Eén zin: wat bindt de tracer, en waarom is dat klinisch interessant? */
  mechanism: string;
  /** Het moment waarop deze tracer in de praktijk wordt gescand, in minuten. */
  acquisitionMinutes: number;
  /** Waarom daar. */
  acquisitionReason: string;
  /** Wat je op dat moment ziet als normaal. */
  normalPattern: string;
  /** Waar het vaak misgaat, en wat het dan lijkt. */
  pitfalls: string[];
  /** Fysiologische opname die géén afwijking is, in één regel. */
  physiologic: string;
  /** De kinetiek per orgaan. Organen die niet in dit object staan, doen niet mee. */
  kinetics: Kinetics;
  /**
   * Welk orgaan in dit model de rol van "doel" speelt bij het contrast. Standaard
   * de voorbeeldlaesie. Bij een perfusiescan (MAA) is er geen doel: de verdeling
   * ís het signaal, dus daar blijft dit leeg en is er geen contrastcijfer.
   */
  target?: OrganId;
  /**
   * De achtergronden waar een laesie tegen afsteekt. Leeg betekent: dit onderzoek
   * kent geen laesie/achtergrond-verhouding, en de kaart toont dan ook geen cijfer
   * in plaats van een getal dat niets betekent.
   */
  background?: OrganId[];
}

/**
 * Bouwt een kinetiekblok met verstandige standaardwaarden, zodat een tracer
 * alleen de organen hoeft te noemen waar hij echt van afwijkt.
 */
function kinetics(
  entries: Partial<Record<OrganId, Partial<OrganKinetics>>>,
  defaults: Omit<OrganKinetics, 'weight'> = {
    onsetMinutes: 12,
    fastMinutes: 25,
    slowMinutes: 240,
    fastShare: 0.6,
  }
): Kinetics {
  const out = {} as Kinetics;
  for (const organ of ORGANS) {
    const override = entries[organ.id];
    if (!override) continue;
    out[organ.id] = { ...defaults, weight: 0.2, ...override };
  }
  return out;
}

/**
 * De vijf tracers waarop de hele kaart rust.
 *
 * Gekozen omdat ze samen de vijf leesbare gedragingen van nucleaire geneeskunde
 * afdekken: glucose (FDG), receptor (PSMA, DOTATOC), botombouw (HDP) en
 * capillaire trapping (MAA). Elk profiel is met de hand opgebouwd uit wat de
 * literatuur over de biokinetiek zegt; de vorm is wat telt, niet de absolute
 * waarde.
 */
export const TRACERS: Tracer[] = [
  {
    id: 'fdg',
    name: '[18F]FDG',
    short: 'FDG',
    nuclide: 'f18',
    modality: 'PET/CT',
    procedure: 'fdg-pet-ct',
    mechanism:
      'Glucose-analoog. Cellen die veel glucose gebruiken nemen het op; na fosforylering blijft het in de cel steken. Tumorcellen en actieve ontsteking doen dat meer dan normaal weefsel.',
    acquisitionMinutes: 60,
    acquisitionReason:
      'Rond 60 minuten is de bloedpool gezakt en is de opname in tumor en hersenen op zijn plateau. Later scannen levert vooral meer ruis op door het verval van 18F.',
    normalPattern:
      'Hersenschors, tonsillen, speekselklieren, myocard (wisselend), lever en darmwand. Nieren en blaas door uitscheiding. Skelet vrijwel stil.',
    pitfalls: [
      'Bruin vet tussen de schouderbladen en rond de hals: symmetrisch en zeer intens, lijkt op lymfeklierpathologie.',
      'Spierspanning of praten vlak voor de scan: asymmetrische opname in de hals of het diafragma.',
      'Insuline of een recente maaltijd: de opname verschuift naar spier en vet, tumoren worden kouder.',
      'Urine in de ureter of blaas die als laesie wordt gelezen; altijd de CT erbij.',
    ],
    physiologic: 'Hersenschors en nieren zijn heter dan de lever — dat hoort zo.',
    kinetics: kinetics({
      cortex: { weight: 1.0, onsetMinutes: 8, fastMinutes: 40, slowMinutes: 900, fastShare: 0.25 },
      myocard: {
        weight: 0.55,
        onsetMinutes: 10,
        fastMinutes: 60,
        slowMinutes: 600,
        fastShare: 0.4,
      },
      lever: { weight: 0.42, onsetMinutes: 14, fastMinutes: 45, slowMinutes: 700, fastShare: 0.45 },
      milt: { weight: 0.35, onsetMinutes: 14, fastMinutes: 50, slowMinutes: 600, fastShare: 0.5 },
      nieren: { weight: 0.62, onsetMinutes: 5, fastMinutes: 18, slowMinutes: 120, fastShare: 0.5 },
      blaas: { weight: 0.9, onsetMinutes: 20, fastMinutes: 400, slowMinutes: 2000, fastShare: 0.9 },
      speeksel: { weight: 0.5, onsetMinutes: 8, fastMinutes: 40, slowMinutes: 400, fastShare: 0.4 },
      darmen: { weight: 0.4, onsetMinutes: 25, fastMinutes: 80, slowMinutes: 900, fastShare: 0.5 },
      skelet: { weight: 0.16, onsetMinutes: 12, fastMinutes: 60, slowMinutes: 900, fastShare: 0.6 },
      long: { weight: 0.14, onsetMinutes: 6, fastMinutes: 20, slowMinutes: 200, fastShare: 0.7 },
      hersenen: {
        weight: 0.5,
        onsetMinutes: 8,
        fastMinutes: 40,
        slowMinutes: 900,
        fastShare: 0.25,
      },
      tumor: {
        weight: 0.85,
        onsetMinutes: 20,
        fastMinutes: 120,
        slowMinutes: 1400,
        fastShare: 0.15,
      },
      bloed: { weight: 0.3, onsetMinutes: 2, fastMinutes: 12, slowMinutes: 90, fastShare: 0.85 },
    }),
  },
  {
    id: 'psma',
    name: '[18F]PSMA-1007',
    short: 'PSMA',
    nuclide: 'f18',
    modality: 'PET/CT',
    procedure: 'psma-pet-ct',
    mechanism:
      'Bindt aan PSMA, een eiwit op het celmembraan van prostaatkankercellen. Hoge affiniteit, snelle bloedklaring en — anders dan bij 68Ga-PSMA-11 — nauwelijks urine-uitscheiding, wat de blaas schoon houdt.',
    acquisitionMinutes: 90,
    acquisitionReason:
      'De achtergrond in bloed en lever zakt door tot ongeveer 90–120 minuten, terwijl de tumoropname blijft stijgen. Dat contrast is de winst van laat scannen.',
    normalPattern:
      'Speeksel- en traanklieren, lever, milt, nieren en darm. Blaas blijft bij 18F-PSMA-1007 opvallend stil; bij 68Ga-PSMA-11 juist heet.',
    pitfalls: [
      'Ganglia en zenuwweefsel kunnen licht aankleuren; niet elke vlek is een metastase.',
      'Lever- en miltopname zijn fysiologisch maar kunnen een levermetastase maskeren.',
      'Bij 68Ga-PSMA-11 zit de tracer in de urine: blaas- en ureteractiviteit kan lokale pathologie nabootsen.',
      'Een lage PSA met een negatieve scan sluit ziekte niet uit — kleine laesies vallen onder de resolutie.',
    ],
    physiologic: 'Speekselklieren en nieren zijn altijd zichtbaar; dat is geen ziekte.',
    kinetics: kinetics({
      cortex: { weight: 0.12, onsetMinutes: 10, fastMinutes: 40, slowMinutes: 500, fastShare: 0.5 },
      lever: { weight: 0.55, onsetMinutes: 12, fastMinutes: 40, slowMinutes: 500, fastShare: 0.4 },
      milt: { weight: 0.6, onsetMinutes: 12, fastMinutes: 40, slowMinutes: 500, fastShare: 0.4 },
      nieren: { weight: 0.7, onsetMinutes: 6, fastMinutes: 20, slowMinutes: 150, fastShare: 0.55 },
      blaas: {
        weight: 0.25,
        onsetMinutes: 25,
        fastMinutes: 300,
        slowMinutes: 1200,
        fastShare: 0.85,
      },
      speeksel: {
        weight: 0.95,
        onsetMinutes: 6,
        fastMinutes: 60,
        slowMinutes: 700,
        fastShare: 0.3,
      },
      darmen: { weight: 0.35, onsetMinutes: 30, fastMinutes: 90, slowMinutes: 900, fastShare: 0.6 },
      skelet: { weight: 0.12, onsetMinutes: 15, fastMinutes: 60, slowMinutes: 600, fastShare: 0.6 },
      tumor: { weight: 1.0, onsetMinutes: 25, fastMinutes: 90, slowMinutes: 1600, fastShare: 0.12 },
      bloed: { weight: 0.22, onsetMinutes: 2, fastMinutes: 10, slowMinutes: 60, fastShare: 0.9 },
    }),
  },
  {
    id: 'dotatoc',
    name: '[68Ga]Ga-DOTATOC',
    short: 'DOTATOC',
    nuclide: 'ga68',
    modality: 'PET/CT',
    procedure: 'tumor-onbekend',
    mechanism:
      'Bindt aan somatostatine-receptor 2, die op neuro-endocriene tumoren sterk tot expressie komt. Dezelfde receptor die de therapie met 177Lu-DOTATATE als doelwit gebruikt.',
    acquisitionMinutes: 60,
    acquisitionReason:
      'De opname in de tumor bereikt rond 60 minuten zijn plateau, terwijl 68Ga al bijna een halveringstijd onderweg is (67,7 min). Later scannen levert minder tellen voor dezelfde opname.',
    normalPattern:
      'Milt is het heetste orgaan — heter dan de lever, en dat is normaal. Verder lever, nieren, bijnieren, hypofyse en speekselklieren.',
    pitfalls: [
      'Een milt die heter is dan de lever is fysiologisch; pas bij een omgekeerd patroon of focale afwijkingen wordt het interessant.',
      'De fysiologische leveropname kan een levermetastase maskeren; de CT is dan beslissend.',
      'Bijnieropname is normaal maar kan lijken op een bijnier metastase.',
      'Andere tumoren met SSTR2-expressie (meningeoom, granuloom) kleuren ook aan.',
    ],
    physiologic: 'Milt > lever is het normale patroon bij DOTATOC, niet een afwijking.',
    kinetics: kinetics({
      lever: { weight: 1.0, onsetMinutes: 10, fastMinutes: 30, slowMinutes: 400, fastShare: 0.35 },
      milt: { weight: 1.0, onsetMinutes: 8, fastMinutes: 45, slowMinutes: 600, fastShare: 0.3 },
      nieren: { weight: 0.75, onsetMinutes: 5, fastMinutes: 18, slowMinutes: 120, fastShare: 0.6 },
      blaas: {
        weight: 0.6,
        onsetMinutes: 20,
        fastMinutes: 300,
        slowMinutes: 1200,
        fastShare: 0.85,
      },
      speeksel: { weight: 0.5, onsetMinutes: 6, fastMinutes: 50, slowMinutes: 400, fastShare: 0.4 },
      darmen: { weight: 0.3, onsetMinutes: 25, fastMinutes: 80, slowMinutes: 600, fastShare: 0.6 },
      tumor: {
        weight: 0.95,
        onsetMinutes: 18,
        fastMinutes: 80,
        slowMinutes: 1200,
        fastShare: 0.15,
      },
      bloed: { weight: 0.2, onsetMinutes: 2, fastMinutes: 9, slowMinutes: 50, fastShare: 0.9 },
    }),
  },
  {
    id: 'hdp',
    name: '[99mTc]Tc-HDP',
    short: 'HDP',
    nuclide: 'tc99m',
    modality: 'SPECT/CT',
    procedure: 'botscan',
    mechanism:
      'Bindt aan hydroxyapatiet in bot waar osteoblasten actief zijn. Geen receptor en geen metabolisme: de tracer gaat zitten waar bot wordt omgebouwd, of dat nu een metastase, een fractuur of een ontsteking is.',
    acquisitionMinutes: 180,
    acquisitionReason:
      'De weke delen achtergrond moet wegtrekken voordat het skelet leesbaar is. Op 2–3 uur zijn de renale klaring en de botopname ver genoeg gevorderd. Puur op beeldkwaliteit zou later nog iets beter zijn — de verhouding bot/weke delen blijft tot uren stijgen — maar die winst is klein en de doorloop van een afdeling bepaalt de praktijk: de meeste afdelingen scannen tussen 2 en 4 uur.',
    normalPattern:
      'Skelet, met name wervels, ribben, bekken en gewrichten. Nieren en blaas door uitscheiding. Weke delen zwak en gelijkmatig.',
    pitfalls: [
      'Urinecontaminatie op de huid of in kleding is de klassieke pseudo-laesie.',
      'Vroeg scannen (onder 2 uur) laat weke delen en bloedpool zien die op pathologie lijken.',
      'Degeneratieve gewrichtsveranderingen en postoperatieve botombouw zijn ook heet, zonder maligniteit.',
      'Een volledig koude prothese of een slecht functionerende nier zegt ook iets — maar niet over bot.',
    ],
    physiologic: 'Nieren en blaas zijn altijd heet; het skelet hoort symmetrisch te zijn.',
    kinetics: kinetics({
      skelet: {
        weight: 1.0,
        onsetMinutes: 35,
        fastMinutes: 200,
        slowMinutes: 3000,
        fastShare: 0.15,
      },
      nieren: { weight: 0.85, onsetMinutes: 6, fastMinutes: 40, slowMinutes: 200, fastShare: 0.7 },
      // The bladder fills as the kidneys excrete, so it lags the skeleton early and
      // is the only thing left late: fastShare low because what is in the bladder stays.
      blaas: {
        weight: 1.0,
        onsetMinutes: 45,
        fastMinutes: 900,
        slowMinutes: 20000,
        fastShare: 0.05,
      },
      lever: { weight: 0.22, onsetMinutes: 12, fastMinutes: 60, slowMinutes: 300, fastShare: 0.6 },
      milt: { weight: 0.18, onsetMinutes: 12, fastMinutes: 60, slowMinutes: 300, fastShare: 0.6 },
      bloed: { weight: 0.5, onsetMinutes: 2, fastMinutes: 15, slowMinutes: 80, fastShare: 0.85 },
      tumor: { weight: 0.8, onsetMinutes: 45, fastMinutes: 200, slowMinutes: 3000, fastShare: 0.1 },
    }),
  },
  {
    id: 'maa',
    name: '[99mTc]Tc-MAA',
    short: 'MAA',
    nuclide: 'tc99m',
    modality: 'SPECT/CT',
    procedure: 'longembolie-vq',
    mechanism:
      'Macroaggregaten van albumine, groot genoeg om in de longcapillairen te blijven steken. De verdeling over de longen is dus een kaart van de doorstroming — geen opname, maar een afdruk.',
    acquisitionMinutes: 10,
    acquisitionReason:
      'De aggregaten zitten binnen enkele ademhalingen vast. Er is geen opkomstfase en geen klaring: wat je na 5–10 minuten ziet, verandert daarna nauwelijks.',
    normalPattern:
      'Beide longen, gelijkmatig verdeeld, met een lichte zwaartekracht-gradient (onder meer dan boven in staande houding). Geen opname in andere organen behalve een beetje lever bij een rechts-links shunt.',
    pitfalls: [
      'Een asymmetrie kan ook door houding, COPD of een eerdere longoperatie komen — de V-scan en de CT geven het antwoord.',
      'Clots in de injectiespuit of te lang wachten na bereiding geeft vlekkerige verdeling zonder embolie.',
      'Een groot shunt (rechts-links) laat de aggregaten in hersenen en nieren belanden: dan is de longkaart onbetrouwbaar.',
      'Vergelijk altijd met ventilatie; perfusiedefecten zonder ventilatiedefect zijn wat een embolie kenmerkt.',
    ],
    physiologic: 'De verdeling is die van de doorstroming, niet van het weefsel.',
    kinetics: kinetics({
      long: {
        weight: 1.0,
        onsetMinutes: 0.5,
        fastMinutes: 900,
        slowMinutes: 9000,
        fastShare: 0.05,
      },
      lever: { weight: 0.12, onsetMinutes: 2, fastMinutes: 300, slowMinutes: 2000, fastShare: 0.4 },
      nieren: { weight: 0.08, onsetMinutes: 2, fastMinutes: 120, slowMinutes: 600, fastShare: 0.6 },
      bloed: { weight: 0.05, onsetMinutes: 1, fastMinutes: 20, slowMinutes: 100, fastShare: 0.9 },
    }),
    target: 'long',
    background: [],
  },
];

export const TRACER_BY_ID: Record<string, Tracer> = Object.fromEntries(
  TRACERS.map((tracer) => [tracer.id, tracer])
);

/**
 * De fractie van het maximum dat een orgaan op tijdstip t laat zien, vóór verval.
 *
 * `t` in minuten. Het resultaat is 0–1 en nooit negatief: de afname kan de opkomst
 * niet voorbijlopen, want dat zou een negatieve activiteit betekenen en dat bestaat
 * niet.
 */
export function organFraction(k: OrganKinetics, minutes: number): number {
  if (minutes <= 0) return 0;
  const ln2 = Math.LN2;
  const onset = 1 - Math.exp((-ln2 * minutes) / Math.max(0.001, k.onsetMinutes));
  const fast = Math.pow(2, -minutes / Math.max(0.001, k.fastMinutes));
  const slow = Math.pow(2, -minutes / Math.max(0.001, k.slowMinutes));
  const clearance = k.fastShare * fast + (1 - k.fastShare) * slow;
  return Math.max(0, onset * clearance);
}

/** Fysisch verval van de nuclide op tijdstip t (minuten). */
export function decayAt(nuclide: Pick<Radionuclide, 'halfLifeSeconds'>, minutes: number): number {
  const halfLifeMinutes = nuclide.halfLifeSeconds / 60;
  return Math.pow(2, -minutes / Math.max(0.001, halfLifeMinutes));
}

/**
 * Het volledige signaal per orgaan: biologie × verval × gewicht.
 *
 * Retourneert per orgaan een 0–1 waarde, genormaliseerd op het heetste orgaan op
 * *dit* tijdstip. Dat is wat een camera doet: de window wordt gezet op het signaal
 * dat er is, dus een beeld op 10 minuten is niet "donkerder" dan op 90 minuten —
 * het laat andere dingen zien.
 */
export function fieldAt(tracer: Tracer, nuclide: Radionuclide, minutes: number) {
  const decay = decayAt(nuclide, minutes);
  const raw = {} as Record<OrganId, number>;
  let peak = 0;
  for (const organ of ORGANS) {
    const k = tracer.kinetics[organ.id];
    if (!k) continue;
    const value = organFraction(k, minutes) * k.weight * decay;
    raw[organ.id] = value;
    peak = Math.max(peak, value);
  }
  const field = {} as Record<OrganId, number>;
  for (const [id, value] of Object.entries(raw)) {
    field[id as OrganId] = peak > 0 ? value / peak : 0;
  }
  return { field, raw, peak, decay };
}

/**
 * Het contrast tussen doel en achtergrond, als één getal.
 *
 * Dit is de vraag die een nucleair geneeskundige stelt voordat hij een tijdstip
 * kiest: is de laesie nu beter te zien dan het weefsel eromheen? Uitgedrukt als
 * verhouding tussen de tumor en het gemiddelde van lever en bloedpool — de twee
 * achtergronden die een laesie in de buik omringen.
 */
export function targetToBackground(tracer: Tracer, nuclide: Radionuclide, minutes: number) {
  const background = tracer.background ?? ['lever', 'bloed'];
  // A perfusion scan has no target to contrast against: the distribution of the
  // tracer *is* the signal. Returning a number there would invent a ratio.
  if (background.length === 0) return 0;
  const { raw } = fieldAt(tracer, nuclide, minutes);
  const target = raw[tracer.target ?? 'tumor'] ?? 0;
  const mean = background.reduce((sum, id) => sum + (raw[id] ?? 0), 0) / background.length;
  return mean > 0 ? target / mean : 0;
}

/**
 * Detecteerbaarheid: het contrast, gewogen naar hoeveel fotonen je nog hebt.
 *
 * Dit is het antwoord op de vraag die de kaart oproept. Bij FDG blijft de
 * tumor/achtergrond-verhouding tot uren na injectie stijgen, dus waarom scannen we
 * op 60 minuten? Omdat de activiteit in die uren ook verdwijnt: de ruis in een
 * PET-beeld schaalt met de wortel van het aantal gemeten counts (Poisson), en de
 * counts schalen met het verval. Contrast alleen is dus niet het criterium — een
 * beeld dat na vier uur prachtig contrast heeft, is een beeld zonder tellen.
 *
 *   detecteerbaarheid(t) = tumor/achtergrond(t) · √(verval(t) · scanduur)
 *
 * De scanduur telt mee omdat meer tijd op de tafel meer counts oplevert. Dat maakt
 * de uitkomst een optimum met twee kanten: eerder scannen geeft meer fotonen maar
 * minder contrast, later scannen het omgekeerde. Het tijdstip in het protocol hoort
 * daar in de buurt te liggen, en dat is wat de test controleert.
 */
export function detectability(
  tracer: Tracer,
  nuclide: Radionuclide,
  minutes: number,
  scanMinutes = 15
): number {
  const contrast = targetToBackground(tracer, nuclide, minutes);
  const counts = Math.pow(2, -minutes / Math.max(0.001, nuclide.halfLifeSeconds / 60));
  return contrast * Math.sqrt(counts * scanMinutes);
}

/**
 * Het tijdstip met de beste detecteerbaarheid binnen een bereik, in stappen van
 * `step` minuten. Wordt gebruikt om te laten zien dat het protocoltijdstip geen
 * willekeur is.
 */
export function bestAcquisition(
  tracer: Tracer,
  nuclide: Radionuclide,
  from = 5,
  to = 360,
  step = 5
): { minutes: number; value: number } {
  let best = { minutes: from, value: -Infinity };
  for (let t = from; t <= to; t += step) {
    const value = detectability(tracer, nuclide, t);
    if (value > best.value) best = { minutes: t, value };
  }
  return best;
}

/**
 * De curve voor de grafiek: voor elk orgaan een reeks punten over het tijdvenster.
 *
 * `steps` bepaalt de resolutie. 96 punten over 24 uur is een punt per kwartier —
 * genoeg voor een vloeiende lijn, weinig genoeg om honderden keren per seconde te
 * herberekenen als de tijdas verschuift.
 */
export function curves(tracer: Tracer, nuclide: Radionuclide, windowMinutes: number, steps = 96) {
  const series: { id: OrganId; points: { t: number; v: number }[] }[] = [];
  for (const organ of ORGANS) {
    if (!tracer.kinetics[organ.id]) continue;
    const points: { t: number; v: number }[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = (i / steps) * windowMinutes;
      const k = tracer.kinetics[organ.id]!;
      points.push({ t, v: organFraction(k, t) * k.weight * decayAt(nuclide, t) });
    }
    series.push({ id: organ.id, points });
  }
  const peak = Math.max(...series.flatMap((s) => s.points.map((p) => p.v)), 1e-9);
  // Normalised on the global peak of the window, so curves keep their relative
  // height when the time axis changes; only the *visible* range moves.
  return series.map((s) => ({ ...s, points: s.points.map((p) => ({ t: p.t, v: p.v / peak })) }));
}

/** De tijdassen waarop de kaart werkt. */
export const TIME_WINDOWS = [
  { id: 'acute', label: '0 – 3 uur', minutes: 180 },
  { id: 'day', label: '0 – 24 uur', minutes: 1440 },
  { id: 'uptake', label: '0 – 90 min', minutes: 90 },
] as const;

export type TimeWindowId = (typeof TIME_WINDOWS)[number]['id'];

/** Een logaritmische tijdas is de enige die van 0 tot 24 uur leesbaar blijft. */
export function minutesFromProgress(progress: number, windowMinutes: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return p * windowMinutes;
}

/** "op 1 u 20 min" — de tijd zoals een afdeling hem noemt. */
export function formatMinutes(minutes: number): string {
  if (minutes < 1) return 'net na injectie';
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (rest === 0) return `${hours} uur`;
  return `${hours} u ${rest} min`;
}

/** Eén cijfer achter de komma, met een Nederlandse komma. */
export function ratio(value: number): string {
  return value.toFixed(1).replace('.', ',');
}
