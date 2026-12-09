import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { UPDATES } from '../src/content/library';
import { buildAtomFeed, feedEntries, isoUpdated, sortEntries } from '../src/lib/feed';

/**
 * A feed is machine-read: nobody looks at it, so a malformed one is only noticed
 * when a reader complains that their app shows nothing. These tests parse the
 * output instead of trusting the string builder.
 */
const ORIGIN = 'https://open-nucmed.org';
const xml = buildAtomFeed(UPDATES, ORIGIN);

/** Minimal shape checks that a parser would enforce. */
const attributes = (tag: string) =>
  [...xml.matchAll(new RegExp(`<${tag}[ >]([^>]*)>`, 'g'))].map((m) => m[1]);

describe('atom feed', () => {
  it('is well-formed enough to parse: balanced entries and no stray ampersands', () => {
    const opens = (xml.match(/<entry>/g) ?? []).length;
    const closes = (xml.match(/<\/entry>/g) ?? []).length;
    expect(opens).toBe(closes);
    expect(opens).toBe(UPDATES.length);
    // An unescaped & is the classic feed-breaker.
    expect(xml.replace(/&(amp|lt|gt|quot|apos);/g, '')).not.toMatch(/&/);
    expect(xml.startsWith('<?xml version="1.0" encoding="utf-8"?>')).toBe(true);
    expect(xml).toContain('xmlns="http://www.w3.org/2005/Atom"');
  });

  it('has every element Atom requires at feed level', () => {
    for (const tag of ['title', 'id', 'updated', 'author']) {
      expect(xml, tag).toMatch(new RegExp(`<${tag}[ >]`));
    }
    expect(xml).toMatch(
      /<link rel="self" type="application\/atom\+xml" href="[^"]+\/updates\.xml"\/>/
    );
    expect(xml).toMatch(/<link rel="alternate" type="text\/html" href="[^"]+\/updates"\/>/);
  });

  it('gives every entry a stable URL id, a full timestamp and a summary', () => {
    for (const update of UPDATES) {
      expect(xml).toContain(`<id>${ORIGIN}/updates/${update.id}</id>`);
    }
    // <updated> must be a date-time, never a bare date.
    for (const match of xml.matchAll(/<updated>([^<]+)<\/updated>/g)) {
      expect(match[1]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    }
    expect(attributes('summary').length).toBe(UPDATES.length);
  });

  it('is newest first and does not claim everything changed today', () => {
    const sorted = sortEntries(UPDATES).map((u) => u.date);
    expect(sorted).toEqual([...sorted].sort().reverse());
    // The feed timestamp is the newest item's date, not the build clock.
    expect(xml).toContain(`<updated>${isoUpdated(sortEntries(UPDATES)[0].date)}</updated>`);
  });

  it('escapes text that would otherwise break the XML', () => {
    const hostile = [
      {
        ...UPDATES[0],
        id: 'x',
        title: 'Dosis < 5 & > 2 "quot" \'apos\'',
        summary: 'A & B < C',
      },
    ];
    const escaped = buildAtomFeed(hostile, ORIGIN);
    expect(escaped).toContain('Dosis &lt; 5 &amp; &gt; 2');
    expect(escaped).toContain('A &amp; B &lt; C');
    expect(escaped).not.toContain('< 5');
  });

  it('strips control characters instead of emitting invalid XML', () => {
    const noisy = [{ ...UPDATES[0], id: 'y', title: 'Titel\u0001met\u0007junk' }];
    expect(buildAtomFeed(noisy, ORIGIN)).toContain('<title>Titelmetjunk</title>');
  });

  it('uses the site origin passed in, so a self-hosted copy advertises itself', () => {
    const selfHosted = buildAtomFeed(UPDATES, 'https://nucmed.example.nl/');
    expect(selfHosted).toContain('<id>https://nucmed.example.nl/updates</id>');
    expect(selfHosted).not.toContain('https://open-nucmed.org');
  });

  it('is generated into the build and advertised in the HTML head', () => {
    const generator = readFileSync('scripts/gen-sitemap.mjs', 'utf8');
    expect(generator).toContain("writeFileSync(join(dir, 'updates.xml'), feed)");
    // Both public/ (tracked) and dist/client (served) get the feed.
    expect(generator).toContain("'public'");
    expect(generator).toContain("'dist/client'");
    expect(readFileSync('index.html', 'utf8')).toContain('application/atom+xml');
    expect(readFileSync('deploy/nginx/default.conf', 'utf8')).toContain('location = /updates.xml');
  });

  it('exposes the entries in the same order as the feed', () => {
    expect(feedEntries(UPDATES).map((entry) => entry.id)).toEqual(
      sortEntries(UPDATES).map((update) => update.id)
    );
  });
});
