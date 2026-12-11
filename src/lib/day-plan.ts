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

import type { ProcedureVisit } from './types';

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
  //
  // Units are read per part, not per string. "1,5–2 uur" is one part with one
  // unit, but "15 min en 2 uur" and "4 en 24 uur" are two parts of a protocol,
  // and a single "uur" flag for the whole string turned 15 into fifteen hours.
  const parts = text.split(/\s+en\s+/i);
  const parsedParts = parts.map((part) => readPart(part));
  const inherited = parsedParts.find((part) => part.unit)?.unit ?? null;
  const values = parsedParts
    .flatMap((part) => part.values.map((value) => (part.unit ? scale(value, part.unit) : null)))
    .filter((value): value is number => value !== null);
  if (values.length > 0) return { min: Math.min(...values), max: Math.max(...values) };

  // Every part was a bare number ("4 en 24 uur" style content where the unit
  // sits in the part we could not read): fall back to the unit that was found.
  if (inherited) {
    const fallback = parsedParts.flatMap((part) =>
      part.values.length > 0 ? part.values.map((value) => scale(value, inherited)) : []
    );
    if (fallback.length > 0) return { min: Math.min(...fallback), max: Math.max(...fallback) };
  }
  return null;
}

const HOUR = /^(uur|hour|h|u)$/i;

function scale(value: number, unit: string): number {
  return HOUR.test(unit) ? value * 60 : value;
}

/** Numbers in one part, plus the unit that part states (if any). */
function readPart(part: string): { values: number[]; unit: string | null } {
  const matches = [...part.matchAll(/(\d+(?:[.,]\d+)?)\s*(uur|hour|minuten|min|u\b|h\b|m\b)?/gi)];
  const values = matches.map((match) => Number(match[1].replace(',', '.')));
  const unit = matches.find((match) => match[2])?.[2]?.toLowerCase() ?? null;
  return { values, unit };
}

export interface DayPlan {
  /** Minutes between arriving (injection) and leaving the department. */
  total: Range;
  /** Uptake plus scan, i.e. the parts that are actually planned. */
  planned: Range;
  /** True when at least one of the two inputs could not be parsed. */
  partial: boolean;
  /** Stated by the content for protocols that tie several visits together. */
  note?: string;
  /** True when the time is spread over more than one visit or day. */
  multiVisit?: boolean;
}

/**
 * Combine the camera time with the uptake time.
 *
 * Both are ranges, and a range plus a range is not a range of sums: the visit
 * can be as short as the shortest wait plus the shortest scan, and as long as
 * the longest of each. Adding min-to-min would understate a normal visit.
 */
export function dayPlan(
  uptake: string,
  duration: string,
  visit?: ProcedureVisit
): DayPlan | null {
  // Some protocols are not "wait, then scan": a SeHCAT study is a week with two
  // short visits, and a GFR measurement is two blood draws hours apart. The
  // content states the time at the department for those instead of leaving the
  // sum to a formula that would answer "21 uur" for a two-day protocol.
  if (visit) {
    return {
      total: { min: visit.min, max: visit.max },
      planned: { min: visit.min, max: visit.max },
      partial: false,
      note: visit.note,
      multiVisit: true,
    };
  }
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
export const hasDayPlan = (procedure: {
  modality: string;
  visit?: ProcedureVisit;
}): boolean => procedure.modality !== 'Therapie';
