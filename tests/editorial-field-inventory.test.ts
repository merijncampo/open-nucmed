import { describe, expect, it } from 'vitest';
import { ACADEMY_MODULES } from '../src/content/academy';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { editorialContentIndex } from '../src/lib/editorial-content-index';
import { buildFieldInventory } from '../src/lib/editorial-field-inventory';
import type { EditorialClaim } from '../src/lib/editorial-claims';

const asOf = '2026-12-06';
const syntheticClaim = (): EditorialClaim => ({
  id: 'claim-test',
  inhoudId: 'onderzoek:test',
  locatie: '/preparation/0',
  tekst: 'synthetisch',
  risico: 'onbekend',
  risicoOnderbouwing: 'synthetisch',
  verwijzingen: [],
});
const sample = () =>
  new Map<string, unknown>([
    [
      'onderzoek:test',
      {
        title: 'privé-testwaarde',
        preparation: ['synthetisch'],
        dose: { mSv: 3.2 },
        editorial: { sources: [{ title: 'verborgen waarde' }] },
      },
    ],
    ['behandeling:test', { safetyRules: ['voorbeeld'], slug: 'test' }],
    [
      'les:test/les',
      {
        paragraphs: ['voorbeeld'],
        check: { question: 'vraag', options: ['antwoord'], answer: 0, explanation: 'uitleg' },
      },
    ],
  ]);

describe('voorlopige inventaris van mogelijke inhoudsvelden', () => {
  it('vindt alleen toegestane velden zonder tekst of metadata uit te geven', () => {
    const report = buildFieldInventory(sample(), [], [], asOf);
    expect(report.velden).toContainEqual({
      inhoudId: 'onderzoek:test',
      locatie: '/dose/mSv',
      registraties: 0,
    });
    expect(report.velden).toContainEqual({
      inhoudId: 'behandeling:test',
      locatie: '/safetyRules/0',
      registraties: 0,
    });
    expect(report.velden).toContainEqual({
      inhoudId: 'les:test/les',
      locatie: '/check/options/0',
      registraties: 0,
    });
    expect(report.velden.some((item) => item.locatie.startsWith('/editorial'))).toBe(false);
    expect(report.velden.some((item) => item.locatie === '/check/answer')).toBe(false);
    expect(JSON.stringify(report)).not.toContain('privé-testwaarde');
    expect(JSON.stringify(report)).not.toContain('verborgen waarde');
    expect(report.toelichting).toContain('geen telling van claims of risico');
  });
  it('telt aanwezige registraties zonder die als geldig of dekkend te beschouwen', () => {
    const report = buildFieldInventory(sample(), [syntheticClaim()], [], asOf);
    expect(report.velden).toContainEqual({
      inhoudId: 'onderzoek:test',
      locatie: '/preparation/0',
      registraties: 1,
    });
    expect(report.aantallen.claimregistratiesMetProblemen).toBe(1);
    expect(report.toelichting).toContain('geen volledige dekking');
  });
  it('signaleert registraties buiten toegestane velden', () => {
    const report = buildFieldInventory(
      sample(),
      [{ ...syntheticClaim(), locatie: '/editorial' }],
      [],
      asOf
    );
    expect(report.aantallen.registratiesBuitenVelden).toBe(1);
    expect(report.aantallen.claimregistratiesMetProblemen).toBe(1);
  });
  it('weigert ongeldige peildatum, dubbele claims en onbekende inhoudstypen', () => {
    expect(() => buildFieldInventory(sample(), [], [], '2026-02-30')).toThrow('asOf');
    expect(() =>
      buildFieldInventory(sample(), [syntheticClaim(), syntheticClaim()], [], asOf)
    ).toThrow('Dubbele claim-id');
    expect(() => buildFieldInventory(new Map([['onbekend:test', {}]]), [], [], asOf)).toThrow(
      'Onbekend inhoudstype'
    );
  });
  it('bouwt de index uit bestaande data en weigert dubbele inhouds-id', () => {
    const index = editorialContentIndex(PROCEDURES, THERAPIES, ACADEMY_MODULES);
    const total =
      PROCEDURES.length +
      THERAPIES.length +
      ACADEMY_MODULES.reduce((n, module) => n + module.lessons.length, 0);
    expect(index.size).toBe(total);
    expect(() => editorialContentIndex([PROCEDURES[0], PROCEDURES[0]], [], [])).toThrow(
      'Dubbele inhouds-id'
    );
  });
});
