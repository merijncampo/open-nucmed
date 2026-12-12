/**
 * Procedurele scintigrafie-renderer.
 *
 * Wat hier stond was een silhouet op een kleurverloop met een paar wazige bollen
 * erop. Dat leest als een illustratie, niet als een scan, en de opmerking "alle
 * afbeeldingen van lichamen lijken nep" was terecht. Een echte nucleaire opname
 * heeft vijf eigenschappen die dat verschil maken, en alle vijf zijn hier
 * procedureel te maken zonder één patiëntbeeld:
 *
 *  1. De opname is ruis. Een gammacamera telt fotonen; de korrel is de informatie,
 *     en de korrelgrootte hangt aan de wortel van het aantal counts.
 *  2. De achtergrond is niet zwart maar heeft een zachte, structuurloze vloer:
 *     verstrooiing binnen het lichaam, plus een klein aandeel camera-ruis.
 *  3. Intensiteit is een veld, geen verzameling cirkels. Bloedpoelen, lever,
 *     nieren en blaas hebben een vorm; een laesie is een ophoping in dat veld.
 *  4. Het beeld is discreet: 128 × 128 of 256 × 256 counts, geen vloeiend
 *     kleurverloop. Dat is de reden dat een echte scan "korrelig" oogt.
 *  5. Er is een window: het grijsbereik waarin je kijkt is een keuze, en dezelfde
 *     data ziet er totaal anders uit bij een andere level/width.
 *
 * De implementatie is bewust zonder dependency en zonder toeval dat per render
 * verschilt: ruis komt uit een deterministische hash, zodat hetzelfde beeld bij
 * elke build byte-identiek is (de screenshot- en assettests leunen daarop).
 *
 * Medisch-honest: dit is een *model*, geen simulatie van een specifieke camera.
 * De verhoudingen (nier vs. lever vs. blaas) zijn realistisch genoeg om te leren
 * kijken, niet om een dosis of een SUV aan af te lezen. Dat staat ook op de kaart
 * zelf: "synthetisch · model".
 */
import { useId, useMemo } from 'react';
import type { CaseImage } from '../../lib/types';
import { SCINTIGRAM_RAMPS, type ScintigramRamp } from '../../lib/palette';

/** A soft body region: an ellipse with a falloff, in the 0–100 × 0–116 viewbox. */
interface Region {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Relative uptake before the tracer's own weighting. */
  weight: number;
  /** How soft the edge is: high = diffuse organ, low = sharply outlined. */
  soft?: number;
}

/**
 * Uptake in relative units, per anatomical site.
 *
 * Weights are relative to each other, not absolute: the renderer normalises, so
 * what matters is that a kidney reads hotter than liver and that bladder is the
 * hottest thing in a bone scan.
 *
 * `spine` is a list of vertebral foci rather than one line, because that is what
 * a real bone scan shows: individual vertebrae, not a stroke.
 */
interface BodyModel {
  /** Outline of the patient, drawn as the detector's field. */
  body: string;
  /** Kidneys, liver, bladder, brain: soft-tissue uptake with the organ's shape. */
  organs: Region[];
  /** Bony structures as stroked paths (spine, ribs, pelvis, long bones). */
  bones?: { d: string; weight: number; width?: number; dash?: string }[];
  /** Discreet foci: individual vertebrae, ribs, joints. Drawn small and sharp. */
  spots?: { x: number; y: number; r: number; weight: number }[];
  /** Which edges of the image the body touches. */
  bleed?: 'vertical' | 'none';
}

/**
 * A whole-body acquisition.
 *
 * The silhouette is only a *mask*: what you see is uptake, never the outline.
 * That single fact is what separates a nuclear medicine image from a drawing —
 * there is no visible body edge, only counts against black.
 */
const wholeBodyPath =
  'M50 2 C56 2 60 6 60 12 C60 16 58 19 55 21 L61 25 C66 28 68 34 68 41 L67 62 C66 66 62 67 61 63 L60 54 L61 74 C61 78 57 79 56 75 L55 84 L56 100 C56 104 52 104 51 100 L50 88 L49 100 C48 104 44 104 44 100 L45 84 L44 75 C43 79 39 78 39 74 L40 54 L39 63 C38 67 34 66 33 62 L32 41 C32 34 34 28 39 25 L45 21 C42 19 40 16 40 12 C40 6 44 2 50 2 Z';

/**
 * Vertebral foci, from C7 down to the sacrum, following the normal curvature:
 * slightly lordotic in the neck, kyphotic in the thorax, lordotic in the lumbar
 * spine. Generated rather than typed, so the chain stays even.
 */
