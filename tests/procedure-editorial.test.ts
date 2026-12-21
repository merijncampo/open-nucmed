import { describe, expect, it } from 'vitest';
import { validateProcedureEditorial } from '../src/lib/procedure-editorial';
import { PROCEDURES } from '../src/content/procedures';

describe('registratie bron en beoordeling', () => {
  it('laat ontbrekende gegevens expliciet onbekend en accepteert alleen complete registraties', () => {
    expect(validateProcedureEditorial(undefined)).toEqual([]);
    expect(
      validateProcedureEditorial({
        sources: [
          { title: 'Voorbeeldbron', version: 'versie 1', url: 'https://example.org/document' },
        ],
        review: { name: 'Voorbeeld', role: 'deskundige', date: '2020-01-01' },
      })
    ).toEqual([]);
  });
  it('signaleert onvolledige en onmogelijke metadata', () => {
    const errors = validateProcedureEditorial({
      sources: [{ title: '', version: '', url: 'javascript:alert(1)' }],
      review: { name: '', role: '', date: '2026-02-31' },
    });
    expect(errors.length).toBeGreaterThanOrEqual(4);
    expect(
      validateProcedureEditorial({ review: { name: 'X', role: 'Y', date: '2999-01-01' } }).length
    ).toBeGreaterThanOrEqual(2);
    expect(validateProcedureEditorial({ sources: [] })).toContain('lege bronnenlijst');
  });
  it('vindt geen ongeldige vastgelegde metadata bij onderzoeken', () => {
    for (const procedure of PROCEDURES)
      expect(validateProcedureEditorial(procedure.editorial), procedure.slug).toEqual([]);
  });
});
