import { describe, expect, it } from 'vitest';
import { load } from 'cheerio';

/** Cheerio currently needs security overrides across upstream major ranges.
 * Exercise the parsing, selection and mutation used by our build and validators;
 * this is not a guarantee of full compatibility with every Cheerio feature.
 */
describe('Cheerio parser and selector compatibility', () => {
  it('parses a document and selects headings, fragments and escaped attributes', () => {
    const $ = load(`<!doctype html><html lang="nl"><head><title>Test &amp; uitleg</title></head>
      <body><main><h1>Onderzoek</h1><section id="bron-en-beoordeling">
      <h2>Bronnen</h2><a href="/over#bronnen" aria-label="Bronnen &amp; uitleg">Bekijk</a>
      <p>Wachttijd: 1 &lt; 2 uur</p></section></main></body></html>`);
    expect($('html').attr('lang')).toBe('nl');
    expect($('title').text()).toBe('Test & uitleg');
    expect($('main > h1').text()).toBe('Onderzoek');
    expect($('section:has(h2) a[href="/over#bronnen"]').attr('aria-label')).toBe(
      'Bronnen & uitleg'
    );
    expect($('#bron-en-beoordeling p').text()).toBe('Wachttijd: 1 < 2 uur');
  });

  it('preserves fragment parsing and DOM changes through serialization', () => {
    const $ = load('<div><p>Oud</p><a href="/veiligheid">Meer</a></div>', {}, false);
    $('p').text('Nieuw & helder');
    $('a').attr('aria-label', 'Veiligheid');
    const html = $.html();
    expect(html).not.toContain('<html');
    const again = load(html, {}, false);
    expect(again('p').text()).toBe('Nieuw & helder');
    expect(again('a[href="/veiligheid"]').attr('aria-label')).toBe('Veiligheid');
  });
});
