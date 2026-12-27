import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { describe, expect, it, vi } from 'vitest';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { FeaturedProcedures } from '../src/components/sections/FeaturedProcedures';
import { TheranosticsFeature } from '../src/components/sections/TheranosticsFeature';
import { DoseScale } from '../src/components/visual/DoseScale';
import { TherapyPage } from '../src/pages/TherapyPage';

// Inspect the source passed to the illustration, not the medical accuracy of an image.
vi.mock('../src/components/visual/Scintigram', () => ({
  Scintigram: ({ tracer, label }: { tracer?: string; label?: string }) => (
    <span data-illustration="true" data-tracer={tracer} data-label={label} />
  ),
}));

function documentFor(content: React.ReactNode, path = '/') {
  return new JSDOM(renderToStaticMarkup(<StaticRouter location={path}>{content}</StaticRouter>))
    .window.document;
}

describe('zorgvuldige presentatie op homepage en behandelpagina', () => {
  it('labels the featured illustrations and uses the corresponding procedure tracer', () => {
    const doc = documentFor(<FeaturedProcedures />);
    expect(doc.body.textContent).toContain('synthetische illustraties, geen patiëntbeelden');
    expect(doc.body.textContent).not.toContain('De meest uitgevoerde scans');
    const cards = [...doc.querySelectorAll('a[href^="/onderzoeken/"]')];
    expect(cards).toHaveLength(6);
    for (const card of cards) {
      const slug = card.getAttribute('href')?.split('/').pop();
      const procedure = PROCEDURES.find((item) => item.slug === slug);
      expect(procedure).toBeDefined();
      expect(card.querySelector('[data-illustration]')?.getAttribute('data-tracer')).toBe(
        procedure?.tracer
      );
    }
  });

  it('keeps the PSMA example and its treatment link consistent without suggesting real images', () => {
    const doc = documentFor(<TheranosticsFeature />);
    const illustrations = [...doc.querySelectorAll('[data-illustration]')];
    expect(illustrations.map((el) => el.getAttribute('data-tracer'))).toEqual([
      '68Ga-PSMA-11',
      '177Lu-PSMA-617',
    ]);
    for (const el of illustrations) expect(el.getAttribute('data-label')).toContain('Synthetische');
    expect(doc.querySelector('a[href="/therapie#therapy-lu-psma"]')).not.toBeNull();
    expect(doc.body.textContent).toContain('synthetische illustraties · geen patiëntbeelden');
    expect(doc.body.textContent).not.toContain('zelfde molecuul');
  });

  it('presents reference doses as a non-interactive list and not as therapy doses', () => {
    const doc = documentFor(<DoseScale />);
    const rows = [...doc.querySelectorAll('li')];
    expect(rows).toHaveLength(10);
    expect(doc.querySelectorAll('li[tabindex]')).toHaveLength(0);
    for (const row of rows) expect(row.textContent).toContain('mSv');
    expect(doc.body.textContent).toContain('geen persoonlijke dosis');
    expect(doc.body.textContent).toContain(
      'deskundige beoordeling van deze vergelijking zijn niet vastgelegd'
    );
    expect(doc.body.textContent).not.toContain('honderden mSv');
  });

  it('exposes the undocumented treatment review status and keeps the work list complete', () => {
    const doc = documentFor(<TherapyPage />, '/therapie');
    const status = doc.querySelector('#therapy-editorial')?.closest('section')?.textContent;
    expect(status).toContain('niet per behandeling vastgelegd');
    expect(status).toContain('instructies van uw eigen afdeling');
    expect(status).toContain('Dit zegt niet of eerder een beoordeling heeft plaatsgevonden');
    const backlog = readFileSync('docs/behandelingen-redactie.md', 'utf8');
    for (const therapy of THERAPIES) expect(backlog).toContain(`\`${therapy.slug}\``);
    expect(doc.body.textContent).toContain(
      'Volg altijd de persoonlijke instructies van uw eigen afdeling'
    );
    expect(doc.body.textContent).not.toContain('Dat voorkomt onnodige behandelingen');
  });
});
