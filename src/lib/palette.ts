/**
 * Single source of truth for colours that must be passed as raw values
 * (SVG attributes, canvas, inline styles) instead of Tailwind classes.
 * Mirrors tailwind.config.js tokens.
 */
export const PALETTE = {
  ink: {
    100: '#eef2f6',
    200: '#d5dee8',
    300: '#64748b',
    400: '#4f5f73',
    800: '#1e293b',
    900: '#111827',
  },
  jade: {
    // The token is called `jade` because the whole codebase uses it; the hue is
    // the design's azure. One accent, one name, no 50-file rename.
    500: '#6faef7',
    600: '#3b82f6',
  },
  cobalt: {
    600: '#2149eb',
  },
  paper: '#ffffff',
  wash: '#f7f9fc',
  mist: '#eef2f7',
} as const;

/**
 * Scintigraphy colour ramps, as anchor points along the intensity axis.
 *
 * Each ramp is what a real reporting workstation offers for a given study:
 *
 *  - `hotmetal`   — the classic PET/CT colour map: black → dark red → orange →
 *                   yellow → white. This is the one clinicians recognise, so it
 *                   is the default for PET tracers.
 *  - `bone`       — the warm grey of a printed bone scan. Not grey: a 99mTc-MDP
 *                   film on a lightbox is slightly amber, and pure greyscale
 *                   reads as "screenshot", not as a study.
 *  - `inverse`    — white background, black uptake. This is how bone and thyroid
 *                   scans are actually printed for referring clinicians, because
 *                   a black page eats toner and reads badly on paper.
 *  - `jade`       — the house ramp, now an azure (the design's accent), used where
 *                   the image is decoration and not an imitation of a clinical
 *                   display. The name predates the hue; see tailwind.config.js.
 *
 * Five anchors, not six: the last one used to sit at full white for every ramp,
 * which made the hottest part of every image a flat white blob regardless of the
 * tracer. A percentage of saturation holds detail at the top end.
 */
export const SCINTIGRAM_RAMPS = {
  hotmetal: ['#08060a', '#2b0b18', '#7a1520', '#c93a12', '#f79b28', '#fff4cf'],
  bone: ['#07080a', '#241f1a', '#5d4a35', '#8a6f4d', '#d8b98a', '#fff2d6'],
  inverse: ['#ffffff', '#f2efe6', '#c9c1ab', '#7d7261', '#2f2a22', '#0b0a08'],
  jade: ['#05080f', '#0a1b33', '#123a6b', '#2f6fc4', '#8db6f5', '#eaf3ff'],
  grey: ['#060707', '#1d2223', '#3d4749', '#6f7d80', '#b8c3c4', '#f2f5f5'],
} as const;

export type ScintigramRamp = keyof typeof SCINTIGRAM_RAMPS;

/** Hospital marker colours by type. */
export const PIN_COLORS = {
  Academisch: PALETTE.ink[800],
  Perifeer: PALETTE.jade[600],
  Gespecialiseerd: PALETTE.cobalt[600],
} as const;
