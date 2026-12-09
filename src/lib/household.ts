/**
 * Household rules as a set of decisions instead of a wall of text.
 *
 * The safety page listed rules per scenario in four bullets. That works for a
 * reader who already knows their situation; it fails the person who types
 * "mag ik na de scan bij mijn kleinkind op de bank?" into a search box. This
 * module answers the actual question: given a treatment, how long do the extra
 * measures last, what do they cover, and in which situations does the advice
 * get stricter.
 *
 * The rules themselves are not invented here — they are the site's published
 * scenario rules plus the per-therapy `safetyRules` from the content layer. What
 * this module adds is a date, a countdown and an honest "your department may say
 * otherwise", because "7–14 dagen" is not something a person can put in a
 * calendar.
 */
import { THERAPIES } from '../content/therapies';
import type { Therapy } from './types';

export type RuleScenarioId = 'diagnostisch' | 'therapie-laag' | 'therapie-hoog';

export interface RuleScenario {
  id: RuleScenarioId;
  label: string;
  detail: string;
  /** Typical window in which the extra measures apply, in days. */
  days: { min: number; max: number };
  /** Daylight contact restrictions, in the words of the department. */
  headline: string;
  rules: string[];
  /** Situations that make the advice stricter, not a different scenario. */
  stricterWith: string[];
}

/**
 * The scenarios the site publishes.
 *
 * Kept next to the calculator so the page and the calculator cannot drift apart:
 * the page renders these objects, the calculator counts down to the end of the
 * same window.
 */
export const RULE_SCENARIOS: RuleScenario[] = [
  {
    id: 'diagnostisch',
    label: 'Diagnostisch onderzoek',
    detail: 'botscan, PET/CT, SPECT/CT, longscan',
    days: { min: 0, max: 1 },
    headline: 'Geen leefregels, wel een paar uur opletten',
    rules: [
      'Geen aparte slaapkamer nodig, tenzij uw afdeling dit adviseert.',
      'Drink de rest van de dag extra en plas frequent.',
      'Vermijd langdurig huid-op-huidcontact met baby’s in de eerste uren.',
      'U kunt gewoon werken, reizen en koken. Zwangeren hoeven niet te worden gemeden.',
    ],
    stricterWith: ['borstvoeding', 'kleine kinderen thuis', 'zwangere huisgenoot'],
  },
  {
    id: 'therapie-laag',
    label: 'Therapie, lage dosis',
    detail: '131I bij hyperthyreoïdie',
    days: { min: 3, max: 7 },
    headline: 'Ongeveer een week extra maatregelen',
    rules: [
      'Houd 1 meter afstand tot zwangeren en kinderen onder 12 jaar.',
      'Slaap de eerste nachten niet naast een partner als dat kan.',
      'Gebruik apart bestek en was na in een heet programma.',
      'Gebruik betrouwbare anticonceptie bij kinderwens uitstel.',
    ],
    stricterWith: ['zwangere partner', 'kinderen onder 12 in huis', 'borstvoeding'],
  },
  {
    id: 'therapie-hoog',
    label: 'Therapie, hoge dosis',
    detail: '131I-ablatie, 177Lu-PSMA, PRRT',
    days: { min: 7, max: 14 },
    headline: 'Twee weken, met een persoonlijk schema van de afdeling',
    rules: [
      'Uw afdeling meet de straling bij ontslag en geeft een persoonlijk advies.',
      'Nauw contact met zwangeren en kinderen onder 12 jaar beperken tot 1–2 meter.',
      'Reizen met het openbaar vervoer kan, maar vermijd langdurig naast een kind zitten.',
      'Houd de eerste 48 uur afstand van huisdieren die op schoot liggen.',
    ],
    stricterWith: [
      'kinderen onder 12 in huis',
      'zwangere huisgenoot',
      'openbaar vervoer naar het werk',
    ],
  },
];

export const scenarioById = (id: RuleScenarioId): RuleScenario =>
  RULE_SCENARIOS.find((scenario) => scenario.id === id)!;

/**
 * Which scenario a therapy falls into, based on its published admission and
 * intent rather than on a hand-maintained lookup that would go stale.
 *
 * 131I for hyperthyroidism is outpatient and low-dose; ablative 131I, PSMA,
 * PRRT, SIRT and bone palliation all carry the longer window.
 */
