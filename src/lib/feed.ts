/**
 * Atom feed for the editorial updates.
 *
 * A reader who wants to know when a dose, a safety rule or a protocol note
 * changed should not have to poll the site. A feed is the oldest, most boring,
 * most portable answer to that — and it costs nothing here because the updates
 * are already a static list.
 *
 * Deliberate choices:
 *  - **Atom, not RSS 2.0.** Dates are ISO 8601, ids are real URLs, and the
 *    format is an RFC rather than a de-facto convention with two dialects.
 *  - **Stable entry ids** (`<origin>/updates/<id>`), so a reader is not shown the
 *    same update twice when its title is edited.
 *  - **`<updated>` is the item date**, not the build date: a feed that claims
 *    everything changed today is a feed nobody trusts.
 */
import { SITE } from '../content/site';
import type { UpdateItem } from './types';

export interface FeedEntry {
  id: string;
  title: string;
  /** ISO date (YYYY-MM-DD) as published. */
  date: string;
  summary: string;
  category: string;
  author: string;
}

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** Strip control characters that are illegal in XML 1.0. */
const clean = (value: string): string =>
  // eslint-disable-next-line no-control-regex
  value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();

/** Midnight UTC on the item date — an Atom `<updated>` must be a full timestamp. */
export const isoUpdated = (date: string): string =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00Z` : new Date(0).toISOString();

/** Newest first; the order a reader expects and the order Atom recommends. */
export const sortEntries = (updates: readonly UpdateItem[]): UpdateItem[] =>
  [...updates].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));

export function buildAtomFeed(updates: readonly UpdateItem[], origin: string): string {
  const entries = sortEntries(updates);
  const feedUpdated = entries[0] ? isoUpdated(entries[0].date) : new Date(0).toISOString();
  const root = origin.replace(/\/+$/, '');

  const items = entries
    .map((update) => {
      const link = `${root}/updates/${update.id}`;
      return [
        '  <entry>',
        `    <title>${escapeXml(clean(update.title))}</title>`,
        `    <id>${link}</id>`,
        `    <link rel="alternate" type="text/html" href="${link}"/>`,
        `    <updated>${isoUpdated(update.date)}</updated>`,
        `    <published>${isoUpdated(update.date)}</published>`,
        `    <summary>${escapeXml(clean(update.summary))}</summary>`,
        `    <category term="${escapeXml(clean(update.category))}"/>`,
        `    <author><name>${escapeXml(clean(update.author))}</name></author>`,
        '  </entry>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="nl">',
    `  <title>${SITE.name} · redactionele updates</title>`,
    `  <subtitle>Wijzigingen in richtlijnen, veiligheidsadviezen en het platform.</subtitle>`,
    `  <id>${root}/updates</id>`,
    `  <link rel="alternate" type="text/html" href="${root}/updates"/>`,
    `  <link rel="self" type="application/atom+xml" href="${root}/updates.xml"/>`,
    `  <updated>${feedUpdated}</updated>`,
    `  <author><name>${SITE.name}-redactie</name></author>`,
    '  <rights>MIT</rights>',
    items,
    '</feed>',
    '',
  ].join('\n');
}

/** The entries as the feed sees them — used by the tests and the status page. */
export const feedEntries = (updates: readonly UpdateItem[]): FeedEntry[] =>
  sortEntries(updates).map((update) => ({
    id: update.id,
    title: update.title,
    date: update.date,
    summary: update.summary,
    category: update.category,
    author: update.author,
  }));
