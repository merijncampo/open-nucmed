import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { GithubDecisionsPage } from '../src/pages/GithubDecisionsPage';
import { GITHUB_DECISIONS } from '../src/content/github';

describe('GitHub projectpagina', () => {
  const dom = new JSDOM(
    renderToStaticMarkup(
      <StaticRouter location="/over/github">
        <GithubDecisionsPage />
      </StaticRouter>
    )
  );
  const document = dom.window.document;

  it('biedt werkende inhoudsankers en uitklapbare afwegingen', () => {
    for (const id of [
      'routes',
      'aan',
      'meedoen',
      'steun',
      'automatisering',
      'uit',
      'minuten',
      'controleren',
    ]) {
      expect(
        document.querySelectorAll(`nav[aria-label="Op deze pagina"] a[href="#${id}"]`).length
      ).toBe(1);
      expect(document.querySelectorAll(`[id="${id}"]`).length).toBe(1);
    }
    for (const group of GITHUB_DECISIONS) {
      expect(document.querySelector(`details#${group.id} summary`)?.textContent).toContain(
        group.label
      );
      for (const decision of group.decisions)
        expect(document.querySelector(`details#${group.id}`)?.textContent).toContain(
          decision.feature
        );
    }
  });

  it('groepeert de navigatie op doel en volgt de volgorde van de pagina', () => {
    const nav = document.querySelector('nav[aria-label="Op deze pagina"]');
    const groups = [...(nav?.querySelectorAll('div > div') ?? [])];
    expect(groups.map((group) => group.querySelector('p')?.textContent)).toEqual([
      'Meedoen',
      'Hoe het project werkt',
      'Verdieping',
    ]);
    const ids = [...(nav?.querySelectorAll('a') ?? [])].map((link) =>
      link.getAttribute('href')?.slice(1)
    );
    expect(ids).toEqual([
      'routes',
      'meedoen',
      'steun',
      'aan',
      'automatisering',
      'uit',
      'minuten',
      'controleren',
    ]);
    const targets = ids.map((id) => document.getElementById(id!));
    for (let i = 1; i < targets.length; i++) {
      expect(targets[i - 1]?.compareDocumentPosition(targets[i]!)).toBe(
        dom.window.Node.DOCUMENT_POSITION_FOLLOWING
      );
    }
    const contribute = document.querySelector('#meedoen')?.textContent ?? '';
    expect(contribute).toContain('Medische inhoud vraagt menselijke beoordeling en een bron');
    expect(contribute).toContain('Plaats nooit patiëntgegevens');
    expect(contribute).toContain('Plaats beveiligingsproblemen niet openbaar');
  });

  it('biedt concrete bijdragen zonder privégegevens te vragen', () => {
    const routes = document.querySelector('#routes');
    expect(routes?.querySelectorAll('li')).toHaveLength(3);
    expect(routes?.textContent).toContain('GitHub-issues zijn openbaar');
    expect(routes?.textContent).toContain('deskundige beoordeling');
    expect(
      routes?.querySelector('a[href$="/issues/new?template=medische-fout.yml"]')
    ).not.toBeNull();
    expect(
      routes?.querySelector('a[href$="/issues/new?template=samenwerking.yml"]')
    ).not.toBeNull();
    expect(routes?.querySelector('a[href$="/blob/main/CONTRIBUTING.md"]')).not.toBeNull();
    expect(routes?.querySelector('a[href$="/blob/main/SECURITY.md"]')).not.toBeNull();
    expect(
      document.querySelector('a[href="https://github.com/merijncampo/open-nucmed"]')
    ).not.toBeNull();
  });

  it('biedt echte steunroutes en laat zien welke bots in de code staan', () => {
    expect(document.querySelectorAll('#steun a[href="/samenwerken#steunen"]')).toHaveLength(1);
    expect(document.querySelectorAll('#steun a[href$="/issues/new/choose"]')).toHaveLength(1);
    expect(document.querySelector('#steun')?.textContent).not.toMatch(/doneer nu|buy me a coffee/i);
    for (const name of [
      'Dependabot',
      'PR-labeler',
      'Linkcontrole',
      'Workflowcontrole',
      'CodeQL (handmatig)',
    ]) {
      expect(document.querySelector('#automatisering')?.textContent).toContain(name);
    }
    expect(document.querySelector('#automatisering')?.textContent).toContain(
      'Een geslaagde run betekent niet'
    );
    expect(
      document.querySelector('#automatisering a[href$="/actions/workflows/codeql-manual.yml"]')
    ).not.toBeNull();
    expect(
      document.querySelectorAll('#automatisering a[href*="/blob/main/.github/"]')
    ).toHaveLength(5);
  });

  it('maakt herkomst en beperkingen van cijfers en instellingen duidelijk', () => {
    const text = document.body.textContent ?? '';
    expect(text).toContain('geen actuele maandmeter of factuur');
    expect(text).toContain('niet onafhankelijk gecontroleerd');
    expect(text).toContain('geen live overzicht');
    expect(text).toContain('Afgeronde jobminuten');
    expect(text).not.toContain('Gefactureerde minuten');
    expect(
      document.querySelectorAll(
        'a[href="https://docs.github.com/en/billing/concepts/product-billing/github-actions"]'
      ).length
    ).toBe(1);
    expect(document.querySelectorAll('a[href$="/blob/main/SECURITY.md"]').length).toBeGreaterThan(
      0
    );
  });
});
