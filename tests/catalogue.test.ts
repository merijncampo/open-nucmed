import { describe, expect, it } from 'vitest';
import { PROCEDURES, SYSTEM_META, CATEGORY_META } from '../src/content/procedures';
import {
  categoryCounts,
  EMPTY_QUERY,
  filterProcedures,
  hasActiveFilter,
  systemCount,
  systemCounts,
} from '../src/lib/catalogue';
import type { BodySystem } from '../src/lib/types';

/**
 * The catalogue page has two filter axes and a search box, and every count it
 * prints has to be true at the moment it is printed. These tests hold the
 * filter engine to that, independent of the rendering.
 */
describe('catalogue', () => {
  it('returns everything, alphabetically, for the empty query', () => {
    const results = filterProcedures(PROCEDURES, EMPTY_QUERY);
    expect(results).toHaveLength(PROCEDURES.length);
    const titles = results.map((p) => p.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'nl')));
  });

  it('filters on the anatomical axis independently of the referral category', () => {
    const endocrine = filterProcedures(PROCEDURES, { ...EMPTY_QUERY, system: 'endocrien' });
    expect(endocrine.length).toBeGreaterThan(3);
    expect(endocrine.every((p) => p.system === 'endocrien')).toBe(true);
    // A DOPA PET/CT is ordered by an oncologist for a neuro-endocrine tumour,
    // but a patient looking for it browses the endocrine system.
    const endocrineFromOncology = filterProcedures(PROCEDURES, {
      ...EMPTY_QUERY,
      system: 'endocrien',
    });
    expect(endocrineFromOncology.some((p) => p.category === 'oncologie')).toBe(true);
  });

  it('combines both axes and the search term instead of letting one win', () => {
    const results = filterProcedures(PROCEDURES, {
      ...EMPTY_QUERY,
      category: 'oncologie',
      system: 'oncologie',
      query: 'psma',
    });
    expect(results.map((p) => p.slug)).toEqual(['psma-pet-ct']);
  });

  it('searches the tracer and the indications, not only the title', () => {
    expect(
      filterProcedures(PROCEDURES, { ...EMPTY_QUERY, query: 'mibg' }).map((p) => p.slug)
    ).toContain('mibg-scintigrafie');
    expect(
      filterProcedures(PROCEDURES, { ...EMPTY_QUERY, query: 'feochromocytoom' }).map((p) => p.slug)
    ).toContain('mibg-scintigrafie');
  });

  it('sorts by dose and by visit time, putting an unknown visit last', () => {
    const byDose = filterProcedures(PROCEDURES, { ...EMPTY_QUERY, sort: 'dose' });
    expect(byDose[0].dose.mSv).toBeLessThanOrEqual(byDose[byDose.length - 1].dose.mSv);

    const byVisit = filterProcedures(PROCEDURES, { ...EMPTY_QUERY, sort: 'visit' });
    const firstVisit = byVisit.findIndex((p) => !p.visit);
    if (firstVisit !== -1) {
      // Everything without a stated visit time sits at the end.
      expect(byVisit.slice(firstVisit).every((p) => !p.visit)).toBe(true);
    }
  });

  it('counts each facet within the other filter, so every printed number is true', () => {
    const query = { ...EMPTY_QUERY, system: 'oncologie' as const };
    const counts = categoryCounts(PROCEDURES, query);
    const total = counts.find((entry) => entry.id === 'alle')!.count;
    const sum = counts.filter((entry) => entry.id !== 'alle').reduce((n, e) => n + e.count, 0);
    expect(sum).toBe(total);
    for (const { id, count } of counts) {
      if (id === 'alle') continue;
      const shown = filterProcedures(PROCEDURES, { ...query, category: id });
      expect(shown, id).toHaveLength(count);
    }
  });

  it('never prints a facet with zero results', () => {
    for (const query of [
      EMPTY_QUERY,
      { ...EMPTY_QUERY, category: 'nier' as const },
      { ...EMPTY_QUERY, query: 'pet' },
    ]) {
      expect(categoryCounts(PROCEDURES, query).every((entry) => entry.count > 0)).toBe(true);
      expect(systemCounts(PROCEDURES, query).every((entry) => entry.count > 0)).toBe(true);
    }
  });

  it('knows when a filter is active', () => {
    expect(hasActiveFilter(EMPTY_QUERY)).toBe(false);
    expect(hasActiveFilter({ ...EMPTY_QUERY, query: '   ' })).toBe(false);
    expect(hasActiveFilter({ ...EMPTY_QUERY, system: 'nieren' })).toBe(true);
  });

  it('gives every organ system in use a label and a description', () => {
    const used = new Set(PROCEDURES.map((p) => p.system));
    expect(systemCount(PROCEDURES)).toBe(used.size);
    for (const system of used) {
      expect(SYSTEM_META[system as BodySystem]?.label, system).toBeTruthy();
      expect(SYSTEM_META[system as BodySystem]?.description.length, system).toBeGreaterThan(10);
    }
  });

  it('keeps the category and system axes from collapsing into each other', () => {
    for (const procedure of PROCEDURES) {
      expect(CATEGORY_META[procedure.category]?.label, procedure.slug).toBeTruthy();
      expect(SYSTEM_META[procedure.system]?.label, procedure.slug).toBeTruthy();
    }
    // At least one study is filed under a different system than its category,
    // which is the whole reason the second axis exists.
    expect(
      PROCEDURES.filter((p) => (p.category as string) !== p.system && p.system !== 'overig').length
    ).toBeGreaterThan(0);
  });
});
