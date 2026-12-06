/**
 * Single source of truth for colours that must be passed as raw values
 * (SVG attributes, canvas, inline styles) instead of Tailwind classes.
 * Mirrors tailwind.config.js tokens.
 */
export const PALETTE = {
  ink: {
    100: '#e6ebeb',
    200: '#ccd6d6',
    300: '#63777a',
    400: '#516a6c',
    800: '#1d2c2f',
    900: '#101b1e',
  },
  jade: {
    500: '#1ba17c',
    600: '#0f8165',
  },
  cobalt: {
    600: '#2149eb',
  },
  paper: '#fbfaf7',
  wash: '#f3f1ea',
  mist: '#e8eceb',
} as const;

/** Scintigraphy colour ramps: black → hot, used by the synthetic renderer. */
export const SCINTIGRAM_RAMPS = {
  inferno: ['#0a0806', '#3d0b06', '#8f1d08', '#e04a10', '#ffa63d', '#ffe9b8'],
  jade: ['#050b0a', '#06231f', '#0c4f43', '#13866c', '#5ed0a9', '#d9fff0'],
  grey: ['#060707', '#1d2223', '#3d4749', '#6f7d80', '#b8c3c4', '#f2f5f5'],
} as const;

export type ScintigramRamp = keyof typeof SCINTIGRAM_RAMPS;

/** Hospital marker colours by type. */
export const PIN_COLORS = {
  Academisch: PALETTE.ink[800],
  Perifeer: PALETTE.jade[600],
  Gespecialiseerd: PALETTE.cobalt[600],
} as const;