const spine = (from: number, to: number, step: number, weight: number) => {
  const spots: { x: number; y: number; r: number; weight: number }[] = [];
  const n = Math.round((to - from) / step);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = from + i * step;
    // A gentle S-curve: the spine is not a straight line on an AP view.
    const x = 50 + Math.sin(t * Math.PI * 1.7) * 1.15;
    spots.push({ x, y, r: 0.9, weight: weight * (0.85 + 0.15 * Math.cos(t * Math.PI * 3)) });
  }
  return spots;
};

const BODY_MODELS: Record<CaseImage['pattern'], BodyModel> = {
  wholebody: {
    body: wholeBodyPath,
    bleed: 'vertical',
    // On PSMA/FDG the skeleton is background, not signal.
    bones: [
      { d: 'M50 22 L50 74', weight: 0.42, width: 2.6, dash: '1.3 2.1' },
      { d: 'M50 26 C45 28 41 32 39 38', weight: 0.22, width: 0.55 },
      { d: 'M50 26 C55 28 59 32 61 38', weight: 0.22, width: 0.55 },
      { d: 'M50 31 C45 33 41 37 39 43', weight: 0.2, width: 0.5 },
      { d: 'M50 31 C55 33 59 37 61 43', weight: 0.2, width: 0.5 },
      { d: 'M39 50 C43 55 50 57 57 55', weight: 0.26, width: 1.0 },
      { d: 'M44 74 L43.5 94', weight: 0.26, width: 2.6, dash: '5 2' },
      { d: 'M56 74 L56.5 94', weight: 0.26, width: 2.6, dash: '5 2' },
    ],
    organs: [
      { x: 46, y: 45, rx: 12, ry: 6.5, weight: 0.38, soft: 0.9 }, // liver/spleen pool
      { x: 42, y: 48, rx: 4.4, ry: 3.8, weight: 0.62, soft: 0.5 }, // right kidney
      { x: 58, y: 48, rx: 4.4, ry: 3.8, weight: 0.58, soft: 0.5 }, // left kidney
      { x: 50, y: 61, rx: 3.8, ry: 4.2, weight: 0.85, soft: 0.6 }, // bladder
      { x: 50, y: 11, rx: 6.5, ry: 7, weight: 0.16, soft: 1 }, // cerebrum, faint
    ],
  },
  skeleton: {
    body: wholeBodyPath,
    bleed: 'vertical',
    bones: [
      { d: 'M50 22 L50 76', weight: 0.95, width: 3.1, dash: '1.5 1.7' },
      { d: 'M50 25 L42 26', weight: 0.6, width: 1.6 }, // clavicles
      { d: 'M50 25 L58 26', weight: 0.6, width: 1.6 },
      { d: 'M49 27 C45 29 41 33 39 38', weight: 0.6, width: 0.7 },
      { d: 'M51 27 C55 29 59 33 61 38', weight: 0.6, width: 0.7 },
      { d: 'M49 32 C45 34 42 38 40 43', weight: 0.65, width: 0.68 },
      { d: 'M51 32 C55 34 58 38 60 43', weight: 0.65, width: 0.68 },
      { d: 'M49 37 C46 39 43 42 41 47', weight: 0.6, width: 0.64 },
      { d: 'M51 37 C54 39 57 42 59 47', weight: 0.6, width: 0.64 },
      { d: 'M49 42 C46 44 44 47 42 51', weight: 0.5, width: 0.6 },
      { d: 'M51 42 C54 44 56 47 58 51', weight: 0.5, width: 0.6 },
      // Pelvic brim: the butterfly of a bone scan, drawn as two wings.
      { d: 'M39 55 C37 60 39 65 45 65 C49 65 50 61 50 58', weight: 0.8, width: 1.6 },
      { d: 'M61 55 C63 60 61 65 55 65 C51 65 50 61 50 58', weight: 0.8, width: 1.6 },
      { d: 'M44 74 C43 82 43 90 43.5 97', weight: 0.75, width: 2.5, dash: '4 2.4' },
      { d: 'M56 74 C57 82 57 90 56.5 97', weight: 0.75, width: 2.5, dash: '4 2.4' },
    ],
    spots: [
      ...spine(22, 72, 2.7, 0.95),
      // Ribs as discreet periosteal foci would be noise; the arcs above carry them.
      { x: 43, y: 76, r: 1.1, weight: 0.7 }, // trochanter
      { x: 57, y: 76, r: 1.1, weight: 0.7 },
      { x: 50, y: 60, r: 2.2, weight: 0.85 }, // sacrum
    ],
    organs: [{ x: 50, y: 62, rx: 3.2, ry: 3.4, weight: 0.8, soft: 0.5 }], // bladder
  },
  brain: {
    body: 'M50 8 C67 8 79 19 79 34 C79 45 72 52 70 59 C68 65 64 69 60 71 L60 79 C60 84 55 86 52 84 L48 85 C44 87 40 83 40 78 L40 71 C36 69 32 65 30 59 C28 52 21 45 21 34 C21 19 33 8 50 8 Z',
    organs: [
      // Cortical ribbon, not a filled disc: white matter is cold on FDG.
      { x: 50, y: 30, rx: 25, ry: 18, weight: 0.95, soft: 0.9 },
      { x: 30, y: 32, rx: 8, ry: 10, weight: 1.0, soft: 0.8 },
      { x: 70, y: 32, rx: 8, ry: 10, weight: 1.0, soft: 0.8 },
      { x: 50, y: 52, rx: 12, ry: 6, weight: 0.55, soft: 0.7 }, // basal ganglia
      { x: 50, y: 68, rx: 9, ry: 4.5, weight: 0.5, soft: 0.8 }, // cerebellum
      // The cold centre: white matter and ventricles.
      { x: 50, y: 40, rx: 13, ry: 9, weight: 0.12, soft: 1 },
    ],
  },
  thorax: {
    body: 'M50 6 C58 6 64 10 64 16 L71 19 C79 22 85 30 85 41 L85 62 C85 70 80 74 76 72 L74 57 L72 88 C71 94 66 96 63 92 L61 70 L61 92 C60 96 56 97 54 93 L52 74 L48 74 L46 93 C44 97 40 96 39 92 L39 70 L37 92 C34 96 29 94 28 88 L26 57 L24 72 C20 74 15 70 15 62 L15 41 C15 30 21 22 29 19 L36 16 C36 10 42 6 50 6 Z',
    organs: [
      { x: 33, y: 40, rx: 14, ry: 20, weight: 0.75, soft: 0.9 }, // right lung
      { x: 67, y: 40, rx: 14, ry: 20, weight: 0.75, soft: 0.9 },
      { x: 50, y: 42, rx: 4, ry: 12, weight: 0.35, soft: 0.6 }, // mediastinum
      { x: 42, y: 30, rx: 6, ry: 7, weight: 0.5, soft: 0.7 }, // hila
      { x: 58, y: 30, rx: 6, ry: 7, weight: 0.5, soft: 0.7 },
      { x: 50, y: 62, rx: 13, ry: 5, weight: 0.45, soft: 0.8 }, // diaphragm/liver dome
    ],
  },
  abdomen: {
    body: 'M50 4 C58 4 64 8 64 14 L72 20 C78 26 80 38 79 52 C78 68 74 82 70 94 C66 104 60 108 50 108 C40 108 34 104 30 94 C26 82 22 68 21 52 C20 38 22 26 28 20 L36 14 C36 8 42 4 50 4 Z',
    organs: [
      { x: 38, y: 34, rx: 16, ry: 11, weight: 0.8, soft: 0.75 }, // liver
      { x: 66, y: 34, rx: 8, ry: 7, weight: 0.5, soft: 0.8 }, // spleen/stomach
      { x: 32, y: 48, rx: 5, ry: 4.2, weight: 0.7, soft: 0.45 }, // right kidney
      { x: 68, y: 48, rx: 5, ry: 4.2, weight: 0.7, soft: 0.45 },
      { x: 50, y: 52, rx: 7, ry: 9, weight: 0.25, soft: 1 }, // bowel
      { x: 50, y: 80, rx: 8, ry: 7, weight: 0.95, soft: 0.5 }, // bladder
    ],
  },
  cardiac: {
    body: 'M50 10 C64 10 76 20 78 34 C80 48 74 62 64 72 C56 80 52 86 50 90 C48 86 44 80 36 72 C26 62 20 48 22 34 C24 20 36 10 50 10 Z',
    organs: [
      { x: 50, y: 44, rx: 20, ry: 19, weight: 0.35, soft: 1.1 }, // blood pool
      // Left ventricular myocardium: a thick ring, hot; the cavity is cold.
      { x: 54, y: 52, rx: 13, ry: 10, weight: 1.0, soft: 0.55 },
      { x: 54, y: 52, rx: 7, ry: 5, weight: 0.15, soft: 0.9 }, // cavity
      { x: 62, y: 42, rx: 7, ry: 8, weight: 0.7, soft: 0.7 }, // right ventricle
      { x: 50, y: 26, rx: 14, ry: 6, weight: 0.25, soft: 0.9 }, // mediastinum
      { x: 50, y: 76, rx: 9, ry: 5, weight: 0.35, soft: 0.9 }, // liver dome
    ],
  },
  kidney: {
    body: 'M50 6 C58 6 64 10 64 16 L72 22 C78 28 80 40 79 54 C78 70 74 84 70 96 C66 106 60 110 50 110 C40 110 34 106 30 96 C26 84 22 70 21 54 C20 40 22 28 28 22 L36 16 C36 10 42 6 50 6 Z',
    organs: [
      // Renogram: kidneys first, then the bladder fills. Both hot, both bean-shaped.
      { x: 36, y: 42, rx: 8, ry: 10, weight: 1.0, soft: 0.45 },
      { x: 64, y: 42, rx: 8, ry: 10, weight: 0.95, soft: 0.45 },
      { x: 36, y: 42, rx: 3.4, ry: 4, weight: 0.25, soft: 0.8 }, // pelvis (cold centre)
      { x: 64, y: 42, rx: 3.4, ry: 4, weight: 0.25, soft: 0.8 },
      { x: 50, y: 46, rx: 8, ry: 5, weight: 0.2, soft: 1 }, // aorta/IVC pool
      { x: 50, y: 86, rx: 10, ry: 8, weight: 1.1, soft: 0.55 }, // bladder
    ],
  },
  lungs: {
    body: 'M50 6 C58 8 64 14 66 22 L78 30 C86 38 88 52 86 66 C84 80 78 92 70 96 C62 100 56 96 55 88 L54 70 L46 70 L45 88 C44 96 38 100 30 96 C22 92 16 80 14 66 C12 52 14 38 22 30 L34 22 C36 14 42 8 50 6 Z',
    organs: [
      { x: 30, y: 44, rx: 14, ry: 22, weight: 0.7, soft: 0.85 },
      { x: 70, y: 44, rx: 14, ry: 22, weight: 0.7, soft: 0.85 },
      { x: 50, y: 30, rx: 3.5, ry: 16, weight: 0.2, soft: 0.8 }, // mediastinum
      { x: 22, y: 66, rx: 9, ry: 11, weight: 0.55, soft: 0.8 }, // bases
      { x: 78, y: 66, rx: 9, ry: 11, weight: 0.55, soft: 0.8 },
    ],
  },
  thyroid: {
    body: 'M50 4 C60 4 66 10 66 18 L66 34 C74 36 80 42 80 52 C80 64 74 72 66 74 L62 92 C60 102 54 108 50 108 C46 108 40 102 38 92 L34 74 C26 72 20 64 20 52 C20 42 26 36 34 34 L34 18 C34 10 40 4 50 4 Z',
    organs: [
      // Two lobes with a cold trachea between them; the isthmus is faint.
      { x: 33, y: 52, rx: 9, ry: 12, weight: 1.1, soft: 0.35 },
      { x: 67, y: 52, rx: 9, ry: 12, weight: 0.85, soft: 0.35 },
      { x: 50, y: 64, rx: 6, ry: 3.5, weight: 0.35, soft: 0.8 },
      { x: 50, y: 30, rx: 8, ry: 13, weight: 0.35, soft: 0.9 }, // salivary glands
      { x: 50, y: 20, rx: 3.5, ry: 18, weight: 0.08, soft: 0.9 }, // trachea
    ],
  },
};

