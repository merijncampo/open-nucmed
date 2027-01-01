import type { AcademyModule, Procedure, Therapy } from './types';

/** Map stable editorial IDs to source items. Does not attach editorial status. */
export function editorialContentIndex(
  procedures: Procedure[],
  therapies: Therapy[],
  modules: AcademyModule[]
): Map<string, unknown> {
  const contents = new Map<string, unknown>();
  const add = (id: string, value: unknown) => {
    if (contents.has(id)) throw new Error(`Dubbele inhouds-id: ${id}`);
    contents.set(id, value);
  };
  for (const item of procedures) add(`onderzoek:${item.slug}`, item);
  for (const item of therapies) add(`behandeling:${item.slug}`, item);
  for (const module of modules)
    for (const lesson of module.lessons) add(`les:${module.slug}/${lesson.slug}`, lesson);
  return contents;
}
