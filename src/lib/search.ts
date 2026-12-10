import { RADIONUCLIDES } from '../content/radionuclides';
import { FAQS, HOSPITALS, UPDATES, VACANCIES } from '../content/library';
import { PROCEDURES } from '../content/procedures';
import { THERAPIES } from '../content/therapies';
import { ACADEMY_MODULES, CASES, LESSON_INDEX, QUIZ_QUESTIONS } from '../content/academy';
import { GLOSSARY } from '../content/library';
import type { SearchEntry } from './types';

// Re-exported so existing importers keep working; the palette imports the module
// directly to avoid pulling the index into the entry chunk.
export { SEARCH_SUGGESTIONS } from './search-suggestions';

/**
 * Fold a string for matching: lowercase, strip diacritics, and treat every
 * non-alphanumeric character (including hyphens) as a word break. Keeping the
 * hyphen would make the slug `schildklier-opname` unmatchable against the title
 * `Schildklieropname`, which is exactly how a user copies a URL.
 */
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const SEARCH_INDEX: SearchEntry[] = [
  // The glossary holds the shortest, most searchable definitions on the site —
  // "wat is een tracer" is a real question, and it had no entry at all.
  ...GLOSSARY.map((g) => ({
    id: `gl-${g.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: g.term,
    section: 'Begrip',
    description: g.definition,
    href: '/kennisbank#glossary',
    keywords: [g.unit, g.definition].join(' '),
    kind: 'begrip' as const,
  })),
  // Quiz topics and the tools themselves are destinations a student looks for
  // by name; without an entry, searching "hotlab" returned nothing.
  {
    id: 'quiz-topic',
    title: 'Kennisquiz',
    section: 'Academie',
    description: `${QUIZ_QUESTIONS.length} vragen over fysica, interpretatie, veiligheid en therapie.`,
    href: '/academie/quiz',
    keywords: 'quiz toets vragen oefenen kennistoets',
    kind: 'academie' as const,
  },
  {
    id: 'hotlab-tool',
    title: 'Hotlab',
    description: 'Simulator: elueer de generator, label de tracer en zie rendement en zuiverheid.',
    section: 'Academie',
    href: '/academie/hotlab',
    keywords: 'hotlab generator elutie labeling rendement pertechnetaat technetium',
    kind: 'academie' as const,
  },
  ...PROCEDURES.map((p) => ({
    id: `proc-${p.slug}`,
    title: p.title,
    section: 'Onderzoek',
    description: p.purpose,
    href: `/onderzoeken/${p.slug}`,
    keywords: [p.subtitle, p.tracer, p.radionuclide, p.category, ...p.indications].join(' '),
    kind: 'onderzoek' as const,
  })),
  ...THERAPIES.map((t) => ({
    id: `ther-${t.slug}`,
    title: t.title,
    section: 'Therapie',
    description: t.subtitle,
    href: `/therapie#therapy-${t.slug}`,
    keywords: [t.subtitle, t.radionuclide, t.product, ...t.indications].join(' '),
    kind: 'therapie' as const,
  })),
  ...FAQS.map((f) => ({
    id: `faq-${f.id}`,
    title: f.question,
    section: 'Veelgestelde vraag',
    description: f.answer.slice(0, 140) + '…',
    href: `/faq#${f.id}`,
    keywords: [f.answer, f.topic].join(' '),
    kind: 'faq' as const,
  })),
  ...HOSPITALS.map((h) => ({
    id: `loc-${h.id}`,
    title: h.name,
    section: 'Afdeling',
    description: `${h.city} · ${h.type} · ${h.profile}`,
    href: `/locaties#${h.id}`,
    keywords: [h.city, h.province, h.type, h.profile].join(' '),
    kind: 'locatie' as const,
  })),
  ...RADIONUCLIDES.map((r) => ({
    id: `iso-${r.id}`,
    title: r.name,
    section: 'Isotopenreferentie',
    description: `${r.halfLifeLabel} · ${r.emission} · ${r.clinicalUse}`,
    href: `/kennisbank/isotopen#${r.id}`,
    keywords: [r.symbol, r.clinicalUse, r.production, r.emission].join(' '),
    kind: 'academie' as const,
  })),
  ...ACADEMY_MODULES.map((m) => ({
    id: `mod-${m.id}`,
    title: m.title,
    section: 'Academie',
    description: m.description,
    href: `/academie/${m.slug}`,
    keywords: [m.tag, m.level, m.description].join(' '),
    kind: 'academie' as const,
  })),
  // Every lesson is its own result. Someone who searches "halveringstijd" wants
  // the lesson, not the module that happens to mention it, and before this the
  // academy had nothing to find at all.
  ...LESSON_INDEX.map(({ module, lesson, number }) => ({
    id: `les-${module.id}-${lesson.slug}`,
    title: lesson.title,
    section: `${module.title} · les ${number}`,
    description: lesson.goal,
    href: `/academie/${module.slug}/${lesson.slug}`,
    keywords: [lesson.title, lesson.goal, module.title, module.tag, ...(lesson.terms ?? [])].join(
      ' '
    ),
    kind: 'academie' as const,
  })),
  ...CASES.map((c) => ({
    id: `case-${c.id}`,
    title: c.title,
    section: 'Casus',
    description: c.indication,
    href: `/academie/casussen/${c.id}`,
    keywords: [c.tracer, c.diagnosis, c.modality].join(' '),
    kind: 'academie' as const,
  })),
  ...UPDATES.map((u) => ({
    id: `upd-${u.id}`,
    title: u.title,
    section: 'Update',
    description: u.summary,
    href: `/updates/${u.id}`,
    keywords: [u.body, u.category, u.author].join(' '),
    kind: 'pagina' as const,
  })),
  ...VACANCIES.map((v) => ({
    id: `vac-${v.id}`,
    title: v.title,
    section: 'Vacature',
    description: `${v.hospital} · ${v.city} · ${v.hours}`,
    href: `/vacatures`,
    keywords: [v.hospital, v.city, v.summary].join(' '),
    kind: 'pagina' as const,
  })),
  {
    id: 'p-leefregels-kalender',
    title: 'Leefregels tot wanneer?',
    section: 'Stralingsveiligheid',
    description:
      'Per behandeling de periode met extra maatregelen, als kalenderdatum — met strenger advies bij kinderen of een zwangere huisgenoot.',
    href: '/veiligheid#leefregelkalender',
    keywords:
      'leefregels duur hoe lang kalender datum kinderen zwanger borstvoeding thuis na therapie',
    kind: 'pagina',
  },
  {
    id: 'p-samenwerken',
    title: 'Samenwerken en steunen',
    section: 'Pagina',
    description:
      'Vijf manieren om bij te dragen, wat een samenwerking nooit oplevert, en waar een gift heen gaat.',
    href: '/samenwerken',
    keywords:
      'samenwerken steunen doneren gift sponsor partner ziekenhuis opleiding review bijdragen doneer',
    kind: 'pagina',
  },
  {
    id: 'p-bronnen',
    title: 'Bronnen en onderbouwing',
    section: 'Pagina',
    description:
      'Op welke organisaties en publicaties de doses, halveringstijden en leefregels rusten.',
    href: '/over#bronnen',
    keywords: 'bron bronnen onderbouwing ICRP NNDC EANM NVNG ANVS richtlijn referentie evidentie',
    kind: 'pagina',
  },
  {
    id: 'p-voorbereiding',
    title: 'Voorbereiding per onderzoek',
    section: 'Pagina',
    description: 'Nuchter, medicatie en instructies per tracer.',
    href: '/voorbereiding',
    keywords: 'nuchter medicatie instructies infuus',
    kind: 'pagina',
  },
  {
    id: 'p-veiligheid',
    title: 'Stralingsveiligheid thuis',
    section: 'Pagina',
    description: 'Leefregels, afstand, zwangerschap en kinderen.',
    href: '/veiligheid',
    keywords: 'straling afstand kinderen zwanger leefregels',
    kind: 'pagina',
  },
  {
    id: 'p-praktisch',
    title: 'Praktische informatie',
    section: 'Pagina',
    description: 'Parkeren, duur, kleding, wat mee te nemen.',
    href: '/praktisch',
    keywords: 'parkeren duur kleding afspraak',
    kind: 'pagina',
  },
  {
    id: 'p-locaties',
    title: 'Afdelingen in Nederland',
    section: 'Pagina',
    description: 'Interactieve kaart met nucleair geneeskundige afdelingen.',
    href: '/locaties',
    keywords: 'kaart ziekenhuis provincie adres',
    kind: 'locatie',
  },
];

