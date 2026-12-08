/**
 * Display-window maths for the synthetic PACS viewports.
 *
 * A nuclear medicine viewer shows stored pixel values, not activities: the
 * acquisition maps counts onto an integer range and the reader chooses which
 * part of that range becomes black and which becomes white. That is windowing,
 * and the three ways of doing it are the ones every technologist meets:
 *
 *  • auto   — normalise to the image's own min/max (what a fresh load does)
 *  • linear — the reader drags a window (lower/upper bound)
 *  • %      — a percentage of the maximum count, which is how the referral
 *             guidelines talk about "intensity" on planar bone scans
 *
 * Everything here is pure so the component only has to draw.
 */

export type WindowMode = 'auto' | 'linear' | 'percent';

export interface Window {
  mode: WindowMode;
  /** Lower bound for `linear`, as a fraction of the maximum count (0–1). */
  lower: number;
  /** Upper bound for `linear`, as a fraction of the maximum count (0–1). */
  upper: number;
  /** Percentage of maximum for `percent` (1–100). */
  percent: number;
}

export const DEFAULT_WINDOW: Window = { mode: 'auto', lower: 0, upper: 1, percent: 100 };

/**
 * The grey level a count maps to, 0 (black) to 1 (white).
 *
 * Counts at or below the lower bound are black; at or above the upper bound,
 * white. `upper <= lower` would divide by zero, so the caller's bounds are
 * ordered and clamped here rather than trusted.
 */
export function windowLevel(count: number, max: number, window: Window): number {
  if (!Number.isFinite(count) || max <= 0) return 0;
  const normalised = Math.max(0, Math.min(1, count / max));

  switch (window.mode) {
    case 'auto':
      return normalised;
    case 'percent': {
      const ceiling = Math.max(0.01, Math.min(1, window.percent / 100));
      return Math.max(0, Math.min(1, normalised / ceiling));
    }
    case 'linear': {
      const low = Math.max(0, Math.min(window.lower, window.upper));
      const high = Math.max(low + 0.001, Math.min(1, Math.max(window.lower, window.upper)));
      return Math.max(0, Math.min(1, (normalised - low) / (high - low)));
    }
  }
}

/** Hex colour ramp lookup for a grey level, using the existing scintigram ramps. */
export function rampLookup(colors: readonly string[], level: number): string {
  const clamped = Math.max(0, Math.min(1, level));
  const index = Math.min(colors.length - 1, Math.round(clamped * (colors.length - 1)));
  return colors[index];
}

/** Counts above this fraction of the maximum are "hot" and get the hot label. */
export const HOT_THRESHOLD = 0.7;
