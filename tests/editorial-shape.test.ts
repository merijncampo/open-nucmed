import { describe, expect, it } from 'vitest';
import recordSchema from '../src/data/editorial-record.schema.json';
import claimSchema from '../src/data/editorial-claim.schema.json';
import {
  CLAIM_SHAPE,
  RECORD_SHAPE,
  SOURCE_SHAPE,
  REVIEW_SHAPE,
  CHANGE_SHAPE,
  REFERENCE_SHAPE,
  validateClaimShape,
  validateRecordShape,
} from '../src/lib/editorial-shape';
import { assessEditorialClaims } from '../src/lib/editorial-claims';
import { buildEditorialInventory } from '../src/lib/editorial-inventory';
import type { EditorialRecord } from '../src/lib/editorial-quality';
import type { EditorialClaim } from '../src/lib/editorial-claims';

// Synthetic metadata only. Structural acceptance is not evidence of review.
const record = () => ({
  id: 'onderzoek:test',
  titel: 'synthetisch',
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
const claim = () => ({
  id: 'synthetisch',
  inhoudId: 'onderzoek:test',
  locatie: '/title',
  tekst: 'synthetisch',
  risico: 'onbekend',
  risicoOnderbouwing: 'synthetisch',
  verwijzingen: [],
});

type Shape = { [key: string]: 'string' | 'string|null' | 'boolean' | { list: Shape } };
type SchemaObject = {
  required: string[];
  properties: Record<string, Record<string, unknown>>;
  additionalProperties: boolean;
};
function compareFields(shape: Shape, schema: SchemaObject) {
  const fields = Object.keys(shape).sort();
  expect(Object.keys(schema.properties).sort()).toEqual(fields);
  expect([...schema.required].sort()).toEqual(fields);
  expect(schema.additionalProperties).toBe(false);
  for (const [key, type] of Object.entries(shape)) {
    const prop = schema.properties[key];
    if (typeof type === 'object') expect(prop.type, key).toBe('array');
    else if (type === 'string|null') expect(prop.type, key).toEqual(['string', 'null']);
    else if (type === 'boolean') expect(prop.const, key).toBe(true);
    else
      expect(
        prop.type === 'string' ||
          (Array.isArray(prop.enum) && prop.enum.every((value) => typeof value === 'string')),
        key
      ).toBe(true);
  }
}

describe('voorbereidende structuurcontrole', () => {
  it('controleert aanwezigheid en typen zonder semantische of medische goedkeuring', () => {
    expect(validateRecordShape(record())).toEqual([]);
    expect(validateClaimShape(claim())).toEqual([]);
    expect(validateClaimShape({ ...claim(), risico: 'niet-bestaand' })).toEqual([]);
    expect(validateRecordShape({ ...record(), id: null })).toContain('record.id: verwacht string');
    expect(validateRecordShape({ ...record(), versie: 4 })).toContain(
      'record.versie: verwacht string|null'
    );
    expect(validateRecordShape({ ...record(), bronnen: 'niet-een-lijst' })).toContain(
      'record.bronnen: verwacht een lijst'
    );
  });
  it('weigert ontbrekende en onbekende velden zonder waarden in foutmeldingen op te nemen', () => {
    const { titel: _titel, ...missing } = record();
    expect(validateRecordShape(missing)).toContain('record.titel: ontbreekt');
    const errors = validateClaimShape({ ...claim(), geheim: 'niet-in-log' });
    expect(errors).toContain('claim: onbekende velden');
    expect(JSON.stringify(errors)).not.toContain('niet-in-log');
  });
  it('controleert geneste objecten, booleans, schaarse arrays en niet-gewone objecten', () => {
    expect(validateRecordShape({ ...record(), bronnen: [null] })).toContain(
      'record.bronnen[0]: verwacht een object'
    );
    expect(
      validateClaimShape({
        ...claim(),
        verwijzingen: [{ bronId: 'x', passage: 'x', gecontroleerd: 'ja' }],
      })
    ).toContain('claim.verwijzingen[0].gecontroleerd: verwacht boolean');
    expect(validateClaimShape({ ...claim(), verwijzingen: new Array(1) })).toContain(
      'claim.verwijzingen[0]: verwacht een object'
    );
    expect(validateRecordShape(new Date())).toContain('record: verwacht een object');
  });
  it('laat rapporten met misvormde data veilig falen voordat beleid wordt toegepast', () => {
    const invalidRecord = { ...record(), opsteller: 42 } as unknown as EditorialRecord;
    expect(() => buildEditorialInventory([], [], [], [invalidRecord], '2026-12-06')).toThrow(
      'Ongeldige recordstructuur'
    );
    expect(() => assessEditorialClaims([], [invalidRecord], new Map(), '2026-12-06')).toThrow(
      'Ongeldige recordstructuur'
    );
    const invalidClaim = { ...claim(), verwijzingen: [null] } as unknown as EditorialClaim;
    expect(() => assessEditorialClaims([invalidClaim], [], new Map(), '2026-12-06')).toThrow(
      'Ongeldige claimstructuur'
    );
  });
  it('vergelijkt velden en basistypen van beide schema’s met de structuurcontracten', () => {
    compareFields(RECORD_SHAPE, recordSchema);
    compareFields(SOURCE_SHAPE, recordSchema.$defs.bron);
    compareFields(REVIEW_SHAPE, recordSchema.$defs.review);
    compareFields(CHANGE_SHAPE, recordSchema.$defs.wijziging);
    compareFields(CLAIM_SHAPE, claimSchema);
    compareFields(REFERENCE_SHAPE, claimSchema.properties.verwijzingen.items);
    expect(recordSchema.properties.bronnen.items.$ref).toBe('#/$defs/bron');
    expect(recordSchema.properties.reviews.items.$ref).toBe('#/$defs/review');
    expect(recordSchema.properties.changelog.items.$ref).toBe('#/$defs/wijziging');
  });
  it('beschrijft hogere niveaus met versie, datum en expliciet reviewakkoord', () => {
    const n2 = recordSchema.allOf[1].then.properties;
    expect(n2.versie?.type).toBe('string');
    expect(n2.laatstGewijzigd?.format).toBe('date');
    for (const index of [1, 2, 3]) {
      const contains = recordSchema.allOf[index].then.properties.reviews?.contains;
      expect(contains?.required).toContain('uitkomst');
      expect(contains?.properties.uitkomst.const).toBe('akkoord');
    }
  });
});