export interface SearchResult extends SearchEntry {
  score: number;
  snippet: string;
}

const KIND_BOOST: Record<SearchEntry['kind'], number> = {
  onderzoek: 12,
  therapie: 10,
  faq: 8,
  // A definition is often the shortest path to the answer ("wat is ALARA"),
  // so it ranks above a generic page.
  begrip: 9,
  academie: 6,
  locatie: 6,
  pagina: 4,
};

export type SearchFn = (query: string, limit?: number) => SearchResult[];

export function searchAll(rawQuery: string, limit = 12): SearchResult[] {
  const q = normalize(rawQuery);
  if (q.length < 2) return [];

  const tokens = q.split(' ').filter(Boolean);

  const results = SEARCH_INDEX.map((entry) => {
    const title = normalize(entry.title);
    const desc = normalize(entry.description);
    const keys = normalize(entry.keywords);
    const section = normalize(entry.section);

    let score = 0;

    if (title === q) {
      // An exact title match wins outright. A glossary term is a real answer,
      // but a query equal to a *destination's* name ("hotlab" → the simulator)
      // must not lose to a definition that happens to share the word.
      score += 500;
    }
    if (title.startsWith(q)) score += 70;
    if (title.includes(q)) score += 45;
    if (desc.includes(q)) score += 18;
    if (keys.includes(q)) score += 14;
    if (section.includes(q)) score += 10;

    for (const token of tokens) {
      if (token.length < 2) continue;
      if (title.includes(token)) score += 14;
      if (desc.includes(token)) score += 6;
      if (keys.includes(token)) score += 5;
      if (section.includes(token)) score += 3;
    }

    return {
      ...entry,
      score: score > 0 ? score + KIND_BOOST[entry.kind] : 0,
      snippet: entry.description,
    };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}
