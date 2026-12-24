import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter, Route, Routes } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '../src/content/procedures';
import { ProcedureDetailPage } from '../src/pages/ProcedureDetailPage';
import { PreparationPage } from '../src/pages/PreparationPage';

describe('onderzoekspagina’s voor alle onderzoeken', () => {
  it('toont alle fasen, de afspraakbrief en een checklist voor het juiste onderzoek', () => {
    for (const procedure of PROCEDURES) {
      const html = renderToStaticMarkup(
        <StaticRouter location={`/onderzoeken/${procedure.slug}`}>
          <Routes>
            <Route path="/onderzoeken/:slug" element={<ProcedureDetailPage />} />
          </Routes>
        </StaticRouter>
      );
      const dom = new JSDOM(html);
      const document = dom.window.document;
      expect(document.querySelector('#afspraak-informatie')?.textContent, procedure.slug).toContain(
        'afspraakbrief'
      );
      expect(
        document.querySelectorAll('a[href="#bron-en-beoordeling"]').length,
        procedure.slug
      ).toBe(1);
      const status = document
        .querySelector('#bron-en-beoordeling')
        ?.closest('section')?.textContent;
      expect(status, procedure.slug).toContain(
        procedure.editorial?.sources?.length
          ? procedure.editorial.sources[0].title
          : 'Specifieke bronnen voor dit onderzoek zijn niet vastgelegd'
      );
      expect(status, procedure.slug).toContain(
        procedure.editorial?.review
          ? procedure.editorial.review.name
          : 'Een deskundige beoordeling, beoordelaar en datum zijn niet vastgelegd'
      );
      expect(
        document
          .querySelector('#afspraak-informatie')
          ?.closest('section')
          ?.nextElementSibling?.querySelectorAll('#bron-en-beoordeling').length,
        procedure.slug
      ).toBe(1);
      for (const [id, steps] of [
        ['voorbereiding', procedure.preparation],
        ['tijdens', procedure.during],
        ['na', procedure.after],
      ] as const) {
        const section = document.querySelector(`#${id}`)?.closest('section');
        expect(section, `${procedure.slug}: ${id}`).not.toBeNull();
        for (const step of steps)
          expect(section?.textContent, `${procedure.slug}: ${id}`).toContain(step);
      }
      expect(
        document.querySelectorAll(`a[href="/voorbereiding?onderzoek=${procedure.slug}"]`).length,
        procedure.slug
      ).toBeGreaterThan(0);
      expect(document.querySelectorAll('#technische-gegevens').length, procedure.slug).toBe(1);
      if (procedure.visit)
        expect(document.body.textContent, procedure.slug).toContain(procedure.visit.note);
      dom.window.close();
    }
  });

  it('toont daadwerkelijk vastgelegde bronnen en een beoordeling', () => {
    const procedure = PROCEDURES[0];
    const before = procedure.editorial;
    procedure.editorial = {
      sources: [{ title: 'Voorbeeldbron', version: 'versie 1', url: 'https://example.org/source' }],
      review: { name: 'Voorbeeld', role: 'deskundige', date: '2020-01-01' },
    };
    try {
      const html = renderToStaticMarkup(
        <StaticRouter location={`/onderzoeken/${procedure.slug}`}>
          <Routes>
            <Route path="/onderzoeken/:slug" element={<ProcedureDetailPage />} />
          </Routes>
        </StaticRouter>
      );
      const dom = new JSDOM(html);
      const section = dom.window.document.querySelector('#bron-en-beoordeling')?.closest('section');
      expect(section?.querySelector('a[href="https://example.org/source"]')?.textContent).toBe(
        'Voorbeeldbron'
      );
      expect(section?.textContent).toContain('Voorbeeld, deskundige, 2020-01-01');
      expect(section?.textContent).not.toContain('niet vastgelegd');
      dom.window.close();
    } finally {
      procedure.editorial = before;
    }
  });

  it('leidt voor geen enkel onderzoek een nuchter- of drinkadvies af uit losse woorden', () => {
    for (const procedure of PROCEDURES) {
      const html = renderToStaticMarkup(
        <StaticRouter location={`/voorbereiding?onderzoek=${procedure.slug}`}>
          <PreparationPage />
        </StaticRouter>
      );
      const dom = new JSDOM(html);
      const document = dom.window.document;
      expect(
        [...document.querySelectorAll('h2')].map((node) => node.textContent),
        procedure.slug
      ).toContain(procedure.title);
      expect(document.body.textContent, procedure.slug).toContain(
        'Instructies over eten en drinken gecontroleerd'
      );
      expect(document.body.textContent, procedure.slug).not.toContain(
        'Voor dit onderzoek wordt meestal gevraagd om nuchter te komen'
      );
      expect(document.body.textContent, procedure.slug).not.toContain(
        'Ongeveer 1–1,5 liter water en frequent plassen versnelt de uitscheiding'
      );
      dom.window.close();
    }
  });
});
