import { describe, expect, it } from 'vitest';
import { ACADEMY_MODULES } from '../src/content/academy';
import { EDITORIAL_CLAIMS } from '../src/content/editorial-claims';
import { EDITORIAL_RECORDS } from '../src/content/editorial-records';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { assessEditorialClaims } from '../src/lib/editorial-claims';
import { editorialContentIndex } from '../src/lib/editorial-content-index';
import { buildEditorialInventory } from '../src/lib/editorial-inventory';

const asOf = '2026-12-06';
describe('vastgelegde bronkoppeling', () => {
  it('koppelt de bron aan het exacte bestaande fragment en laat het risico open', () => {
    const result = assessEditorialClaims(
      EDITORIAL_CLAIMS,
      EDITORIAL_RECORDS,
      editorialContentIndex(PROCEDURES, THERAPIES, ACADEMY_MODULES),
      asOf
    );
    const claim = result.resultaten.find(
      (item) => item.id === 'tc99m-halveringstijd-les-verval-en-activiteit'
    );
    expect(claim?.problemen).toEqual(['claimrisico niet vastgesteld']);
    const record = EDITORIAL_RECORDS.find(
      (item) => item.id === 'les:stralingsfysica/verval-en-activiteit'
    );
    expect(record?.reviews).toEqual([]);
    expect(record?.vertrouwensniveau).toBe('N1');
    expect(record?.risicoklasse).toBe('onbekend');
  });
  it('meldt geen paginadekking of review als gevolg van een enkele bron', () => {
    const report = buildEditorialInventory(
      PROCEDURES,
      THERAPIES,
      ACADEMY_MODULES,
      EDITORIAL_RECORDS,
      asOf
    );
    const item = report.wachtrij.find(
      (row) => row.id === 'les:stralingsfysica/verval-en-activiteit'
    );
    expect(item?.aandachtspunten).toContain('risico niet vastgesteld');
    expect(item?.aandachtspunten).toContain('brondekking per claim niet vastgesteld');
    expect(item?.niveau).toBe('N1');
  });
});
