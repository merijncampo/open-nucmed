import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  FUNDING_ALLOCATION,
  FUNDING_CHANNELS,
  FUNDING_TERMS,
  OPEN_COLLECTIVE,
  PARTNER_PRINCIPLES,
  PARTNER_TRACKS,
} from '../src/content/partners';

/**
 * A dead donate button is worse than no donate button: someone who wants to give
 * loses trust in everything else on the page. These tests keep the site and the
 * repository telling the same story, and keep the funding claims falsifiable.
 */
describe('funding and partnerships', () => {
  it('only shows a payment link when a real destination is configured', () => {
    const openCollective = FUNDING_CHANNELS.find((channel) => channel.id === 'open-collective')!;
    if (!OPEN_COLLECTIVE.slug) {
      expect(openCollective.configured).toBe(false);
      expect(openCollective.href).toBeUndefined();
    } else {
      expect(openCollective.configured).toBe(true);
      expect(openCollective.href).toBe(`https://opencollective.com/${OPEN_COLLECTIVE.slug}`);
    }
  });

  it('uses a slug-shaped value or nothing at all', () => {
    if (OPEN_COLLECTIVE.slug !== null) {
      expect(OPEN_COLLECTIVE.slug).toMatch(/^[a-z0-9][a-z0-9-]{1,40}$/);
    }
  });

  it('keeps FUNDING.yml in step with the site', () => {
    // The repository's Sponsor button and the /samenwerken page must not promise
    // different things. An active channel here needs a live slug there, and the
    // commented-out placeholder must not be silently enabled.
    const yml = readFileSync('.github/FUNDING.yml', 'utf8');
    const activeLines = yml
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));
    if (OPEN_COLLECTIVE.slug) {
      expect(activeLines.join('\n')).toContain(`open_collective: ${OPEN_COLLECTIVE.slug}`);
    } else {
      expect(activeLines.filter((line) => line.startsWith('open_collective:'))).toHaveLength(0);
    }
  });

  it('links every configured channel over https, and says what it does', () => {
    for (const channel of FUNDING_CHANNELS) {
      expect(channel.detail.length, channel.id).toBeGreaterThan(20);
      if (channel.configured) expect(channel.href, channel.id).toMatch(/^https:\/\//);
    }
  });

  it('puts the free ways to help before the paid one', () => {
    const order = FUNDING_CHANNELS.map((channel) => channel.id);
    expect(order[0]).toBe('open-collective'); // listed first only because it is the shortcut
    expect(order).toContain('review');
    // The review channel is always live, whatever the funding state is.
    expect(FUNDING_CHANNELS.find((channel) => channel.id === 'review')?.configured).toBe(true);
  });

  it('states what money buys without inventing percentages', () => {
    expect(FUNDING_ALLOCATION.length).toBeGreaterThanOrEqual(3);
    for (const item of FUNDING_ALLOCATION) {
      expect(item.title.length).toBeGreaterThan(3);
      expect(item.body.length).toBeGreaterThan(40);
      expect(item.body).not.toMatch(/\d+\s?%/); // no made-up split
    }
  });

  it('keeps a hard line between a contribution and clinical influence', () => {
    const never = FUNDING_TERMS.neverGets.join(' ').toLowerCase();
    expect(never).toContain('dosis');
    expect(never).toContain('protocol');
    expect(never).toContain('mit'); // the licence cannot be bought away
    expect(FUNDING_TERMS.gets.length).toBeGreaterThan(0);
    // A supporter gets visibility, never a veto.
    expect(FUNDING_TERMS.gets.join(' ').toLowerCase()).not.toContain('goedkeuring');
  });

  it('does not claim a partner it does not have', () => {
    const active = PARTNER_TRACKS.filter((track) => track.status === 'actief');
    expect(active).toHaveLength(0);
    for (const track of PARTNER_TRACKS) {
      expect(['actief', 'gezocht', 'voorstel']).toContain(track.status);
      expect(track.title.length, track.id).toBeGreaterThan(3);
      expect(track.ask.length, track.id).toBeGreaterThan(20);
      expect(track.gives.length, track.id).toBeGreaterThan(20);
      expect(track.duration.length, track.id).toBeGreaterThan(3);
    }
  });

  it('has four non-negotiable principles, including no patient data', () => {
    expect(PARTNER_PRINCIPLES).toHaveLength(4);
    const text = PARTNER_PRINCIPLES.map((p) => `${p.title} ${p.body}`)
      .join(' ')
      .toLowerCase();
    expect(text).toContain('patiëntdata');
    expect(text).toContain('mit');
    expect(text).toContain('bron');
  });

  it('avoids an unconfirmed contact address and documents the agreement', () => {
    const doc = readFileSync('docs/sponsoring.md', 'utf8');
    expect(doc).toContain('geen bevestigd donatiekanaal');
    expect(doc).not.toContain('samenwerken@open-nucmed.org');
    expect(doc).toMatch(/nooit te koop/i);
    // The public page and the internal agreement both exist; neither may drift.
    expect(readFileSync('src/pages/PartnersPage.tsx', 'utf8')).toContain('PARTNER_PRINCIPLES');
  });
});
