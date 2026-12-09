/**
 * "How long will I be at the department?"
 *
 * Every procedure page states a camera time (`duration`) and an uptake time
 * (`uptake`), which is the interval between injection and scan. Neither answers
 * the question a patient actually asks. A PSMA PET/CT with 60–120 minutes of
 * uptake and 20–30 minutes of scanning is not "20–30 min" of someone's day; it
 * is two to three hours of it, and the wait is the largest part.
 *
 * This module turns the two published strings into a range, parses defensively
 * (the content uses en dashes, "uur", "min" and free text), and returns null
 * rather than a wrong number when it cannot. The caller shows the raw strings
 * when that happens, so the page never silently invents a schedule.
 */

export interface Range {
  min: number;
  max: number;
}

/**
 * Free text in the content that legitimately means "no scheduled wait" rather
 * than "unknown". Treating these as unparseable would make every sentinel-node
 * procedure show "deels onbekend".
 */
const IMMEDIATE = /^(direct|n\.v\.t\.?|geen|niet van toepassing)\b/i;

/**
 * Minutes in a range string: "20–30 min", "3–6 uur", "60 min", "1,5 uur".
 *
 * `uptake` in the content sometimes describes two protocols in one cell
 * ("20–30 min (Tc) / 4–24 uur (I)"). Combining those would say a thyroid scan
 * takes up to thirty hours, so the segment before a slash is used — the first
 * protocol is the one the rest of the page describes.
 */
export function parseMinutes(text: string): Range | null {
  if (!text) return null;
  if (text.includes('/')) {
    for (const part of text.split('/')) {
      const parsed = parseMinutes(part.trim());
      if (parsed) return parsed;
    }
    return null;
  }
  if (IMMEDIATE.test(text.trim())) {
    // "direct tot 2 uur" still carries a real upper bound.
    const rest = text.replace(IMMEDIATE, '').replace(/^\s*(tot|-|–)?\s*/i, '');
    if (!/\d/.test(rest)) return { min: 0, max: 0 };
    const parsed = parseMinutes(rest);
    return parsed ? { min: 0, max: parsed.max } : { min: 0, max: 0 };
  }
  // A range uses an en dash (–), a hyphen or "tot"; a single value is a point.
  const numbers = [...text.matchAll(/(\d+(?:[.,]\d+)?)/g)].map((match) =>
    Number(match[1].replace(',', '.'))
  );
  if (numbers.length === 0) return null;

  const perHour = /\b(uur|hour|h)\b/i.test(text) || /\b\d+\s*u\b/i.test(text);
  const factor = perHour ? 60 : 1;
  const values = numbers.map((value) => value * factor).filter((value) => Number.isFinite(value));
  if (values.length === 0) return null;

  return { min: Math.min(...values), max: Math.max(...values) };
}

export interface DayPlan {
  /** Minutes between arriving (injection) and leaving the department. */
  total: Range;
  /** Uptake plus scan, i.e. the parts that are actually planned. */
  planned: Range;
  /** True when at least one of the two inputs could not be parsed. */
  partial: boolean;
}

/**
 * Combine the camera time with the uptake time.
 *
 * Both are ranges, and a range plus a range is not a range of sums: the visit
 * can be as short as the shortest wait plus the shortest scan, and as long as
 * the longest of each. Adding min-to-min would understate a normal visit.
 */
export function dayPlan(uptake: string, duration: string): DayPlan | null {
  const wait = parseMinutes(uptake);
  const scan = parseMinutes(duration);
  if (!wait && !scan) return null;
  const zero: Range = { min: 0, max: 0 };
  const planned = {
    min: (wait ?? zero).min + (scan ?? zero).min,
    max: (wait ?? zero).max + (scan ?? zero).max,
  };
  return {
    total: planned,
    planned,
    partial: !wait || !scan,
  };
}

/**
 * "1,5 tot 2,5 uur" / "20 tot 30 minuten" — how a patient says it.
 *
 * Rounded to something a person can hold in their head: half hours above 90
 * minutes, five minutes below, and the unit stated once. A precise
 * "1 uur en 20 minuten tot 2 uur en 30 minuten" is technically better and
 * practically worse; the exact strings stay on the page next to it.
 */
export function formatRange(range: Range): string {
  const asHours = range.max >= 90;
  const step = asHours ? 30 : 5;
  const round = (minutes: number) => Math.max(step, Math.round(minutes / step) * step);
  const unit = asHours ? 'uur' : 'minuten';
  const value = (minutes: number) =>
    asHours ? String(Number((minutes / 60).toFixed(2))).replace('.', ',') : String(minutes);

  const min = round(range.min);
  const max = round(range.max);
  if (max <= min) return `${value(min)} ${unit}`;
  return `${value(min)} tot ${value(max)} ${unit}`;
}

/**
 * Whether a procedure has a day plan at all.
 *
 * A therapy listed in the procedures table ("Radioactief jodium (131I)") has no
 * waiting room and no camera slot: the activity is administered and the patient
 * goes home under instructions. Showing "0 minuten" would be worse than showing
 * nothing, so those entries are excluded by modality rather than by guessing.
 */
export const hasDayPlan = (procedure: { modality: string }): boolean =>
  procedure.modality !== 'Therapie';