export function scenarioForTherapy(therapy: Pick<Therapy, 'slug' | 'intent'>): RuleScenarioId {
  if (therapy.slug === 'radioactief-jodium' && therapy.intent === 'Curatief')
    return 'therapie-laag';
  return 'therapie-hoog';
}

/** Whole days between two ISO dates, ignoring time of day. */
export function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.round((end - start) / 86_400_000);
}

export interface RuleWindow {
  scenario: RuleScenario;
  /** Date the extra measures start (the day of treatment). */
  from: string;
  /** Last day on which the extra measures are typically advised. */
  until: string;
  /** Days left, counted from the reference date; 0 once the window closed. */
  remaining: number;
  /** True while the window is still running. */
  active: boolean;
  /** False for a treatment date in the future. */
  started: boolean;
  /** A date a patient can put in a calendar. */
  untilLabel: string;
}

const MONTHS = [
  'januari',
  'februari',
  'maart',
  'april',
  'mei',
  'juni',
  'juli',
  'augustus',
  'september',
  'oktober',
  'november',
  'december',
];

/** "14 december 2026" — the site's long date format, without a library. */
export function longDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** ISO date `days` after `from`. */
export function addDays(from: string, days: number): string {
  const date = new Date(`${from}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return from;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * The calendar version of a scenario.
 *
 * Uses the *upper* bound of the window on purpose: telling someone "3 tot 7
 * dagen, dus na 3 dagen mag het weer" is the one mistake that matters here.
 */
export function ruleWindow(
  scenarioId: RuleScenarioId,
  treatmentDate: string,
  today: string
): RuleWindow {
  const scenario = scenarioById(scenarioId);
  const until = addDays(treatmentDate, scenario.days.max);
  const elapsed = daysBetween(treatmentDate, today);
  // A treatment in the future has not started: the countdown is the whole
  // window, not "minus the days that have not happened yet".
  const counted = elapsed < 0 ? 0 : elapsed;
  const remaining = Math.max(0, scenario.days.max - counted);
  return {
    scenario,
    from: treatmentDate,
    until,
    remaining,
    started: elapsed >= 0,
    active: elapsed >= 0 && remaining > 0,
    untilLabel: longDate(until),
  };
}

/** "nog 5 dagen" / "vandaag de laatste dag" / "de periode is voorbij". */
export function remainingLabel(window: RuleWindow): string {
  if (window.scenario.days.max === 0) return 'geen extra periode';
  if (window.remaining === 0) return 'de periode is voorbij';
  if (window.remaining === 1) return 'vandaag de laatste dag';
  return `nog ${window.remaining} dagen`;
}

/**
 * The stricter advice that applies to a household, phrased as what to do rather
 * than as a warning label. Derived from the scenario, never from a user profile:
 * the site does not ask who lives with you.
 */
export function stricterAdvice(scenarioId: RuleScenarioId, situations: string[]): string[] {
  const chosen = new Set(situations);
  const advice: string[] = [];

  if (chosen.has('kinderen onder 12 in huis') || chosen.has('kleine kinderen thuis')) {
    advice.push(
      scenarioId === 'diagnostisch'
        ? 'Houd baby’s de eerste uren niet lang op schoot; een andere volwassene kan dat overnemen.'
        : 'Laat tillen, verschonen en lang knuffelen de eerste dagen door iemand anders doen.'
    );
  }
  if (chosen.has('zwangere huisgenoot') || chosen.has('zwangere partner')) {
    advice.push('Houd 1–2 meter afstand tot de zwangere huisgenoot zolang de periode loopt.');
  }
  if (chosen.has('borstvoeding')) {
    advice.push(
      'Bij borstvoeding geldt altijd overleg met de afdeling: soms wordt afkolven en weggooien geadviseerd, soms stoppen. Dat hangt af van de tracer.'
    );
  }
  if (chosen.has('openbaar vervoer naar het werk')) {
    advice.push(
      'Reizen mag, maar zit niet langdurig naast dezelfde persoon en vermijd een drukke coupé in de eerste dagen.'
    );
  }
  return advice;
}

/** The therapies that carry household rules, newest content first as published. */
export const therapyOptions = (): Array<{
  slug: string;
  title: string;
  scenario: RuleScenarioId;
}> =>
  THERAPIES.map((therapy) => ({
    slug: therapy.slug,
    title: therapy.title,
    scenario: scenarioForTherapy(therapy),
  }));
