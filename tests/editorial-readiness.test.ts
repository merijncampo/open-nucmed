import { describe, expect, it } from 'vitest';
import { ACADEMY_MODULES } from '../src/content/academy';
import { EDITORIAL_CLAIMS } from '../src/content/editorial-claims';
import { EDITORIAL_RECORDS } from '../src/content/editorial-records';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { editorialContentIndex } from '../src/lib/editorial-content-index';
import { buildFieldInventory } from '../src/lib/editorial-field-inventory';
import { buildEditorialInventory } from '../src/lib/editorial-inventory';
import { editorialReadiness } from '../src/lib/editorial-readiness';

const asOf = '2026-12-06';
const getReports = () => ({
  inventory: buildEditorialInventory(
    PROCEDURES,
    THERAPIES,
    ACADEMY_MODULES,
    EDITORIAL_RECORDS,
    asOf
  ),
  fields: buildFieldInventory(
    editorialContentIndex(PROCEDURES, THERAPIES, ACADEMY_MODULES),
    EDITORIAL_CLAIMS,
    EDITORIAL_RECORDS,
    asOf
  ),
});

describe('conservatieve gereedheidsdiagnose', () => {
  it('geeft openstaande blokkades en houdt onbekend en hoog risico gescheiden', () => {
    const { inventory, fields } = getReports();
    const report = editorialReadiness(inventory, fields);
    expect(report.gereed).toBe(false);
    expect(report.blokkades.find((item) => item.code === 'ontbrekend-record')?.aantal).toBe(
      inventory.aantallen.zonderRecord
    );
    expect(report.blokkades.find((item) => item.code === 'onbekend-risico')?.aantal).toBe(
      inventory.aantallen.risicos.onbekend
    );
    expect(report.blokkades.find((item) => item.code === 'claimproblemen')?.aantal).toBe(
      fields.aantallen.claimregistratiesMetProblemen
    );
    expect(report.blokkades.some((item) => item.code === 'hoog-risico-zonder-bron')).toBe(false);
  });
  it('weigert lege inventarissen als bewijs van publicatiegereedheid', () => {
    const report = editorialReadiness(
      buildEditorialInventory([], [], [], [], asOf),
      buildFieldInventory(new Map(), [], [], asOf)
    );
    expect(report.gereed).toBe(false);
    expect(report.blokkades.map((item) => item.code)).toContain('claiminventaris-onbewezen');
    expect(report.blokkades.map((item) => item.code)).toContain('schema-validatie-ontbreekt');
  });
  it('weigert verscheidene peildatums en aantallen', () => {
    const { inventory, fields } = getReports();
    expect(() => editorialReadiness(inventory, { ...fields, peildatum: '2026-12-05' })).toThrow(
      'Peildatums'
    );
    expect(() =>
      editorialReadiness(inventory, {
        ...fields,
        aantallen: { ...fields.aantallen, inhoudsitems: 0 },
      })
    ).toThrow('verschillende inhoudsaantallen');
  });
});
