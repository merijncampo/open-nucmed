/**
 * Proposed editorial record and policy checks. NOT connected to publication yet.
 * These checks can detect missing evidence, not prove a review or source is real.
 */
export type TrustLevel = 'N0' | 'N1' | 'N2' | 'N3' | 'N4';
export type RiskClass = 'onbekend' | 'laag' | 'hoog';

export interface EditorialSource {
  bronId: string;
  passage: string;
  titel: string;
  uitgever: string;
  url: string;
  geraadpleegd: string;
  claimInBronGecontroleerd: boolean;
}
export interface EditorialReview {
  soort: 'redactioneel' | 'medisch' | 'gebruikers';
  naam: string;
  rol: string;
  datum: string;
  scope: string;
  uitkomst: 'akkoord' | 'wijzigingen-nodig' | 'afgewezen';
  referentie: string;
  toestemmingVastgelegd: boolean;
}
export interface EditorialChange {
  datum: string;
  omschrijving: string;
  referentie: string;
}
export interface EditorialRecord {
  id: string;
  titel: string;
  versie: string | null;
  laatstGewijzigd: string | null;
  volgendeReviewUiterlijk: string | null;
  vertrouwensniveau: TrustLevel;
  risicoklasse: RiskClass;
  opsteller: string | null;
  bronnen: EditorialSource[];
  reviews: EditorialReview[];
  changelog: EditorialChange[];
}

const level = ['N0', 'N1', 'N2', 'N3', 'N4'] as const;
const nonempty = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;
const validDate = (date: unknown): date is string => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
};
const https = (value: unknown) => {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
};
const issueOrPr = (value: unknown) =>
  typeof value === 'string' &&
  /^https:\/\/github\.com\/[^/?#]+\/[^/?#]+\/(issues|pull)\/[1-9]\d*$/.test(value);

/**
 * Validate a typed record's semantic rules against an explicit UTC date.
 * Structural JSON Schema validation is a separate future integration; do not
 * interpret this function as proof that external data passed the schema.
 * `publication` additionally refuses unclassified and unsourced high risk.
 */
export function validateEditorialPolicy(
  record: EditorialRecord,
  asOf: string,
  publication = false
): string[] {
  if (!validDate(asOf)) throw new Error('asOf moet een geldige datum zijn (JJJJ-MM-DD)');
  const errors: string[] = [];
  if (!nonempty(record.id) || !nonempty(record.titel)) errors.push('id en titel zijn verplicht');
  const rank = level.indexOf(record.vertrouwensniveau);
  if (rank < 0) errors.push('onbekend vertrouwensniveau');
  if (!['onbekend', 'laag', 'hoog'].includes(record.risicoklasse))
    errors.push('onbekende risicoklasse');
  if (record.versie !== null && !nonempty(record.versie)) errors.push('ongeldige versie');
  if (record.opsteller !== null && !nonempty(record.opsteller)) errors.push('ongeldige opsteller');
  if (
    record.laatstGewijzigd !== null &&
    (!validDate(record.laatstGewijzigd) || record.laatstGewijzigd > asOf)
  )
    errors.push('ongeldige wijzigingsdatum');
  if (record.volgendeReviewUiterlijk !== null && !validDate(record.volgendeReviewUiterlijk))
    errors.push('ongeldige volgende reviewdatum');
  if (
    record.volgendeReviewUiterlijk !== null &&
    validDate(record.volgendeReviewUiterlijk) &&
    record.volgendeReviewUiterlijk < asOf
  )
    errors.push('reviewtermijn verlopen');
  if (
    rank >= 2 &&
    (!nonempty(record.versie) ||
      !validDate(record.laatstGewijzigd) ||
      !validDate(record.volgendeReviewUiterlijk) ||
      !nonempty(record.opsteller))
  )
    errors.push(
      'vanaf N2 zijn versie, wijzigingsdatum, volgende reviewdatum en opsteller verplicht'
    );
  if (
    !Array.isArray(record.bronnen) ||
    !Array.isArray(record.reviews) ||
    !Array.isArray(record.changelog)
  )
    return [...errors, 'bronnen, reviews en changelog moeten lijsten zijn'];

  const sourceIds = new Set<string>();
  for (const source of record.bronnen) {
    if (
      !source ||
      !nonempty(source.bronId) ||
      !nonempty(source.passage) ||
      !nonempty(source.titel) ||
      !nonempty(source.uitgever) ||
      !https(source.url) ||
      !validDate(source.geraadpleegd) ||
      source.geraadpleegd > asOf ||
      source.claimInBronGecontroleerd !== true
    )
      errors.push('bron mist controleerbare registratie');
    if (source && nonempty(source.bronId)) {
      if (sourceIds.has(source.bronId)) errors.push('dubbele bronId');
      sourceIds.add(source.bronId);
    }
  }
  if (rank >= 1 && record.bronnen.length === 0) errors.push('vanaf N1 is een bron vereist');
  const approvedKinds = new Set<EditorialReview['soort']>();
  for (const review of record.reviews) {
    if (
      !review ||
      !['redactioneel', 'medisch', 'gebruikers'].includes(review.soort) ||
      !nonempty(review.naam) ||
      !nonempty(review.rol) ||
      !nonempty(review.scope) ||
      !validDate(review.datum) ||
      review.datum > asOf ||
      !issueOrPr(review.referentie) ||
      review.toestemmingVastgelegd !== true ||
      !['akkoord', 'wijzigingen-nodig', 'afgewezen'].includes(review.uitkomst)
    ) {
      errors.push('review mist controleerbare registratie');
      continue;
    }
    if (record.laatstGewijzigd && review.datum < record.laatstGewijzigd)
      errors.push('review is ouder dan de geregistreerde wijziging');
    if (
      review.soort === 'redactioneel' &&
      review.naam.trim().toLocaleLowerCase('nl') ===
        record.opsteller?.trim().toLocaleLowerCase('nl')
    )
      errors.push('tweede lezer moet een andere persoon zijn');
    if (review.uitkomst === 'akkoord') approvedKinds.add(review.soort);
  }
  if (rank >= 2 && !approvedKinds.has('redactioneel'))
    errors.push('N2 vereist redactioneel akkoord');
  if (rank >= 3 && !approvedKinds.has('medisch')) errors.push('N3 vereist medisch akkoord');
  if (rank >= 4 && !approvedKinds.has('gebruikers'))
    errors.push('N4 vereist vastgelegde gebruikerstest');
  for (const change of record.changelog) {
    if (
      !change ||
      !validDate(change.datum) ||
      change.datum > asOf ||
      !nonempty(change.omschrijving) ||
      !issueOrPr(change.referentie)
    )
      errors.push('ongeldige changelog');
  }
  if (publication && record.risicoklasse === 'onbekend')
    errors.push('risicoklasse is niet vastgesteld');
  if (publication && record.risicoklasse === 'hoog' && !record.bronnen.length)
    errors.push('hoog risico vereist een bron');
  return errors;
}
