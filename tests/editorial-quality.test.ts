import { describe, expect, it } from 'vitest';
import { validateEditorialPolicy, type EditorialRecord } from '../src/lib/editorial-quality';
import schema from '../src/data/editorial-record.schema.json';

// All examples in this file are synthetic fixtures, not medical sources or real reviewers.
const asOf = '2026-12-06';
const blank = (): EditorialRecord => ({
  id: 'synthetisch',
  titel: 'Synthetische test',
  versie: null,
  laatstGewijzigd: null,
  volgendeReviewUiterlijk: null,
  vertrouwensniveau: 'N0',
  risicoklasse: 'onbekend',
  opsteller: null,
  bronnen: [],
  reviews: [],
  changelog: [],
});
const source = () => ({
  bronId: 'synthetisch',
  passage: 'Synthetische passage',
  titel: 'Synthetische titel',
  uitgever: 'Synthetische uitgever',
  url: 'https://example.org/test',
  geraadpleegd: '2026-12-01',
  claimInBronGecontroleerd: true,
});
const review = (soort: 'redactioneel' | 'medisch' | 'gebruikers') => ({
  soort,
  naam: `Synthetische beoordelaar ${soort}`,
  rol: 'Synthetische rol',
  datum: '2026-12-02',
  scope: 'Synthetische scope',
  uitkomst: 'akkoord' as const,
  referentie: 'https://github.com/example/example/issues/1',
  toestemmingVastgelegd: true,
});
const complete = (): EditorialRecord => ({
  ...blank(),
  versie: '1',
  laatstGewijzigd: '2026-12-01',
  volgendeReviewUiterlijk: '2027-12-01',
  opsteller: 'Synthetische schrijver',
  risicoklasse: 'hoog',
  vertrouwensniveau: 'N4',
  bronnen: [source()],
  reviews: [review('redactioneel'), review('medisch'), review('gebruikers')],
});

describe('voorbereidend redactioneel kwaliteitsbeleid', () => {
  it('laat N0 met onbekende metadata toe maar weigert publicatie zonder risico-inschatting', () => {
    expect(validateEditorialPolicy(blank(), asOf)).toEqual([]);
    expect(validateEditorialPolicy(blank(), asOf, true)).toContain(
      'risicoklasse is niet vastgesteld'
    );
  });
  it('vereist een bron voor N1 en voor publicatie van hoog risico', () => {
    const record = { ...blank(), vertrouwensniveau: 'N1' as const, risicoklasse: 'hoog' as const };
    expect(validateEditorialPolicy(record, asOf, true)).toContain('vanaf N1 is een bron vereist');
    expect(validateEditorialPolicy(record, asOf, true)).toContain('hoog risico vereist een bron');
  });
  it('accepteert een compleet synthetisch N4-record', () => {
    expect(validateEditorialPolicy(complete(), asOf, true)).toEqual([]);
  });
  it('controleert oplopende reviewvereisten en accepteert geen afwijzing als akkoord', () => {
    const record = complete();
    record.reviews = [review('redactioneel')];
    expect(validateEditorialPolicy(record, asOf)).toContain('N3 vereist medisch akkoord');
    expect(validateEditorialPolicy(record, asOf)).toContain(
      'N4 vereist vastgelegde gebruikerstest'
    );
    record.reviews[0].uitkomst = 'afgewezen';
    expect(validateEditorialPolicy(record, asOf)).toContain('N2 vereist redactioneel akkoord');
  });
  it('controleert bronmetadata, datums en URL zonder broninhoud te bevestigen', () => {
    const record = complete();
    record.bronnen = [{ ...source(), url: 'javascript:alert(1)', geraadpleegd: '2026-02-30' }];
    record.volgendeReviewUiterlijk = '2026-12-05';
    expect(validateEditorialPolicy(record, asOf)).toContain('bron mist controleerbare registratie');
    expect(validateEditorialPolicy(record, asOf)).toContain('reviewtermijn verlopen');
    expect(() => validateEditorialPolicy(record, '2026-02-30')).toThrow();
  });
  it('vereist onafhankelijkheid, toestemming, referentie en review na wijziging', () => {
    const record = complete();
    record.reviews[0] = { ...review('redactioneel'), naam: '  SYNTHETISCHE SCHRIJVER ' };
    record.reviews[1] = {
      ...review('medisch'),
      toestemmingVastgelegd: false,
      referentie: 'https://example.org',
    };
    record.reviews[2] = {
      ...review('gebruikers'),
      datum: '2026-11-30',
    };
    const errors = validateEditorialPolicy(record, asOf);
    expect(errors).toContain('tweede lezer moet een andere persoon zijn');
    expect(errors).toContain('review mist controleerbare registratie');
    expect(errors).toContain('review is ouder dan de geregistreerde wijziging');
  });
  it('heeft een versieerbaar schema met een expliciete recordstructuur', () => {
    expect(schema.$schema).toBe('https://json-schema.org/draft/2020-12/schema');
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required).toContain('vertrouwensniveau');
    expect(schema.required).toContain('risicoklasse');
    expect(schema.$defs.review.required).toContain('toestemmingVastgelegd');
  });
});