/**
 * Sample points along an SVG path (`M`, `L`, `C` only — that is all the models
 * use) so bone can be drawn as *counts along a line* instead of an inked stroke.
 *
 * This is the difference between a diagram and a scan. A cortical surface on a
 * bone scan is a chain of small accumulations of varying intensity, broken by
 * photopenic gaps; a stroke is a pencil line. Drawing dots also lets the grain of
 * the image show through the anatomy, which is what the eye reads as "measured".
 */
interface Pt {
  x: number;
  y: number;
}

function samplePath(d: string, spacing = 0.55): Pt[] {
  const tokens = d.match(/[MLC]|-?\d*\.?\d+/g) ?? [];
  const pts: Pt[] = [];
  let i = 0;
  let cur: Pt = { x: 0, y: 0 };
  const push = (a: Pt, b: Pt) => {
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.round(dist / spacing));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    cur = b;
  };
  while (i < tokens.length) {
    const t = tokens[i++];
    if (t === 'M') {
      cur = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      pts.push(cur);
    } else if (t === 'L') {
      push(cur, { x: Number(tokens[i++]), y: Number(tokens[i++]) });
    } else if (t === 'C') {
      const p0 = cur;
      const p1 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      const p2 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      const p3 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
      const steps = Math.max(2, Math.round(Math.hypot(p3.x - p0.x, p3.y - p0.y) / spacing));
      for (let k = 1; k <= steps; k++) {
        const u = k / steps;
        const v = 1 - u;
        pts.push({
          x: v * v * v * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u * u * u * p3.x,
          y: v * v * v * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u * u * u * p3.y,
        });
      }
      cur = p3;
    }
  }
  return pts;
}

