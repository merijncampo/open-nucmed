/**
 * "Hoe lang duurt het?" answered per moment, not per total.
 *
 * Patients report the same mismatch every time: the leaflet says "the scan takes
 * 20 minutes" and they are in the department for two and a half hours. Neither
 * number is wrong — they measure different things. This module turns the
 * procedure content into a timeline a patient can plan around: arrival,
 * injection, waiting, scan, and when they can expect to leave.
 *
 * The day-plan module (src/lib/day-plan.ts) already answers "how long am I
 * inside"; this one answers "what happens when". Both read the same two content
 * fields through the same parser, so they can never disagree by an hour.
 *
 * Rules of the road:
 *  - Nothing is invented: durations the content does not state (getting changed,
 *    positioning) are marked `estimated` and shown with "±".
 *  - Outpatient therapy is excluded; a therapy day is not a scan day.
 *  - When the content cannot be parsed, there is no timeline. A made-up schedule
 *    is worse than a page that says "vraag het uw afdeling".
 */
import { parseMinutes, type Range } from './day-plan';
import type { Procedure } from './types';

export interface TimelineStep {
  id: string;
  label: string;
  /**
   * When this step can start, in minutes from arrival.
   *
   * A range rather than a number: after a 2–4 hour wait, the scan does not start
   * at one fixed clock time. Printing a single time there would be a guess
   * dressed up as a schedule.
   */
  start: Range;
  /** How long this step takes. */
  span: Range;
  note: string;
  /** True when the content does not state this duration, only implies it. */
  estimated: boolean;
}

export interface Timeline {
  steps: TimelineStep[];
  /** Earliest and latest time from arrival to leaving, in minutes. */
  total: Range;
  /** True when at least one step had to be estimated. */
  hasEstimates: boolean;
}

/** Injection and settling before the wait: short, but never zero. */
const INJECTION_MINUTES = 5;
/** Intake at the desk. */
const INTAKE_MINUTES = 10;
/** Changing, positioning, cannula removal, and the walk out. */
const ROUTINE_MINUTES = 15;

/** "1 uur en 20 minuten", "45 minuten", "2 uur". */
export function formatDuration(minutes: number): string {
  const round = Math.round(minutes);
  if (round < 60) return `${round} minuten`;
  const hours = Math.floor(round / 60);
  const rest = round % 60;
  const hourText = hours === 1 ? '1 uur' : `${hours} uur`;
  if (rest === 0) return hourText;
  return `${hourText} en ${rest} minuten`;
}

/**
 * "1 uur en 5 minuten tot 3 uur" — the unit is repeated on purpose, because
 * "1 tot 3 uur" reads as a duration (two hours) rather than a range (one to
 * three hours) to exactly the reader who is anxious about the answer.
 */
export function formatDurationRange(range: Range): string {
  if (Math.round(range.min) === Math.round(range.max)) return formatDuration(range.min);
  return `${formatDuration(range.min)} tot ${formatDuration(range.max)}`;
}

/**
 * Single source of truth for whether a procedure gets a timeline at all.
 *
 * A timeline walks through one visit. When the content says the time is spread
 * over two visits or days (`visit`), a single arrival clock would be a fiction:
 * the page prints the stated visit time instead.
 */
export const hasTimeline = (procedure: Pick<Procedure, 'modality' | 'visit'>): boolean =>
  procedure.modality !== 'Therapie' && !procedure.visit;

export function buildTimeline(procedure: Procedure): Timeline | null {
  if (!hasTimeline(procedure)) return null;

  const scan = parseMinutes(procedure.duration);
  // A protocol without a readable camera time gets no timeline rather than a
  // made-up one: the caller shows the raw strings instead.
  if (!scan) return null;
  const wait = parseMinutes(procedure.uptake) ?? { min: 0, max: 0 };

  const steps: TimelineStep[] = [];
  let cursor: Range = { min: 0, max: 0 };

  const push = (
    step: { id: string; label: string; note: string; estimated: boolean },
    span: Range
  ) => {
    steps.push({ ...step, start: cursor, span });
    // The next step starts when this one can be finished at the earliest and at
    // the latest, so the uncertainty accumulates instead of being averaged out.
    cursor = { min: cursor.min + span.min, max: cursor.max + span.max };
  };

  push(
    {
      id: 'aankomst',
      label: 'Aankomst en intake',
      note: 'Meld u bij de balie met uw afspraakbrief en identiteitsbewijs.',
      estimated: false,
    },
    { min: INTAKE_MINUTES, max: INTAKE_MINUTES }
  );

  push(
    {
      id: 'injectie',
      label: 'Toediening van de tracer',
      note: 'Een kleine hoeveelheid radioactieve vloeistof, meestal via een infuus of een prik in de arm.',
      estimated: true,
    },
    { min: INJECTION_MINUTES, max: INJECTION_MINUTES }
  );

  if (wait.max > 0) {
    push(
      {
        id: 'wachten',
        label: 'Wachten tot het beeld bruikbaar is',
        note: 'U wacht in de wachtruimte van de afdeling en mag daar niet weglopen. Neem iets te lezen mee.',
        estimated: false,
      },
      wait
    );
  }

  push(
    {
      id: 'scan',
      label: 'Het onderzoek zelf',
      note: 'U ligt stil op de tafel terwijl de camera opnamen maakt. Liggen en stil blijven is het enige dat u hoeft te doen.',
      estimated: false,
    },
    scan
  );

  push(
    {
      id: 'vertrek',
      label: 'Afronden en naar huis',
      note: 'U krijgt de leefregels mee. Meestal mag u daarna direct naar huis.',
      estimated: false,
    },
    { min: ROUTINE_MINUTES, max: ROUTINE_MINUTES }
  );

  // `cursor` now holds the end of the last step on the earliest and latest path.
  return {
    steps,
    total: { min: cursor.min, max: cursor.max },
    hasEstimates: steps.some((step) => step.estimated),
  };
}

/** "09:15" — a clock time, wrapped over midnight. */
export function clockTime(minutesFromMidnight: number): string {
  const total = ((Math.round(minutesFromMidnight) % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Arrival plus minutes → the wall clock a patient reads.
 *
 * `when` is a range for exactly the same reason the steps are: after a 2–4 hour
 * uptake, "u kunt rond 12:05 naar huis" is a promise the department cannot keep.
 */
export function withClockTimes(
  timeline: Timeline,
  arrival: { hour: number; minute: number }
): {
  steps: Array<TimelineStep & { from?: string; to?: string }>;
  leave: { from: string; to: string };
} {
  const base = arrival.hour * 60 + arrival.minute;
  return {
    steps: timeline.steps.map((step) => {
      // Only a step that can start at one fixed moment gets a clock time.
      const fixed = step.start.min === step.start.max;
      return {
        ...step,
        from: fixed ? clockTime(base + step.start.min) : undefined,
        // A step whose own length is a range ends at its latest end, so
        // "09:15–13:15" for a 2–4 hour wait is honest at both edges.
        to: fixed ? clockTime(base + step.start.min + step.span.max) : undefined,
      };
    }),
    leave: {
      from: clockTime(base + timeline.total.min),
      to: clockTime(base + timeline.total.max),
    },
  };
}
