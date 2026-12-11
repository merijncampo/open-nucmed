/**
 * Filtering and counting for the procedure catalogue.
 *
 * The catalogue has two axes on purpose. `category` is the referral question
 * ("is this oncology?"), `system` is the anatomy a patient recognises ("is this
 * about my kidneys?"). Both are needed: a DOPA PET/CT is requested by an
 * oncologist but reads as a brain study to the person having it, and a
 * parathyroid scan is ordered by an endocrinologist yet shows up under "neck" in
 * every patient leaflet.
 *
 * Kept out of the page component so the behaviour can be tested without a DOM,
 * and so the empty state and the counts can never disagree with the list.
 */
import type { BodySystem, Procedure, ProcedureCategory } from './types';

export type CategoryFilter = 'alle' | ProcedureCategory;
export type SystemFilter = 'alle' | BodySystem;
export type SortOrder = 'az' | 'dose' | 'visit';

export interface CatalogueQuery {
  category: CategoryFilter;
  system: SystemFilter;
  query: string;
  sort: SortOrder;
}

export const EMPTY_QUERY: CatalogueQuery = {
  category: 'alle',
  system: 'alle',
  query: '',
  sort: 'az',
};

/** Everything a search may match, in the order a reader would type it. */
function haystack(procedure: Procedure): string {
  return [
    procedure.title,
    procedure.subtitle,
    procedure.tracer,
    procedure.radionuclide,
    procedure.purpose,
    ...procedure.indications,
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * Sort key for "shortest visit first".
 *
 * A procedure without a stated visit time sorts last rather than pretending to
 * be instant: "unknown" is not "short".
 */
function visitMinutes(procedure: Procedure, fallback: number): number {
  return procedure.visit?.min ?? fallback;
}

export function filterProcedures(
  procedures: readonly Procedure[],
  query: CatalogueQuery
): Procedure[] {
  const needle = query.query.trim().toLowerCase();
  const matched = procedures.filter((procedure) => {
    if (query.category !== 'alle' && procedure.category !== query.category) return false;
    if (query.system !== 'alle' && procedure.system !== query.system) return false;
    if (needle && !haystack(procedure).includes(needle)) return false;
    return true;
  });

  return matched.sort((a, b) => {
    if (query.sort === 'dose') return a.dose.mSv - b.dose.mSv;
    if (query.sort === 'visit') return visitMinutes(a, 9999) - visitMinutes(b, 9999);
    return a.title.localeCompare(b.title, 'nl');
  });
}

/**
 * Counts per facet value, computed over the *other* facet.
 *
 * A tab that says "6" and then shows four results because a second filter is
 * active is a bug users report as "the site is broken". Counting within the
 * current selection keeps every visible number true.
 */
export function categoryCounts(
  procedures: readonly Procedure[],
  query: CatalogueQuery
): Array<{ id: CategoryFilter; count: number }> {
  const base = filterProcedures(procedures, { ...query, category: 'alle', sort: 'az' });
  const counts = new Map<CategoryFilter, number>([['alle', base.length]]);
  for (const procedure of base) {
    counts.set(procedure.category, (counts.get(procedure.category) ?? 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({ id, count }));
}

export function systemCounts(
  procedures: readonly Procedure[],
  query: CatalogueQuery
): Array<{ id: SystemFilter; count: number }> {
  const base = filterProcedures(procedures, { ...query, system: 'alle', sort: 'az' });
  const counts = new Map<SystemFilter, number>([['alle', base.length]]);
  for (const procedure of base) {
    counts.set(procedure.system, (counts.get(procedure.system) ?? 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({ id, count }));
}

/** True when a filter is doing anything at all, so "wis filters" can be honest. */
export function hasActiveFilter(query: CatalogueQuery): boolean {
  return query.category !== 'alle' || query.system !== 'alle' || query.query.trim() !== '';
}

/** Number of organ systems that actually contain a procedure, for the page meta. */
export function systemCount(procedures: readonly Procedure[]): number {
  return new Set(procedures.map((procedure) => procedure.system)).size;
}
