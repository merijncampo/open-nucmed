import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildLlmsText, LLMS_LINKS } from '../src/lib/llms';
import { ROUTES } from '../src/routes';

describe('llms.txt', () => {
  it('links only to known, indexable routes without duplicates', () => {
    expect(new Set(LLMS_LINKS.map((link) => link.path)).size).toBe(LLMS_LINKS.length);
    for (const link of LLMS_LINKS) {
      const route = ROUTES.find((candidate) => `/${candidate.path}` === link.path);
      expect(route, link.path).toBeDefined();
      expect(route?.sitemap).toBe(true);
    }
  });

  it('uses the configured self-hosting origin, with or without a trailing slash', () => {
    const text = buildLlmsText('https://voorbeeld.nl/');
    expect(text).toContain('(https://voorbeeld.nl/onderzoeken)');
    expect(text).toContain('https://voorbeeld.nl/sitemap.xml');
    expect(text).not.toContain('https://open-nucmed.org');
    expect(text).not.toContain('voorbeeld.nl//');
  });

  it('retains the medical disclaimer and text/plain nginx configuration', () => {
    expect(buildLlmsText('https://open-nucmed.org')).toContain(
      'niet als persoonlijk medisch advies'
    );
    expect(readFileSync('deploy/nginx/default.conf', 'utf8')).toMatch(
      /location = \/llms\.txt\s*\{[^}]*default_type "text\/plain; charset=utf-8"/s
    );
  });
});
