import type { ProcedureEditorial } from './types';

/** Structural checks only: they cannot verify that a person reviewed the text. */
export function validateProcedureEditorial(editorial: ProcedureEditorial | undefined): string[] {
  if (!editorial) return [];
  const errors: string[] = [];
  if (editorial.sources) {
    if (!editorial.sources.length) errors.push('lege bronnenlijst');
    for (const source of editorial.sources) {
      if (!source.title?.trim() || !source.version?.trim())
        errors.push('bron mist titel of versie');
      try {
        if (new URL(source.url).protocol !== 'https:') throw new Error();
      } catch {
        errors.push('bron mist geldige https-link');
      }
    }
  }
  if (editorial.review) {
    const { name, role, date } = editorial.review;
    if (!name?.trim() || !role?.trim()) errors.push('beoordeling mist naam of rol');
    const parsed = new Date(`${date}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date ||
      date > new Date().toISOString().slice(0, 10)
    ) {
      errors.push('beoordeling mist geldige datum die niet in de toekomst ligt');
    }
    if (!editorial.sources?.length) errors.push('beoordeling zonder specifieke bronnen');
  }
  return errors;
}