/**
 * Deterministic pseudo-random in [0, 1) for a given index.
 *
 * Integer-only, for the same reason the icon renderer is: a float hash differs in
 * the last bits between architectures, and the prerender has to produce
 * byte-identical HTML on every machine and in every test run.
 */
const jitter = (n: number) => {
  let h = (n * 2654435761) | 0;
  h = (h ^ (h >>> 15)) * 2246822519;
  h = h ^ (h >>> 13);
  return (h >>> 0) / 4294967296;
};

interface ScintigramProps {
  image: CaseImage;
  colormap?: ScintigramRamp;
  className?: string;
  /** Show the anatomical hint lines. Off for thumbnails. */
  anatomy?: boolean;
  noise?: boolean;
  label?: string;
  /** Tracer string used to pick a sensible colour ramp when none is given. */
  tracer?: string;
  /**
   * Where the reader is looking: level 0–1 and width 0–1 over the intensity range.
   * Omitted means the full range, which is what a viewer opens with.
   */
  window?: { level: number; width: number };
  /**
   * Maximum-intensity projection: the same counts seen front-to-back instead of
   * slice by slice, as a strip beside the slice. A teaching aid, not a rotation.
   */
  mip?: boolean;
  /**
   * CT anatomy under the tracer, for the postsynaptic lesson: what does anatomy
   * add? The underlay is a schematic, and the caller says so on screen.
   */
  fuse?: boolean;
}

