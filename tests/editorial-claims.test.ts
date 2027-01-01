import { describe, expect, it } from 'vitest';
import schema from '../src/data/editorial-claim.schema.json';
import { assessEditorialClaims, type EditorialClaim } from '../src/lib/editorial-claims';
import type { EditorialRecord } from '../src/lib/editorial-quality';

// Synthetic fixtures only: no medical facts, real people, or verified sources.
const asOf = '2026-12-06';
const record = (): EditorialRecord => ({
  id: 'onderzoek:test',
  titel: 'Synthetische inhoud',
  versie: null,
  laatstGewijzigd: null,
  volgendeReviewUiterlijk: null,
  vertrouwensniveau: 'N0',
  risicoklasse: 'hoog',
  opsteller: null,
  reviews: [],
  changelog: [],
  bronnen: [
    {
      bronId: 'bron-test',
      titel: 'Synthetische titel',
      uitgever: 'Synthetische uitgever',
      url: 'https://example.org/test',
      passage: 'Synthetische bronpassage',
      geraadpleegd: '2026-12-01',
      claimInBronGecontroleerd: true,
    },
  ],
});
const claim = (): EditorialClaim => ({
  id: 'claim-test',
  inhoudId: 'onderzoek:test',
  locatie: '/preparation/0',
  tekst: 'Synthetische tekst',
  risico: 'hoog',
  risicoOnderbouwing: 'Synthetische onderbouwing',
  verwijzingen: [{ bronId: 'bron-test', passage: 'Synthetische bronpassage', gecontroleerd: true }],
});
const contents = () =>
  new Map<string, unknown>([
    [
      'onderzoek:test',
      {
        title: 'Synthetische inhoud',
        preparation: ['Synthetische tekst op een locatie.'],
        dose: { mSv: 3.2 },
        editorial: { sources: [{ title: 'synthetisch' }] },
      },
    ],
  ]);
const check = (c: EditorialClaim, r = record(), data = contents()) =>
  assessEditorialClaims([c], [r], data, asOf).resultaten[0].problemen;

describe('claimgerichte inventaris: synthetische fixtures', () => {
  it('koppelt een exact tekstfragment en bronpassage aan het juiste record', () => {
    expect(check(claim())).toEqual([]);
    const report = assessEditorialClaims([claim()], [record()], contents(), asOf);
    expect(report.toelichting).toContain('volledigheid en medische juistheid zijn onbekend');
    expect(JSON.stringify(report)).not.toContain('Synthetische bronpassage');
  });
  it('detecteert vervallen, ambigue, onjuiste en niet-toegestane locaties', () => {
    expect(check({ ...claim(), tekst: 'ander fragment' })).toContain(
      'claimtekst komt niet meer voor op deze locatie'
    );
    expect(
      check({ ...claim(), locatie: '/editorial/sources/0/title', tekst: 'synthetisch' })
    ).toContain('tekst of tekstlocatie ontbreekt');
    expect(check({ ...claim(), locatie: '/__proto__/title' })).toContain(
      'tekst of tekstlocatie ontbreekt'
    );
    expect(check({ ...claim(), locatie: '/preparation/00' })).toContain(
      'tekst of tekstlocatie ontbreekt'
    );
    const repeated = new Map<string, unknown>([
      ['onderzoek:test', { preparation: ['Synthetische tekst. Synthetische tekst.'] }],
    ]);
    expect(check(claim(), record(), repeated)).toContain(
      'claimtekst is niet uniek op deze locatie'
    );
  });
  it('controleert exacte numerieke waarden zonder gedeeltelijke matches', () => {
    expect(check({ ...claim(), locatie: '/dose/mSv', tekst: '3.2' })).toEqual([]);
    expect(check({ ...claim(), locatie: '/dose/mSv', tekst: '3' })).toContain(
      'claimtekst komt niet meer voor op deze locatie'
    );
  });
  it('vereist per hoogrisicoclaim een geldige koppeling en passage', () => {
    expect(check({ ...claim(), verwijzingen: [] })).toContain(
      'hoogrisicoclaim mist bronverwijzing'
    );
    expect(
      check({
        ...claim(),
        verwijzingen: [{ bronId: 'onbekend', passage: 'synthetisch', gecontroleerd: true }],
      })
    ).toContain('bronverwijzing niet in gekoppeld record');
    expect(
      check({
        ...claim(),
        verwijzingen: [{ bronId: 'bron-test', passage: '', gecontroleerd: false }],
      })
    ).toContain('bronverwijzing mist gecontroleerde passage');
    expect(
      check({ ...claim(), verwijzingen: [claim().verwijzingen[0], claim().verwijzingen[0]] })
    ).toContain('dubbele bronverwijzing');
  });
  it('weigert inconsistent of onbekend risico en ongeldige bronmetadata', () => {
    expect(check(claim(), { ...record(), risicoklasse: 'laag' })).toContain(
      'hoogrisicoclaim op inhoud met laag risico'
    );
    expect(check(claim(), { ...record(), titel: 'Verouderde titel' })).toContain(
      'recordtitel wijkt af van inhoud'
    );
    expect(check({ ...claim(), risico: 'onbekend' })).toContain('claimrisico niet vastgesteld');
    const invalid = record();
    invalid.bronnen[0].claimInBronGecontroleerd = false;
    expect(check(claim(), invalid)).toContain('record: bron mist controleerbare registratie');
  });
  it('signaleert een ontbrekend record en ontbrekende inhoud, dubbele ids en foute peildatum', () => {
    const missing = assessEditorialClaims([claim()], [], new Map(), asOf).resultaten[0].problemen;
    expect(missing).toContain('geen gekoppeld redactioneel record');
    expect(missing).toContain('inhouds-id bestaat niet');
    expect(() => assessEditorialClaims([claim(), claim()], [record()], contents(), asOf)).toThrow(
      'Dubbele claim-id'
    );
    expect(() => assessEditorialClaims([], [], new Map(), '2026-02-30')).toThrow('asOf');
    expect(() => assessEditorialClaims([], [record()], new Map(), asOf)).toThrow('zonder inhoud');
  });
  it('heeft een expliciet structureel schema dat nog niet runtime wordt toegepast', () => {
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required).toContain('locatie');
    expect(schema.required).toContain('verwijzingen');
  });
});
