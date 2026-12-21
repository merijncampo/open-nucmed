import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import { WorkClockPage } from '../src/pages/WorkClockPage';

describe('de werkklok', () => {
  it('laat ook zonder JavaScript de voorbeeldtijden en waarschuwing zien', () => {
    const $ = load(
      renderToStaticMarkup(
        <StaticRouter location="/is-het-al-tijd">
          <WorkClockPage />
        </StaticRouter>
      )
    );
    expect($('body').text()).toContain('07:30–17:00');
    expect($('body').text()).toContain('geen dienstrooster of advies over alcohol');
    expect($('button[aria-pressed="true"]').text()).toContain('Werken?');
    expect($('button[aria-pressed="false"]').text()).toContain('Bier?');
    expect($('body').text()).toContain('Klok laden');
  });
});
