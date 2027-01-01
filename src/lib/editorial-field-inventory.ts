import { assessEditorialClaims, isContentLocation, type EditorialClaim } from './editorial-claims';
import type { EditorialRecord } from './editorial-quality';

const allowedRoots: Record<string, ReadonlySet<string>> = {
  onderzoek: new Set([
    'title',
    'subtitle',
    'tracer',
    'radionuclide',
    'activity',
    'uptake',
    'duration',
    'purpose',
    'caveat',
    'dose',
    'visit',
    'indications',
    'preparation',
    'during',
    'after',
    'patientNotes',
  ]),
  behandeling: new Set([
    'title',
    'subtitle',
    'product',
    'radionuclide',
    'intent',
    'route',
    'admission',
    'mechanism',
    'indications',
    'safetyRules',
    'sideEffects',
    'followUp',
  ]),
  les: new Set(['title', 'goal', 'keyPoint', 'paragraphs', 'check']),
};
const pair = (id: string, path: string) => JSON.stringify([id, path]);
const escapePointer = (part: string) => part.replace(/~/g, '~0').replace(/\//g, '~1');

/**
 * Candidate fields are navigation aids only, not claims or risk assessments.
 * They contain no text, reviewers or source details, and never certify coverage.
 */
export function buildFieldInventory(
  contents: Map<string, unknown>,
  claims: EditorialClaim[],
  records: EditorialRecord[],
  asOf: string
) {
  const assessment = assessEditorialClaims(claims, records, contents, asOf);
  const counts = new Map<string, number>();
  for (const claim of claims) {
    const key = pair(claim.inhoudId, claim.locatie);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const fields: { inhoudId: string; locatie: string; registraties: number }[] = [];
  for (const [id, item] of contents) {
    const roots = allowedRoots[id.split(':', 1)[0]];
    if (!roots) throw new Error(`Onbekend inhoudstype: ${id}`);
    if (!item || typeof item !== 'object' || Array.isArray(item))
      throw new Error(`Ongeldige inhoud: ${id}`);
    const visit = (value: unknown, path: string, depth: number) => {
      if (depth > 4) return;
      if (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))) {
        if (isContentLocation(id, path))
          fields.push({
            inhoudId: id,
            locatie: path,
            registraties: counts.get(pair(id, path)) ?? 0,
          });
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((part, index) => visit(part, `${path}/${index}`, depth + 1));
      } else if (value && typeof value === 'object') {
        for (const [key, part] of Object.entries(value))
          visit(part, `${path}/${escapePointer(key)}`, depth + 1);
      }
    };
    for (const [key, value] of Object.entries(item)) {
      if (roots.has(key)) visit(value, `/${escapePointer(key)}`, 1);
    }
  }
  fields.sort(
    (a, b) => a.inhoudId.localeCompare(b.inhoudId, 'nl') || a.locatie.localeCompare(b.locatie, 'nl')
  );
  const fieldKeys = new Set(fields.map((field) => pair(field.inhoudId, field.locatie)));
  const detached = claims.filter(
    (claim) => !fieldKeys.has(pair(claim.inhoudId, claim.locatie))
  ).length;
  return {
    peildatum: asOf,
    toelichting:
      'Dit zijn mogelijke inhoudsvelden voor menselijke inventarisatie, geen telling van claims of risico. Registraties bewijzen geen volledige dekking, actualiteit of medische juistheid.',
    scope: 'Onderzoeken, behandelingen en lessen; niet alle website-inhoud.',
    aantallen: {
      inhoudsitems: contents.size,
      velden: fields.length,
      veldenZonderRegistratie: fields.filter((field) => field.registraties === 0).length,
      registratiesBuitenVelden: detached,
      claimregistratiesMetProblemen: assessment.claimsMetProblemen,
    },
    velden: fields,
  };
}
