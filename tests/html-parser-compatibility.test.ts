import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';

describe('HTML parser compatibility', () => {
  it('parses a document and selects headings, fragments and escaped attributes', () => {
    const dom =
      new JSDOM(`<!doctype html><html lang="nl"><head><title>Test &amp; uitleg</title></head>
      <body><main><h1>Onderzoek</h1><section id="bron-en-beoordeling">
      <h2>Bronnen</h2><a href="/over#bronnen" aria-label="Bronnen &amp; uitleg">Bekijk</a>
      <p>Wachttijd: 1 &lt; 2 uur</p></section></main></body></html>`);
    const doc = dom.window.document;
    expect(doc.documentElement.getAttribute('lang')).toBe('nl');
    expect(doc.title).toBe('Test & uitleg');
    expect(doc.querySelector('main > h1')?.textContent).toBe('Onderzoek');
    expect(
      doc.querySelector('section:has(h2) a[href="/over#bronnen"]')?.getAttribute('aria-label')
    ).toBe('Bronnen & uitleg');
    expect(doc.querySelector('#bron-en-beoordeling p')?.textContent).toBe('Wachttijd: 1 < 2 uur');
    dom.window.close();
  });

  it('preserves fragment parsing and DOM changes through serialization', () => {
    const dom = new JSDOM('<div><p>Oud</p><a href="/veiligheid">Meer</a></div>');
    const document = dom.window.document;
    const p = document.querySelector('p');
    const a = document.querySelector('a');
    expect(p).not.toBeNull();
    expect(a).not.toBeNull();
    if (!p || !a) throw new Error('Missing test nodes');
    p.textContent = 'Nieuw & helder';
    a.setAttribute('aria-label', 'Veiligheid');
    const html = document.body.innerHTML;
    expect(html).not.toContain('<html');
    const again = new JSDOM(html);
    expect(again.window.document.querySelector('p')?.textContent).toBe('Nieuw & helder');
    expect(
      again.window.document.querySelector('a[href="/veiligheid"]')?.getAttribute('aria-label')
    ).toBe('Veiligheid');
    dom.window.close();
    again.window.close();
  });
});