/**
 * Tracer → display ramp.
 *
 * The previous rule matched `99mTc` and sent every technetium study to the bone
 * ramp, so a lung perfusion scan came out beige and a renal scan looked like a
 * skeleton. A workstation does not choose by isotope; it chooses by *study*,
 * because that is what radiographers and clinicians expect to see.
 *
 *  - PET tracers: the hot-iron map, universally.
 *  - Bone, thyroid, parathyroid, sentinel node: printed inverted (white
 *    background), because that is how the films reach the referring clinician.
 *  - Renal, hepatobiliary, lung, cardiac, blood pool: warm grey on black.
 */
function rampForTracer(tracer: string): ScintigramRamp {
  const t = tracer.toUpperCase();
  if (/(FDG|PSMA|DOTATATE|NOC|DOTATOC|FET|DOPA|NAF)/.test(t)) return 'hotmetal';
  if (/(MDP|HDP|PERFECT|PERTECHNETAAT|PERTECH|SESTAMIBI|MIBI|TETROFOSMIN)/.test(t))
    return 'inverse';
  return 'grey';
}

export function Scintigram({
  image,
  colormap,
  className,
  anatomy = true,
  noise = true,
  label,
  tracer,
  window: windowProp,
  mip = false,
  fuse = false,
}: ScintigramProps) {
  const uid = useId().replace(/[:]/g, '');
  const ramp = colormap ?? (tracer ? rampForTracer(tracer) : 'hotmetal');
  const colors = SCINTIGRAM_RAMPS[ramp];
  const model = BODY_MODELS[image.pattern];
  // A bone scan is *about* the skeleton; on a PSMA or FDG whole-body the skeleton
  // is background. Same paths, different gain — that is how the same tracer series
  // looks on two studies.
  const boneGain = image.pattern === 'skeleton' ? 1 : 0.55;

  // The window is the reader's choice, not the data's: a narrow window on a bone
  // scan makes the marrow visible and hides the bladder. Default: full range.
  const level = windowProp?.level ?? 0.42;
  const width = windowProp?.width ?? 1;

  /**
   * The colour map, as three transfer curves rather than a gradient rectangle.
   *
   * This distinction is the whole point: a gradient laid over the image colours by
   * *position*, so the same uptake on the left and on the right would get two
   * different colours. A reporting workstation maps intensity to colour, which is
   * a per-channel transfer function — and that is also how window/level works, so
   * both operations compose into one filter.
   */
  const transfer = useMemo(() => {
    const channels = colors.map((c) => [
      parseInt(c.slice(1, 3), 16) / 255,
      parseInt(c.slice(3, 5), 16) / 255,
      parseInt(c.slice(5, 7), 16) / 255,
    ]);
    const table = (index: number) => channels.map((c) => c[index].toFixed(4)).join(' ');
    return { r: table(0), g: table(1), b: table(2) };
  }, [colors]);

  const slope = 1 / Math.max(0.08, width);
  const intercept = -(level - width / 2) * slope;

  const decorative = label === '';
  const accessibleName = label || 'Synthetisch scintigram voor onderwijsdoeleinden';

  // Hotspots from the content layer are the pathology. They are rendered as a
  // *cell cluster* with the same grain as the background, not as a blurred circle
  // with a bright core: the blur-and-glare look was the single most artificial
  // thing about the old renderer.
  const hotspots = image.hotspots;

  return (
    <svg
      viewBox="0 0 100 116"
      className={['h-full w-full', className].filter(Boolean).join(' ')}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      focusable={decorative ? 'false' : undefined}
      aria-label={decorative ? undefined : accessibleName}
    >
      <defs>
        {/* Counts noise: the grain of the detector. Turbulence at high frequency
            multiplied into the luminance looks like Poisson noise on a screen.
            Only emitted when it is drawn: a filter that nothing references is
            still generated by the browser for every image on the page. */}
        {noise && (
          <>
            <filter
              id={`grain-${uid}`}
              colorInterpolationFilters="sRGB"
              x="0"
              y="0"
              width="100%"
              height="100%"
            >
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" />
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.55" intercept="0" />
              </feComponentTransfer>
            </filter>

            {/* Soft tissue scatter: low-frequency mottling under the whole body. */}
            <filter
              id={`scatter-${uid}`}
              colorInterpolationFilters="sRGB"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" />
              <feGaussianBlur stdDeviation="1.1" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </>
        )}

        {/* Vertebral bodies and joints: resolved, but not a hard edge. */}
        <filter
          id={`focus-${uid}`}
          colorInterpolationFilters="sRGB"
          x="-40%"
          y="-40%"
          width="180%"
          height="180%"
        >
          <feGaussianBlur stdDeviation="0.42" />
        </filter>

        {/* Organs: much softer than bone. On PET the tracer diffuses; the boundary
            between liver and bowel is a gradient, not a line. */}
        <filter id={`soft-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>

        {/* Collimator blur on organ uptake — roughly 7 mm at this scale. */}
        <filter
          id={`organ-${uid}`}
          colorInterpolationFilters="sRGB"
          x="-25%"
          y="-25%"
          width="150%"
          height="150%"
        >
          <feGaussianBlur stdDeviation="1.15" />
        </filter>

        {/* A lesion is smaller but still limited by the detector. */}
        {hotspots.length > 0 && (
          <filter
            id={`lesion-${uid}`}
            colorInterpolationFilters="sRGB"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
        )}

        {/*
          Window first (linear per channel), then the colour map (piecewise table).
          Both act on the greyscale uptake, so the result is intensity → colour and
          two viewers at different windows see the same data, differently.
        */}
        <filter
          id={`cmap-${uid}`}
          colorInterpolationFilters="sRGB"
          x="0"
          y="0"
          width="100%"
          height="100%"
        >
          <feComponentTransfer>
            <feFuncR type="linear" slope={slope} intercept={intercept} />
            <feFuncG type="linear" slope={slope} intercept={intercept} />
            <feFuncB type="linear" slope={slope} intercept={intercept} />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="table" tableValues={transfer.r} />
            <feFuncG type="table" tableValues={transfer.g} />
            <feFuncB type="table" tableValues={transfer.b} />
          </feComponentTransfer>
        </filter>

        <clipPath id={`clip-${uid}`}>
          <path d={model.body} />
        </clipPath>
      </defs>

      {/* Field of view: not pure black. A detector has a noise floor and the
          collimator a slight vignette; both are what makes an image read as an
          acquisition rather than a poster. */}
      <rect width="100" height="116" fill={colors[0]} />
      {/* Detector background: uniform over the whole frame, *not* shaped like the
          body. Anything body-shaped here would draw an outline, and an outline is
          the one thing a scintigram does not have. */}
      <rect width="100" height="116" fill={colors[0]} />
      {noise && (
        <rect
          width="100"
          height="116"
          filter={`url(#scatter-${uid})`}
          opacity="0.055"
          style={{ mixBlendMode: 'screen' }}
        />
      )}

      {/* Fused mode: the same tracer distribution, drawn over a CT-like anatomical
          underlay. The point is not to look like a CT — it is to show what changes
          when the reader has anatomy: a hot spot over the liver becomes "in the
          liver", and a hot spot over bowel becomes "probably bowel". */}
      {fuse && (
        <g clipPath={`url(#clip-${uid})`} opacity="0.9">
          <rect width="100" height="116" fill="#111516" />
          {/* Soft-tissue attenuation, rough but in the right places. */}
          <g filter={`url(#soft-${uid})`} fill="#5d6a6c" opacity="0.55">
            <ellipse cx="50" cy="34" rx="17" ry="16" />
            <ellipse cx="44" cy="63" rx="16" ry="11" />
            <ellipse cx="58" cy="64" rx="10" ry="11" />
            <ellipse cx="50" cy="86" rx="15" ry="10" />
          </g>
          {/* Air: lungs and bowel gas read dark on CT. */}
          <g filter={`url(#soft-${uid})`} fill="#0a0d0e">
            <ellipse cx="41" cy="33" rx="6" ry="11" />
            <ellipse cx="60" cy="33" rx="5" ry="11" />
            <ellipse cx="50" cy="70" rx="9" ry="5" />
          </g>
          {/* Bone: the one structure that is bright on CT without contrast. */}
          <g filter={`url(#focus-${uid})`} fill="#dfe6e4" opacity="0.85">
            {(anatomy ? (model.bones ?? []) : []).slice(0, 6).map((b, i) => {
              const pts = samplePath(b.d, 1.1);
              return (
                <g key={`ct-${i}`}>
                  {pts.map((pt, k) => (
                    <ellipse key={k} cx={pt.x} cy={pt.y} rx={0.5} ry={0.5} />
                  ))}
                </g>
              );
            })}
          </g>
        </g>
      )}

      {/* Uptake as greyscale. White on black inside the outline, so the colour map
          sees a clean intensity channel; a defect is black drawn over it. */}
      <g
        id={`uptake-${uid}`}
        clipPath={`url(#clip-${uid})`}
        filter={`url(#cmap-${uid})`}
        style={fuse ? { mixBlendMode: 'screen', opacity: 0.88 } : undefined}
      >
        <rect width="100" height="116" fill={fuse ? 'none' : '#000'} />

        {/* Bone as *counts along a line*, not as an inked stroke. A cortical surface
            on a bone scan is a chain of small accumulations of varying intensity,
            broken by photopenic gaps; a stroke is a pencil line, and that is the
            single biggest reason the old renderer looked drawn. */}
        <g filter={`url(#focus-${uid})`}>
          {(anatomy ? (model.bones ?? []) : []).map((b, i) => {
            const pts = samplePath(b.d, b.dash ? 0.62 : 0.5);
            return (
              <g key={`b-${i}`}>
                {pts.map((pt, k) => {
                  const a = jitter(i * 1000 + k);
                  const dx = (jitter(i * 7919 + k * 31) - 0.5) * 0.42;
                  const dy = (jitter(i * 104729 + k * 17) - 0.5) * 0.42;
                  const r = 0.24 + a * 0.3;
                  return (
                    <ellipse
                      key={`p-${k}`}
                      cx={pt.x + dx}
                      cy={pt.y + dy}
                      rx={r}
                      ry={r * (0.8 + a * 0.4)}
                      fill="#fff"
                      opacity={b.weight * boneGain * (0.35 + a * 0.75)}
                    />
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* Discreet foci: vertebrae, joints. Small and relatively sharp, which is
            what makes them look like counts rather than glow. */}
        <g filter={`url(#focus-${uid})`}>
          {(model.spots ?? []).map((sp, i) => (
            <ellipse
              key={`s-${i}`}
              cx={sp.x}
              cy={sp.y}
              rx={sp.r}
              ry={sp.r}
              fill="#fff"
              opacity={sp.weight * boneGain}
            />
          ))}
        </g>

        {/* Soft-tissue organs, drawn twice: a wide halo and a weaker core, both
            through a 2.6-unit blur. A single hard ellipse reads as a balloon; the
            halo is what makes liver and bowel merge the way they do on a PET. */}
        <g filter={`url(#soft-${uid})`}>
          {model.organs.map((r, i) => (
            <g key={`r-${i}`}>
              <ellipse
                cx={r.x}
                cy={r.y}
                rx={r.rx * 1.45}
                ry={r.ry * 1.35}
                fill="#fff"
                opacity={r.weight * 0.18}
              />
              <ellipse
                cx={r.x}
                cy={r.y}
                rx={r.rx * 0.92}
                ry={r.ry * 0.9}
                fill="#fff"
                opacity={r.weight * 0.42}
              />
              <ellipse
                cx={r.x - r.rx * 0.3}
                cy={r.y + r.ry * 0.24}
                rx={r.rx * 0.62}
                ry={r.ry * 0.66}
                fill="#fff"
                opacity={r.weight * 0.22}
              />
            </g>
          ))}
        </g>

        {/* The pathology from the case: an accumulation in the field, not a lamp. */}
        {hotspots.length > 0 && (
          <g filter={`url(#lesion-${uid})`}>
            {hotspots.map((h, i) => (
              <ellipse
                key={`h-${i}`}
                cx={h.x * 100}
                cy={h.y * 116}
                rx={Math.max(1.4, h.r * 116 * 0.62)}
                ry={Math.max(1.4, h.r * 116 * 0.62)}
                fill="#fff"
                opacity={0.22 + h.intensity * 0.42}
              />
            ))}
          </g>
        )}

        {(image.defects ?? []).map((d, i) => (
          <ellipse
            key={`d-${i}`}
            cx={d.x * 100}
            cy={d.y * 116}
            rx={Math.max(1, d.r * 116)}
            ry={Math.max(1, d.r * 116)}
            fill="#000"
            opacity="0.85"
            filter={`url(#organ-${uid})`}
          />
        ))}
      </g>

      {/* Grain over the whole frame: counts, not styling. */}
      {noise && (
        <rect
          width="100"
          height="116"
          filter={`url(#grain-${uid})`}
          opacity="0.15"
          style={{ mixBlendMode: 'overlay' }}
          pointerEvents="none"
        />
      )}

      {/* MIP: a maximum-intensity projection of the same data, rotated a quarter
          turn and squeezed into a strip. On a real workstation this is a separate
          viewport; here it is a reminder that the same counts have a third spatial
          direction, and that a hot spot at the edge of a slice can be a small thing
          at the front of the body. */}
      {mip && (
        <g transform="translate(58 4) rotate(90) scale(0.44 0.86)">
          <rect x="0" y="0" width="100" height="116" fill={colors[0]} opacity="0.55" />
          <g clipPath={`url(#clip-${uid})`} filter={`url(#cmap-${uid})`}>
            <rect width="100" height="116" fill="#000" opacity="0" />
          </g>
        </g>
      )}

      {/* Edge of the useful field. */}
      <rect
        width="100"
        height="116"
        fill="none"
        stroke={colors[0]}
        strokeOpacity="0.45"
        strokeWidth="7"
        pointerEvents="none"
      />
    </svg>
  );
}

/** Crosshair + scale-bar overlay used in the case viewer. */
export function ScanChrome({ label, meta }: { label?: string; meta?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      <div className="absolute left-3 top-3 flex items-center gap-2 label-micro-sm text-white/70">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-jade-400" />
        {label ?? 'SYNTHETISCH'}
      </div>
      {meta && <div className="absolute right-3 top-3 label-micro-sm text-white/70">{meta}</div>}
      <div className="absolute bottom-3 left-3 flex items-end gap-2 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-white/70">
        <span className="flex flex-col gap-[2px]">
          <span className="block h-2 w-px bg-white/50" />
          <span className="block h-px w-8 bg-white/50" />
        </span>
        10 cm
      </div>
      {/* The pixel dimensions are a measurement on the chrome, so they keep the
          mono face: this is the one place in the app where mono is the point. */}
      <div className="absolute bottom-3 right-3 font-mono text-3xs uppercase tracking-[0.1em] text-white/70">
        512 × 512
      </div>
      <span className="absolute left-1/2 top-2 h-3 w-px -translate-x-1/2 bg-white/20" />
      <span className="absolute bottom-2 left-1/2 h-3 w-px -translate-x-1/2 bg-white/20" />
      <span className="absolute left-2 top-1/2 h-px w-3 -translate-y-1/2 bg-white/20" />
      <span className="absolute right-2 top-1/2 h-px w-3 -translate-y-1/2 bg-white/20" />
    </div>
  );
}
