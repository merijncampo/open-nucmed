/**
 * Shared domain types for this site.
 * Content lives in `src/content/*` and is fully typed so clinical editors can
 * extend the platform without touching UI code.
 */

type Modality = 'SPECT' | 'SPECT/CT' | 'PET/CT' | 'Planair' | 'Therapie';

/**
 * The organ system a study belongs to — the design's first axis.
 *
 * `ProcedureCategory` is the finer, older axis (nine groups, used by the filter
 * bar and the URLs). This second one exists because a referrer thinks in systems,
 * not in scans: "is this a heart study or an oncology study?". Both are on every
 * procedure; neither replaces the other.
 */
export type BodySystem =
  | 'hart-vaten'
  | 'oncologie'
  | 'zenuwstelsel'
  | 'longen'
  | 'nieren'
  | 'maag-darm-lever'
  | 'endocrien'
  | 'skelet'
  | 'infectie'
  | 'overig';

export type ProcedureCategory =
  | 'bot'
  | 'cardio'
  | 'neuro'
  | 'oncologie'
  | 'nier'
  | 'long'
  | 'schildklier'
  | 'maag-darm'
  | 'overig';

interface DoseNote {
  /** Indicative effective dose in mSv, educational estimate. */
  mSv: number;
  /** Optional nuance, e.g. "exclusief CT". */
  note?: string;
}

export interface ProcedureVisit {
  /** Earliest and latest minutes at the department, summed over all visits. */
  min: number;
  max: number;
  /** One sentence a patient can plan around, e.g. "twee bezoeken van een kwartier". */
  note: string;
}

/** Recorded evidence only; absence means not documented, not that no review occurred. */
export interface ProcedureEditorial {
  sources?: Array<{ title: string; version: string; url: string }>;
  review?: { name: string; role: string; date: string };
}

export interface Procedure {
  editorial?: ProcedureEditorial;
  slug: string;
  title: string;
  subtitle: string;
  category: ProcedureCategory;
  /** The design's coarser axis: which organ system this study belongs to. */
  system: BodySystem;
  modality: Modality;
  /** Radionuclide + tracer, e.g. "99mTc-HDP". */
  tracer: string;
  radionuclide: string;
  /** Typical administered activity, e.g. "500–700 MBq". */
  activity: string;
  /** Waiting time between injection and scan. */
  uptake: string;
  /** Camera time. */
  duration: string;
  /**
   * How long the patient is at the department, for protocols that uptake plus
   * camera time cannot describe: two visits, two days, or a pause at home in
   * between. Stated by the author, never computed from a formula that would be
   * wrong by hours.
   */
  visit?: ProcedureVisit;
  dose: DoseNote;
  /** One-line clinical purpose. */
  purpose: string;
  indications: string[];
  preparation: string[];
  during: string[];
  after: string[];
  /** Practical patient questions that frequently come up. */
  patientNotes?: string[];
  /** Where the protocol can deviate — delegates to local protocol. */
  caveat?: string;
}

export interface Therapy {
  slug: string;
  title: string;
  subtitle: string;
  /** "curatief" | "palliatief" | "beide" */
  intent: 'Curatief' | 'Palliatief' | 'Beide';
  radionuclide: string;
  product: string;
  route: string;
  admission: string;
  mechanism: string;
  indications: string[];
  /** Concrete safety instructions for the first days. */
  safetyRules: string[];
  sideEffects: string[];
  followUp: string[];
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  topic:
    'algemeen' | 'voorbereiding' | 'veiligheid' | 'na-het-onderzoek' | 'kinderen' | 'zwangerschap';
}

export interface Radionuclide {
  id: string;
  name: string;
  symbol: string;
  halfLifeSeconds: number;
  halfLifeLabel: string;
  emission: 'γ' | 'β⁻' | 'β⁺' | 'α' | 'γ/β⁻';
  energy: string;
  production: 'Generator' | 'Cyclotron' | 'Reactor';
  clinicalUse: string;
  category: 'diagnostisch' | 'therapeutisch' | 'beide';
}

