import { describe, expect, it } from 'vitest';
import { searchAll, SEARCH_SUGGESTIONS } from '../src/lib/search';

/**
 * The search index is built from the content layer at module load, and every hit
 * link is validated at build time by `verify-dist.mjs`. What cannot be checked
 * statically is *ranking*: does typing what a patient types actually put the
 * right page first? These are those cases.
 */
const firstHref = (query: string) => searchAll(query, 5)[0]?.href;

describe('searchAll()', () => {
  it('ignores queries shorter than two characters', () => {
    expect(searchAll('')).toEqual([]);
    expect(searchAll('a')).toEqual([]);
    expect(searchAll('  a  ')).toEqual([]);
  });

  it('is case-, accent- and punctuation-insensitive', () => {
    expect(firstHref('BOTSCAN')).toBe('/onderzoeken/botscan');
    expect(firstHref('botscan')).toBe(firstHref('Botscan'));
    expect(firstHref('schildklier-opname')).toBe(firstHref('schildklier opname'));
  });

  it('finds the obvious page for the obvious query', () => {
    expect(firstHref('botscan')).toBe('/onderzoeken/botscan');
    expect(firstHref('psma')).toContain('psma');
    expect(firstHref('longembolie')).toBe('/onderzoeken/longembolie-vq');
    expect(firstHref('schildklier-opname')).toBe('/onderzoeken/schildklier-opname');
  });

  it('puts the preparation checklist in reach for "nuchter"', () => {
    // The FAQ answer is a valid hit, so it may rank first — but the page with the
    // per-procedure checklist has to be visible in the same result list.
    const hrefs = searchAll('nuchter', 5).map((hit) => hit.href);
    expect(hrefs).toContain('/voorbereiding');
  });

  it('finds a therapy by its isotope notation', () => {
    const hits = searchAll('177Lu', 10).map((hit) => hit.href);
    expect(hits.some((href) => href.startsWith('/therapie'))).toBe(true);
  });

  it('finds hospitals by city', () => {
    const hits = searchAll('Nijmegen', 10);
    expect(hits.some((hit) => hit.href.startsWith('/locaties#'))).toBe(true);
  });

  it('ranks titles above full-text matches', () => {
    const hits = searchAll('botscan', 10);
    expect(hits.length).toBeGreaterThan(1);
    expect(hits[0].href).toBe('/onderzoeken/botscan');
    // Scores must be non-increasing: the UI shows them in this order.
    for (let i = 1; i < hits.length; i++) {
      expect(hits[i].score).toBeLessThanOrEqual(hits[i - 1].score);
    }
  });

  it('returns no duplicates and never an empty href', () => {
    for (const query of ['scan', 'schildklier', 'pet', 'therapie', 'kanker']) {
      const hits = searchAll(query, 20);
      const ids = hits.map((hit) => hit.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const hit of hits) expect(hit.href).toMatch(/^\/[a-z]/);
    }
  });

  it('respects the result limit', () => {
    expect(searchAll('e', 3)).toHaveLength(0); // too short
    expect(searchAll('scan', 2).length).toBeLessThanOrEqual(2);
  });

  it('has suggestions that all return results', () => {
    for (const suggestion of SEARCH_SUGGESTIONS) {
      expect(searchAll(suggestion, 5).length, `no result for "${suggestion}"`).toBeGreaterThan(0);
    }
  });

  it('still answers when the query is gibberish', () => {
    expect(searchAll('qzxwv', 5)).toEqual([]);
  });
});
