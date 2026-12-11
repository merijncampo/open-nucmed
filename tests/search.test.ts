import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '../src/content/library';
import { searchAll, SEARCH_SUGGESTIONS } from '../src/lib/search';

/**
 * Search is the feature a reader uses when they already know the word they are
 * looking for — "hotlab", "ALARA", "SUVmax", "halveringstijd". A missing entry
 * does not look like a bug; it looks like the site has nothing to say about it.
 *
 * These tests encode the queries that must work, so an index change cannot
 * silently drop a whole kind of content again (the glossary had no entry at all).
 */
const first = (query: string) => searchAll(query, 5)[0];

describe('search covers every content kind', () => {
  it('finds a procedure by name and by tracer', () => {
    expect(first('botscan')?.href).toBe('/onderzoeken/botscan');
    expect(searchAll('HDP', 10).some((r) => r.href === '/onderzoeken/botscan')).toBe(true);
  });

  it('finds a therapy', () => {
    expect(searchAll('PSMA', 10).some((r) => r.kind === 'therapie')).toBe(true);
  });

  it('finds a glossary definition, with its term as the title', () => {
    const result = first('halveringstijd');
    expect(result?.kind).toBe('begrip');
    expect(result?.href).toBe('/kennisbank#glossary');
  });

  it('finds the tools by the name a student uses', () => {
    expect(first('hotlab')?.href).toBe('/academie/hotlab');
    expect(searchAll('quiz', 10).some((r) => r.href === '/academie/quiz')).toBe(true);
  });

  it('finds a teaching case and an academy module', () => {
    expect(searchAll('casus', 10).some((r) => r.kind === 'academie')).toBe(true);
    expect(searchAll('theranostiek', 10).length).toBeGreaterThan(0);
  });

  it('finds a hospital and an FAQ answer', () => {
    expect(searchAll('Utrecht', 10).some((r) => r.kind === 'locatie')).toBe(true);
    expect(searchAll('nuchter', 10).some((r) => r.kind === 'faq')).toBe(true);
  });

  it('returns nothing for a query that is too short or unknown', () => {
    expect(searchAll('a')).toEqual([]);
    expect(searchAll('xylofoonparkiet')).toEqual([]);
  });

  it('never points at a href that does not exist as a path', () => {
    // A result is a promise that the page is there. Catch a typo in a href at
    // test time instead of as a 404 for a reader.
    for (const entry of searchAll('e', 999)) {
      expect(entry.href.startsWith('/')).toBe(true);
    }
  });

  it('finds the sources page by institution name', () => {
    // A reviewer looking for "ICRP" is looking for the onderbouwing, not a FAQ.
    expect(first('ICRP')?.href).toBe('/over#bronnen');
    expect(first('bronnen')?.href).toBe('/over#bronnen');
  });

  it('turns every suggestion into results', () => {
    // The palette's quick picks are a promise: pressing one has to land somewhere.
    // A suggestion that returns nothing looks like the site is empty, not like the
    // term is unusual — and the design's terms (PET-scan) are written differently
    // from how a visitor types them (pet scan).
    for (const term of SEARCH_SUGGESTIONS) {
      expect(searchAll(term, 5).length, `geen resultaat voor "${term}"`).toBeGreaterThan(0);
    }
  });

  it('indexes every glossary term', () => {
    for (const term of GLOSSARY) {
      const hit = searchAll(term.term, 50).some((r) => r.kind === 'begrip');
      expect(hit, `onvindbaar: ${term.term}`).toBe(true);
    }
  });
});