export interface Hospital {
  id: string;
  name: string;
  city: string;
  province: string;
  lat: number;
  lng: number;
  type: 'Academisch' | 'Perifeer' | 'Gespecialiseerd';
  /** Short profile line. */
  profile: string;
}

export interface CaseImage {
  /** Procedural render key for the synthetic scintigram. */
  pattern:
    | 'skeleton'
    | 'brain'
    | 'thorax'
    | 'abdomen'
    | 'wholebody'
    | 'cardiac'
    // Added with the second batch of cases: a renal study table, lungs (V/Q)
    // and a thyroid/neck view need their own silhouette, not a reused abdomen.
    | 'kidney'
    | 'lungs'
    | 'thyroid';
  /** Relative hot spots in normalised 0–1 viewport coordinates. */
  hotspots: { x: number; y: number; r: number; intensity: number; label?: string }[];
  /** Cooling areas (photopenic defects). */
  defects?: { x: number; y: number; r: number; label?: string }[];
  /**
   * Grey-window the reader starts at, as a pair of 0–1 fractions of the intensity
   * range (window level = midpoint, window width = span). A bone scan wants a wide
   * window; a PSMA scan is read with a narrow one so the marrow background drops
   * out. Optional: without it the viewer opens at the full range.
   */
  window?: { level: number; width: number };
  /** How many grey levels per histogram bar 1 is worth in the corner inset. */
  histogram?: true;
}

export interface TeachingCase {
  id: string;
  title: string;
  patientAge: number;
  sex: 'M' | 'V';
  modality: 'PET/CT' | 'SPECT/CT' | 'Planair';
  tracer: string;
  indication: string;
  findings: string;
  impression: string;
  diagnosis: string;
  difficulty: 'Basis' | 'Gevorderd' | 'Expert';
  images: CaseImage[];
  teachingPoints: string[];
  /**
   * The differential the reader should consider before the answer is revealed.
   *
   * Optional, because the first three cases predate it and were written as
   * "describe what you see". A case with `options` turns the reveal into a
   * decision: the reader commits before seeing the diagnosis, which is the
   * difference between reading a case and learning from one.
   */
  differential?: { options: string[]; answer: number };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  topic: string;
}

export interface Lesson {
  /** Stable within its module; the URL is `/academie/<module>/<slug>`. */
  slug: string;
  title: string;
  /** What the reader can do after this lesson, in one sentence. */
  goal: string;
  /** Reading time for the text; the exercises add a little. */
  minutes: number;
  /** The teaching text: short paragraphs, Dutch, no jargon without a gloss. */
  paragraphs: string[];
  /** A box with the number or rule a reader should remember. */
  keyPoint?: string;
  /** Exercise with immediate feedback, checked against `explanation`. */
  check?: { question: string; options: string[]; answer: number; explanation: string };
  /** Glossary terms this lesson leans on. Rendered as links with their meaning. */
  terms?: string[];
}

export interface AcademyModule {
  id: string;
  /** URL segment under `/academie`: `/academie/<module-slug>/<lesson-slug>`. */
  slug: string;
  title: string;
  description: string;
  level: 'Basis' | 'Gevorderd' | 'Expert';
  minutes: number;
  tag: string;
  /** The lessons of this module, in reading order. `minutes` above is their sum. */
  lessons: Lesson[];
}

export interface UpdateItem {
  id: string;
  title: string;
  date: string;
  category: 'Platform' | 'Klinisch' | 'Veiligheid' | 'Onderwijs';
  summary: string;
  body: string;
  author: string;
}

export interface Vacancy {
  id: string;
  title: string;
  hospital: string;
  city: string;
  hours: string;
  contract: string;
  posted: string;
  summary: string;
  requirements: string[];
}

export interface GlossaryTerm {
  term: string;
  unit: string;
  definition: string;
}

export interface SearchEntry {
  id: string;
  title: string;
  section: string;
  description: string;
  href: string;
  keywords: string;
  kind: 'onderzoek' | 'therapie' | 'faq' | 'locatie' | 'academie' | 'begrip' | 'pagina';
}
