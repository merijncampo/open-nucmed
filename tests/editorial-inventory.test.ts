import { describe, expect, it } from 'vitest';
import { ACADEMY_MODULES } from '../src/content/academy';
import { EDITORIAL_RECORDS } from '../src/content/editorial-records';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { buildEditorialInventory } from '../src/lib/editorial-inventory';
import type { EditorialRecord } from '../src/lib/editorial-quality';

const date = '2026-12-06';
const record = (): EditorialRecord => ({
  id: `onderzoek:${PROCEDURES[0].slug}`,
  titel: PROCEDURES[0].title,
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

describe('inventaris en voorlopige reviewwachtrij', () => {
  it('telt dynamisch per inhoudstype en maakt N0 niet gelijk aan onbeoordeeld', () => {
    const report = buildEditorialInventory(
      PROCEDURES,
      THERAPIES,
      ACADEMY_MODULES,
      EDITORIAL_RECORDS,
      date
    );
    expect(report.aantallen.soorten).toEqual({
      onderzoek: PROCEDURES.length,
      behandeling: THERAPIES.length,
      les: ACADEMY_MODULES.reduce((n, module) => n + module.lessons.length, 0),
    });
    expect(report.aantallen.totaal).toBe(report.wachtrij.length);
    expect(report.toelichting).toContain('geen bewijs');
    expect(report.toelichting).toContain('afwezigheid van eerdere review');
    expect(
      report.wachtrij.find((item) => item.type === 'behandeling')?.bestaandeBronnen
    ).toBeNull();
    expect(report.wachtrij.find((item) => item.type === 'les')?.bestaandeReview).toBeNull();
  });
  it('gebruikt werkelijke routes en aparte module-ids', () => {
    const module = ACADEMY_MODULES[0];
    const report = buildEditorialInventory(
      PROCEDURES.slice(0, 1),
      THERAPIES.slice(0, 1),
      [module],
      [],
      date
    );
    expect(report.wachtrij[0].pad).toBe(`/onderzoeken/${PROCEDURES[0].slug}`);
    expect(report.wachtrij[1].pad).toBe(`/therapie#therapy-${THERAPIES[0].slug}`);
    expect(report.wachtrij[2].pad).toBe(`/academie/${module.slug}/${module.lessons[0].slug}`);
    expect(report.wachtrij[2].id).toBe(`les:${module.slug}/${module.lessons[0].slug}`);
  });
  it('behoudt oudere metadata als indicatie zonder die om te zetten in hoger niveau', () => {
    const procedure = {
      ...PROCEDURES[0],
      editorial: {
        sources: [{ title: 'synthetisch', version: '1', url: 'https://example.org' }],
        review: { name: 'synthetisch', role: 'synthetisch', date: date },
      },
    };
    const item = buildEditorialInventory([procedure], [], [], [], date).wachtrij[0];
    expect(item.niveau).toBe('N0');
    expect(item.bestaandeBronnen).toBe(1);
    expect(item.bestaandeReview).toBe(true);
    expect(item.aandachtspunten).toContain('geen record in het nieuwe model');
    expect(JSON.stringify(item)).not.toContain('synthetisch');
  });
  it('markeert ongeldige records en onbekend of ongedekt risico, zonder vals akkoord', () => {
    const invalid = {
      ...record(),
      vertrouwensniveau: 'N1' as const,
      risicoklasse: 'hoog' as const,
    };
    const report = buildEditorialInventory([PROCEDURES[0]], [], [], [invalid], date);
    expect(report.aantallen.niveaus.ongeldig).toBe(1);
    expect(report.wachtrij[0].aandachtspunten).toContain('hoog risico zonder geregistreerde bron');
    expect(report.wachtrij[0].aandachtspunten).toContain('brondekking per claim niet vastgesteld');
  });
  it('weigert dubbele of losgeraakte gegevens en ongeldige peildatums', () => {
    expect(() => buildEditorialInventory([PROCEDURES[0], PROCEDURES[0]], [], [], [], date)).toThrow(
      'Dubbele inhouds-id'
    );
    expect(() =>
      buildEditorialInventory([PROCEDURES[0]], [], [], [record(), record()], date)
    ).toThrow('Dubbel redactioneel record');
    expect(() => buildEditorialInventory([], [], [], [record()], date)).toThrow('zonder inhoud');
    expect(() => buildEditorialInventory([], [], [], [], '2026-02-30')).toThrow('asOf');
  });
});
