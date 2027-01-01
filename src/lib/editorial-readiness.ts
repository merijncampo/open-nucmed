import type { buildEditorialInventory } from './editorial-inventory';
import type { buildFieldInventory } from './editorial-field-inventory';

type Inventory = ReturnType<typeof buildEditorialInventory>;
type Fields = ReturnType<typeof buildFieldInventory>;

/**
 * Conservative diagnostics, not a publication approval. The current model has
 * no auditable completeness attestation or JSON Schema validator; those two
 * blockers are unconditional until a future implementation addresses them.
 */
export function editorialReadiness(inventory: Inventory, fields: Fields) {
  if (inventory.peildatum !== fields.peildatum) throw new Error('Peildatums komen niet overeen');
  if (inventory.aantallen.totaal !== fields.aantallen.inhoudsitems)
    throw new Error('Inventarissen hebben verschillende inhoudsaantallen');
  const blockers: { code: string; aantal: number | null; omschrijving: string }[] = [];
  const add = (code: string, aantal: number, omschrijving: string) => {
    if (aantal > 0) blockers.push({ code, aantal, omschrijving });
  };
  add(
    'ontbrekend-record',
    inventory.aantallen.zonderRecord,
    'Inhoudsitems zonder record in het nieuwe model'
  );
  add(
    'onbekend-risico',
    inventory.aantallen.risicos.onbekend,
    'Inhoudsitems zonder vastgestelde risicoklasse'
  );
  add('ongeldig-record', inventory.aantallen.niveaus.ongeldig, 'Records met beleidsfouten');
  add(
    'hoog-risico-zonder-bron',
    inventory.wachtrij.filter((item) =>
      item.aandachtspunten.includes('hoog risico zonder geregistreerde bron')
    ).length,
    'Hoogrisico-inhoud zonder geregistreerde bron'
  );
  add(
    'claimproblemen',
    fields.aantallen.claimregistratiesMetProblemen,
    'Geregistreerde claims met openstaande problemen'
  );
  add(
    'losse-claim',
    fields.aantallen.registratiesBuitenVelden,
    'Claimregistraties buiten geselecteerde inhoudsvelden'
  );
  blockers.push({
    code: 'claiminventaris-onbewezen',
    aantal: null,
    omschrijving: 'Volledigheid van de claiminventaris is nog niet aantoonbaar',
  });
  blockers.push({
    code: 'schema-validatie-ontbreekt',
    aantal: null,
    omschrijving: 'Volledige JSON Schema-validatie is nog niet aangesloten',
  });
  return {
    peildatum: inventory.peildatum,
    gereed: false as const,
    toelichting:
      'Diagnostische controle; geen medische goedkeuring en geen vervanging voor een publicatiegate. Aantallen kunnen overlappen.',
    blokkades: blockers,
  };
}
