import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SOURCES, SOURCE_DISCLAIMER } from '../src/content/sources';

/**
 * The site asks readers to act on doses and safety rules. "Says who?" must have
 * an answer that survives a review — and it must not be a fabricated one. These
 * tests keep the claims honest and the links real.
 */
describe('sources', () => {
  it('covers doses, nuclides, procedures and safety', () => {
    const ids = SOURCES.map((source) => source.id);
    expect(ids).toEqual(expect.arrayContaining(['doses', 'radionuclides', 'procedures', 'safety']));
  });

  it('links only to https origins, opened safely', () => {
    for (const source of SOURCES) {
      expect(source.links.length, source.id).toBeGreaterThan(0);
      for (const link of source.links) {
        expect(link.href, source.id).toMatch(/^https:\/\//);
        expect(link.label, source.id).toBeTruthy();
      }
    }
  });

  it('names an institution and a publication type, not just a vibe', () => {
    for (const source of SOURCES) {
      expect(source.institution.length, source.id).toBeGreaterThan(2);
      expect(source.kind.length, source.id).toBeGreaterThan(10);
      expect(source.scope.length, source.id).toBeGreaterThan(5);
    }
  });

  it('does not invent document identifiers or years it cannot back up', () => {
    // A fabricated "richtlijn 2024, versie 2.1" is worse than no citation: it
    // reads as verified. The content names organisations and document types only.
    const text = JSON.stringify(SOURCES);
    expect(text).not.toMatch(/\b(ISBN|DOI|PMID)\b/i);
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/); // no years
    expect(text).not.toMatch(/versie\s*\d/i);
  });

  it('says plainly that this is not a medical device', () => {
    expect(SOURCE_DISCLAIMER).toMatch(/geen medisch hulpmiddel/i);
    expect(SOURCE_DISCLAIMER).toMatch(/eigen nucleair geneeskundige afdeling/i);
  });

  it('is actually rendered on the about page, next to the disclaimer', () => {
    const page = readFileSync('src/pages/AboutPage.tsx', 'utf8');
    expect(page).toContain('id="bronnen"');
    expect(page).toContain('SOURCES.map');
    expect(page).toContain('SOURCE_DISCLAIMER');
    // The footer of a procedure page links here from where the number is read.
    expect(readFileSync('src/pages/ProcedureDetailPage.tsx', 'utf8')).toContain('/over#bronnen');
  });
});
