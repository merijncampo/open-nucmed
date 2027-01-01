import type { EditorialClaim } from './editorial-claims';
import type {
  EditorialChange,
  EditorialRecord,
  EditorialReview,
  EditorialSource,
} from './editorial-quality';

/**
 * Shape guard for the local typed registry only, not a JSON Schema validator.
 * Semantic policy (including dates and valid values) is evaluated separately.
 */
type FieldShape<T> = null extends T
  ? Exclude<T, null> extends string
    ? 'string|null'
    : never
  : T extends string
    ? 'string'
    : T extends boolean
      ? 'boolean'
      : T extends Array<infer Item>
        ? { list: ObjectShape<Item> }
        : never;
type ObjectShape<T> = { [Key in keyof T]-?: FieldShape<T[Key]> };
type Shape = { [key: string]: 'string' | 'string|null' | 'boolean' | { list: Shape } };

export const SOURCE_SHAPE = {
  bronId: 'string',
  passage: 'string',
  titel: 'string',
  uitgever: 'string',
  url: 'string',
  geraadpleegd: 'string',
  claimInBronGecontroleerd: 'boolean',
} satisfies ObjectShape<EditorialSource>;
export const REVIEW_SHAPE = {
  soort: 'string',
  naam: 'string',
  rol: 'string',
  datum: 'string',
  scope: 'string',
  uitkomst: 'string',
  referentie: 'string',
  toestemmingVastgelegd: 'boolean',
} satisfies ObjectShape<EditorialReview>;
export const CHANGE_SHAPE = {
  datum: 'string',
  omschrijving: 'string',
  referentie: 'string',
} satisfies ObjectShape<EditorialChange>;
export const RECORD_SHAPE = {
  id: 'string',
  titel: 'string',
  versie: 'string|null',
  laatstGewijzigd: 'string|null',
  volgendeReviewUiterlijk: 'string|null',
  vertrouwensniveau: 'string',
  risicoklasse: 'string',
  opsteller: 'string|null',
  bronnen: { list: SOURCE_SHAPE },
  reviews: { list: REVIEW_SHAPE },
  changelog: { list: CHANGE_SHAPE },
} satisfies ObjectShape<EditorialRecord>;
export const REFERENCE_SHAPE = {
  bronId: 'string',
  passage: 'string',
  gecontroleerd: 'boolean',
} satisfies ObjectShape<EditorialClaim['verwijzingen'][number]>;
export const CLAIM_SHAPE = {
  id: 'string',
  inhoudId: 'string',
  locatie: 'string',
  tekst: 'string',
  risico: 'string',
  risicoOnderbouwing: 'string',
  verwijzingen: { list: REFERENCE_SHAPE },
} satisfies ObjectShape<EditorialClaim>;

function inspect(value: unknown, shape: Shape, path: string, errors: string[]): void {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    errors.push(`${path}: verwacht een object`);
    return;
  }
  const object = value as Record<string, unknown>;
  if (Object.keys(object).some((key) => !Object.prototype.hasOwnProperty.call(shape, key)))
    errors.push(`${path}: onbekende velden`);
  for (const [key, expected] of Object.entries(shape)) {
    const field = `${path}.${key}`;
    if (!Object.prototype.hasOwnProperty.call(object, key)) {
      errors.push(`${field}: ontbreekt`);
      continue;
    }
    const item = object[key];
    if (typeof expected === 'object') {
      if (!Array.isArray(item)) errors.push(`${field}: verwacht een lijst`);
      else
        for (let index = 0; index < item.length; index++)
          inspect(item[index], expected.list, `${field}[${index}]`, errors);
    } else if (
      expected === 'string|null'
        ? item !== null && typeof item !== 'string'
        : typeof item !== expected
    ) {
      errors.push(`${field}: verwacht ${expected}`);
    }
  }
}

export function validateRecordShape(value: unknown): string[] {
  const errors: string[] = [];
  inspect(value, RECORD_SHAPE, 'record', errors);
  return errors;
}
export function validateClaimShape(value: unknown): string[] {
  const errors: string[] = [];
  inspect(value, CLAIM_SHAPE, 'claim', errors);
  return errors;
}
