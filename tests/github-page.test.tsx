import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import { GithubDecisionsPage } from '../src/pages/GithubDecisionsPage';
import { GITHUB_DECISIONS } from '../src/content/github';

describe('GitHub projectpagina', () => {
  const $ = load(
    renderToStaticMarkup(
      <StaticRouter location="/over/github">
        <GithubDecisionsPage />
      </StaticRouter>
    )
  );

  it('biedt werkende inhoudsankers en uitklapbare afwegingen', () => {
    for (const id of ['aan', 'meedoen', 'uit', 'minuten', 'controleren']) {
      expect($(`nav[aria-label="Op deze pagina"] a[href="#${id}"]`).length).toBe(1);
      expect($(`[id="${id}"]`).length).toBe(1);
    }
    for (const group of GITHUB_DECISIONS) {
      expect($(`details#${group.id} summary`).text()).toContain(group.label);
      for (const decision of group.decisions)
        expect($(`details#${group.id}`).text()).toContain(decision.feature);
    }
  });

  it('maakt herkomst en beperkingen van cijfers en instellingen duidelijk', () => {
    const text = $('body').text();
    expect(text).toContain('geen actuele maandmeter of factuur');
    expect(text).toContain('niet onafhankelijk gecontroleerd');
    expect(text).toContain('geen live overzicht');
    expect(text).toContain('Afgeronde jobminuten');
    expect(text).not.toContain('Gefactureerde minuten');
    expect(
      $('a[href="https://docs.github.com/en/billing/concepts/product-billing/github-actions"]')
        .length
    ).toBe(1);
    expect($('a[href$="/blob/main/SECURITY.md"]').length).toBeGreaterThan(0);
  });
});
