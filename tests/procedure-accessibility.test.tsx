import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter, Route, Routes } from 'react-router-dom';
import { load } from 'cheerio';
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
      const $ = load(html);
      expect($('#afspraak-informatie').text(), procedure.slug).toContain('afspraakbrief');
      expect($('a[href="#bron-en-beoordeling"]').length, procedure.slug).toBe(1);
      const status = $('#bron-en-beoordeling').closest('section').text();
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
        $('#afspraak-informatie').closest('section').next().find('#bron-en-beoordeling').length,
        procedure.slug
      ).toBe(1);
      for (const [id, steps] of [
        ['voorbereiding', procedure.preparation],
        ['tijdens', procedure.during],
        ['na', procedure.after],
      ] as const) {
        const section = $(`#${id}`).closest('section');
        expect(section.length, `${procedure.slug}: ${id}`).toBe(1);
        for (const step of steps)
          expect(section.text(), `${procedure.slug}: ${id}`).toContain(step);
      }
      expect(
        $(`a[href="/voorbereiding?onderzoek=${procedure.slug}"]`).length,
        procedure.slug
      ).toBeGreaterThan(0);
      expect($('#technische-gegevens').length, procedure.slug).toBe(1);
      if (procedure.visit) expect($('body').text(), procedure.slug).toContain(procedure.visit.note);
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
      const $ = load(html);
      const section = $('#bron-en-beoordeling').closest('section');
      expect(section.find('a[href="https://example.org/source"]').text()).toBe('Voorbeeldbron');
      expect(section.text()).toContain('Voorbeeld, deskundige, 2020-01-01');
      expect(section.text()).not.toContain('niet vastgelegd');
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
      const $ = load(html);
      expect(
        $('h2')
          .map((_, node) => $(node).text())
          .get(),
        procedure.slug
      ).toContain(procedure.title);
      expect($('body').text(), procedure.slug).toContain(
        'Instructies over eten en drinken gecontroleerd'
      );
      expect($('body').text(), procedure.slug).not.toContain(
        'Voor dit onderzoek wordt meestal gevraagd om nuchter te komen'
      );
      expect($('body').text(), procedure.slug).not.toContain(
        'Ongeveer 1–1,5 liter water en frequent plassen versnelt de uitscheiding'
      );
    }
  });
});
