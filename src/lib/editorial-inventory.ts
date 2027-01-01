import type { AcademyModule, Procedure, Therapy } from './types';
import { validateRecordShape } from './editorial-shape';
import {
  validateEditorialPolicy,
  type EditorialRecord,
  type RiskClass,
  type TrustLevel,
} from './editorial-quality';

type Kind = 'onderzoek' | 'behandeling' | 'les';
type InventoryItem = {
  id: string;
  type: Kind;
  titel: string;
  pad: string;
  bestaandeBronnen: number | null;
  bestaandeReview: boolean | null;
};
export type QualityQueueItem = InventoryItem & {
  niveau: TrustLevel | 'ongeldig';
  risico: RiskClass;
  recordVastgelegd: boolean;
  aandachtspunten: string[];
};

/**
 * Inventory of content items, not a finding of medical accuracy. Treatments
 * share one actual page; lessons have module-scoped slugs. No reviewer names,
 * source contents or other personal details are copied into this report.
 */
export function buildEditorialInventory(
  procedures: Procedure[],
  therapies: Therapy[],
  modules: AcademyModule[],
  records: EditorialRecord[],
  asOf: string
) {
  const items: InventoryItem[] = [
    ...procedures.map((p) => ({
      id: `onderzoek:${p.slug}`,
      type: 'onderzoek' as const,
      titel: p.title,
      pad: `/onderzoeken/${encodeURIComponent(p.slug)}`,
      bestaandeBronnen: p.editorial?.sources?.length ?? 0,
      bestaandeReview: Boolean(p.editorial?.review),
    })),
    ...therapies.map((t) => ({
      id: `behandeling:${t.slug}`,
      type: 'behandeling' as const,
      titel: t.title,
      pad: `/therapie#therapy-${encodeURIComponent(t.slug)}`,
      bestaandeBronnen: null,
      bestaandeReview: null,
    })),
    ...modules.flatMap((m) =>
      m.lessons.map((lesson) => ({
        id: `les:${m.slug}/${lesson.slug}`,
        type: 'les' as const,
        titel: lesson.title,
        pad: `/academie/${encodeURIComponent(m.slug)}/${encodeURIComponent(lesson.slug)}`,
        bestaandeBronnen: null,
        bestaandeReview: null,
      }))
    ),
  ];
  const ids = new Set<string>();
  for (const item of items) {
    if (ids.has(item.id)) throw new Error(`Dubbele inhouds-id: ${item.id}`);
    ids.add(item.id);
  }
  const byId = new Map<string, EditorialRecord>();
  if (!Array.isArray(records)) throw new Error('Redactionele records moeten een lijst zijn');
  for (const record of records) {
    const shapeErrors = validateRecordShape(record);
    if (shapeErrors.length) throw new Error(`Ongeldige recordstructuur: ${shapeErrors.join('; ')}`);
    if (!ids.has(record.id)) throw new Error(`Redactioneel record zonder inhoud: ${record.id}`);
    if (byId.has(record.id)) throw new Error(`Dubbel redactioneel record: ${record.id}`);
    byId.set(record.id, record);
  }
  // Even an empty inventory must reject a malformed evaluation date.
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(asOf) ||
    Number.isNaN(Date.parse(`${asOf}T00:00:00Z`)) ||
    new Date(`${asOf}T00:00:00Z`).toISOString().slice(0, 10) !== asOf
  )
    throw new Error('asOf moet een geldige datum zijn (JJJJ-MM-DD)');
  const queue: QualityQueueItem[] = items.map((item) => {
    const record = byId.get(item.id);
    const attention: string[] = [];
    if (!record) attention.push('geen record in het nieuwe model');
    const errors = record ? validateEditorialPolicy(record, asOf) : [];
    if (record && record.titel !== item.titel) errors.push('recordtitel wijkt af van inhoud');
    if (errors.length) attention.push(...errors);
    const risico: RiskClass =
      record && ['laag', 'hoog'].includes(record.risicoklasse) ? record.risicoklasse : 'onbekend';
    if (risico === 'onbekend') attention.push('risico niet vastgesteld');
    if (risico === 'hoog' && (!record || !Array.isArray(record.bronnen) || !record.bronnen.length))
      attention.push('hoog risico zonder geregistreerde bron');
    attention.push('brondekking per claim niet vastgesteld');
    return {
      ...item,
      niveau: record ? (errors.length ? 'ongeldig' : record.vertrouwensniveau) : 'N0',
      risico,
      recordVastgelegd: Boolean(record),
      aandachtspunten: attention,
    };
  });
  const levels: Record<TrustLevel | 'ongeldig', number> = {
    N0: 0,
    N1: 0,
    N2: 0,
    N3: 0,
    N4: 0,
    ongeldig: 0,
  };
  const risks: Record<RiskClass, number> = { onbekend: 0, laag: 0, hoog: 0 };
  const kinds: Record<Kind, number> = { onderzoek: 0, behandeling: 0, les: 0 };
  for (const item of queue) {
    levels[item.niveau]++;
    risks[item.risico]++;
    kinds[item.type]++;
  }
  return {
    peildatum: asOf,
    toelichting:
      'Voorlopige inventaris, geen bewijs van medische juistheid of afwezigheid van eerdere review; schema en brondekking per claim zijn niet gecontroleerd.',
    aantallen: {
      totaal: queue.length,
      soorten: kinds,
      niveaus: levels,
      risicos: risks,
      zonderRecord: queue.filter((item) => !item.recordVastgelegd).length,
    },
    wachtrij: queue,
  };
}
