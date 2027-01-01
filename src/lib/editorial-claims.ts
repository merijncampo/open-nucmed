import { validateEditorialPolicy, type EditorialRecord, type RiskClass } from './editorial-quality';
import { validateClaimShape, validateRecordShape } from './editorial-shape';

/** Data describing editorial work, not evidence that the work actually occurred. */
export interface EditorialClaim {
  id: string;
  inhoudId: string;
  locatie: string;
  tekst: string;
  risico: RiskClass;
  risicoOnderbouwing: string;
  verwijzingen: { bronId: string; passage: string; gecontroleerd: boolean }[];
}

const text = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

// Only content-bearing fields, not IDs, editorial metadata or object internals.
export function isContentLocation(id: unknown, pointer: unknown): boolean {
  if (typeof id !== 'string' || typeof pointer !== 'string') return false;
  if (id.startsWith('onderzoek:'))
    return /^\/(title|subtitle|tracer|radionuclide|activity|uptake|duration|purpose|caveat|dose\/(mSv|note)|visit\/note|(indications|preparation|during|after|patientNotes)\/(0|[1-9]\d*))$/.test(
      pointer
    );
  if (id.startsWith('behandeling:'))
    return /^\/(title|subtitle|product|radionuclide|intent|route|admission|mechanism|(indications|safetyRules|sideEffects|followUp)\/(0|[1-9]\d*))$/.test(
      pointer
    );
  if (id.startsWith('les:'))
    return /^\/(title|goal|keyPoint|paragraphs\/(0|[1-9]\d*)|check\/(question|explanation|options\/(0|[1-9]\d*)))$/.test(
      pointer
    );
  return false;
}

/** Resolve a JSON pointer through own properties only, without prototype access. */
function resolvePointer(value: unknown, pointer: unknown): unknown {
  if (typeof pointer !== 'string' || !pointer.startsWith('/') || pointer.length < 2)
    return undefined;
  let current = value;
  for (const token of pointer.slice(1).split('/')) {
    if (/~(?![01])/.test(token)) return undefined;
    const part = token.replace(/~1/g, '/').replace(/~0/g, '~');
    if (['__proto__', 'prototype', 'constructor'].includes(part)) return undefined;
    if (current === null || typeof current !== 'object') return undefined;
    if (Array.isArray(current) && !/^(0|[1-9]\d*)$/.test(part)) return undefined;
    if (!Object.prototype.hasOwnProperty.call(current, part)) return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Check registered claims only. It cannot discover omitted claims, verify
 * medical accuracy, validate the schema, or establish source authenticity.
 * A passing result must never be treated as full publication clearance.
 */
export function assessEditorialClaims(
  claims: EditorialClaim[],
  records: EditorialRecord[],
  contents: Map<string, unknown>,
  asOf: string
) {
  // Validate the date even if there are no registered claims.
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(asOf) ||
    Number.isNaN(Date.parse(`${asOf}T00:00:00Z`)) ||
    new Date(`${asOf}T00:00:00Z`).toISOString().slice(0, 10) !== asOf
  )
    throw new Error('asOf moet een geldige datum zijn (JJJJ-MM-DD)');
  if (!Array.isArray(records) || !Array.isArray(claims))
    throw new Error('Records en claims moeten lijsten zijn');
  const byId = new Map<string, EditorialRecord>();
  for (const record of records) {
    const shapeErrors = validateRecordShape(record);
    if (shapeErrors.length) throw new Error(`Ongeldige recordstructuur: ${shapeErrors.join('; ')}`);
    if (byId.has(record.id)) throw new Error(`Dubbel redactioneel record: ${record.id}`);
    if (!contents.has(record.id))
      throw new Error(`Redactioneel record zonder inhoud: ${record.id}`);
    byId.set(record.id, record);
  }
  const ids = new Set<string>();
  const resultaten = claims.map((claim) => {
    const shapeErrors = validateClaimShape(claim);
    if (shapeErrors.length) throw new Error(`Ongeldige claimstructuur: ${shapeErrors.join('; ')}`);
    if (!text(claim.id)) throw new Error('Claim-id ontbreekt');
    if (ids.has(claim.id)) throw new Error(`Dubbele claim-id: ${claim.id}`);
    ids.add(claim.id);
    const problemen: string[] = [];
    const record = byId.get(claim.inhoudId);
    if (!record) problemen.push('geen gekoppeld redactioneel record');
    if (!contents.has(claim.inhoudId)) problemen.push('inhouds-id bestaat niet');
    if (record)
      problemen.push(...validateEditorialPolicy(record, asOf).map((error) => `record: ${error}`));
    const content = contents.get(claim.inhoudId);
    if (
      record &&
      content !== null &&
      typeof content === 'object' &&
      Object.prototype.hasOwnProperty.call(content, 'title') &&
      (content as { title: unknown }).title !== record.titel
    )
      problemen.push('recordtitel wijkt af van inhoud');
    const field = isContentLocation(claim.inhoudId, claim.locatie)
      ? resolvePointer(contents.get(claim.inhoudId), claim.locatie)
      : undefined;
    if (
      !text(claim.tekst) ||
      (typeof field !== 'string' && !(typeof field === 'number' && Number.isFinite(field)))
    ) {
      problemen.push('tekst of tekstlocatie ontbreekt');
    } else if (typeof field === 'number') {
      if (claim.tekst !== String(field))
        problemen.push('claimtekst komt niet meer voor op deze locatie');
    } else {
      const first = field.indexOf(claim.tekst);
      if (first < 0) problemen.push('claimtekst komt niet meer voor op deze locatie');
      else if (field.indexOf(claim.tekst, first + 1) >= 0)
        problemen.push('claimtekst is niet uniek op deze locatie');
    }
    if (!['onbekend', 'laag', 'hoog'].includes(claim.risico))
      problemen.push('ongeldige risicoklasse');
    if (!text(claim.risicoOnderbouwing)) problemen.push('risico-onderbouwing ontbreekt');
    if (claim.risico === 'onbekend') problemen.push('claimrisico niet vastgesteld');
    if (record?.risicoklasse === 'laag' && claim.risico === 'hoog')
      problemen.push('hoogrisicoclaim op inhoud met laag risico');
    if (!Array.isArray(claim.verwijzingen)) {
      problemen.push('bronverwijzingen moeten een lijst zijn');
    } else {
      if (claim.risico === 'hoog' && claim.verwijzingen.length === 0)
        problemen.push('hoogrisicoclaim mist bronverwijzing');
      const sourceIds = new Set<string>();
      for (const link of claim.verwijzingen) {
        if (!link || !text(link.bronId) || !text(link.passage) || link.gecontroleerd !== true) {
          problemen.push('bronverwijzing mist gecontroleerde passage');
          continue;
        }
        if (sourceIds.has(link.bronId)) problemen.push('dubbele bronverwijzing');
        sourceIds.add(link.bronId);
        if (
          !record ||
          !Array.isArray(record.bronnen) ||
          !record.bronnen.some((source) => source?.bronId === link.bronId)
        )
          problemen.push('bronverwijzing niet in gekoppeld record');
      }
    }
    return { id: claim.id, inhoudId: claim.inhoudId, problemen };
  });
  return {
    peildatum: asOf,
    toelichting:
      'Alleen geregistreerde claims gecontroleerd; volledigheid en medische juistheid zijn onbekend. Een foutloos resultaat is geen publicatiegoedkeuring.',
    geregistreerdeClaims: claims.length,
    claimsMetProblemen: resultaten.filter((result) => result.problemen.length > 0).length,
    resultaten,
  };
}
