import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { Hero } from '../src/components/sections/Hero';
import { Paths } from '../src/components/sections/Paths';
import { Philosophy } from '../src/components/sections/Philosophy';

describe('homepage introduction', () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/">
      <Hero />
      <Paths />
      <Philosophy />
    </StaticRouter>
  );
  const dom = new JSDOM(html);
  const document = dom.window.document;

  it('preserves the original headline, search and routes', () => {
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('h1')?.textContent).toContain('NucleaireGeneeskundeInformatie');
    expect(document.querySelector('label[for="hero-search"]')?.textContent).toContain(
      'Zoek een onderzoek'
    );
    const links = [...document.querySelectorAll('nav[aria-label="Kies uw route"] a')].map((link) =>
      link.getAttribute('href')
    );
    expect(links).toEqual(['/onderzoeken', '/academie', '/kennisbank']);
  });

  it('identifies the scan as synthetic and makes no unsupported editorial claims', () => {
    expect(document.body.textContent).toContain('synthetisch · geen patiëntdata');
    expect(document.body.textContent).toContain('Volg daarom altijd de aanwijzingen');
    expect(document.body.textContent).not.toMatch(
      /elke dosis met een bron|laatste controle staat bij elk onderwerp/i
    );
  });
});
