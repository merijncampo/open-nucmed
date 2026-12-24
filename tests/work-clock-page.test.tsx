import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { WorkClockPage } from '../src/pages/WorkClockPage';

describe('de werkklok', () => {
  it('laat ook zonder JavaScript de voorbeeldtijden en waarschuwing zien', () => {
    const dom = new JSDOM(
      renderToStaticMarkup(
        <StaticRouter location="/is-het-al-tijd">
          <WorkClockPage />
        </StaticRouter>
      )
    );
    expect(dom.window.document.body.textContent).toContain('07:30–17:00');
    expect(dom.window.document.body.textContent).toContain(
      'geen dienstrooster of advies over alcohol'
    );
    expect(dom.window.document.querySelector('button[aria-pressed="true"]')?.textContent).toContain(
      'Werken?'
    );
    expect(
      dom.window.document.querySelector('button[aria-pressed="false"]')?.textContent
    ).toContain('Bier?');
    expect(dom.window.document.body.textContent).toContain('Klok laden');
    dom.window.close();
  });
});
