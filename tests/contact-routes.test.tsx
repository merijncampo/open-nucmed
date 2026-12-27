import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { ContactPage } from '../src/pages/ContactPage';
import { PartnersPage } from '../src/pages/PartnersPage';
import { buildSchema } from '../src/lib/schema';

function render(node: React.ReactNode) {
  return new JSDOM(renderToStaticMarkup(<StaticRouter location="/">{node}</StaticRouter>)).window
    .document;
}

describe('contact and disclosure routes', () => {
  it('explains that issues are public and offers no unconfirmed email or simulated form', () => {
    const doc = render(<ContactPage />);
    expect(doc.body.textContent).toContain('GitHub-issues zijn openbaar');
    expect(doc.body.textContent).toContain('geen bevestigd e-mailadres');
    expect(doc.body.textContent).toContain('geen bevestigde privé-meldroute');
    expect(doc.querySelector('form')).toBeNull();
    expect(doc.querySelector('a[href^="mailto:"]')).toBeNull();
    for (const template of ['medische-fout.yml', 'bug.yml', 'samenwerking.yml']) {
      expect(doc.querySelector(`a[href$="template=${template}"]`)).not.toBeNull();
    }
  });

  it('uses public collaboration issues without inventing a payment or email destination', () => {
    const doc = render(<PartnersPage />);
    expect(doc.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(doc.body.textContent).toContain('geen bevestigd donatiekanaal');
    expect(doc.querySelector('a[href$="template=samenwerking.yml"]')).not.toBeNull();
  });

  it('does not invent an email address or a legal nonprofit/funder in organization metadata', () => {
    const schema = buildSchema({
      url: 'https://example.org/samenwerken',
      site: { name: 'Example', url: 'https://example.org' },
      breadcrumbs: [],
      page: { title: 'Samenwerken', description: 'Voorbeeld' },
      organization: {
        github: 'https://github.com/example/example',
        license: 'https://example.org/license',
      },
    });
    const serialized = JSON.stringify(schema);
    expect(serialized).not.toContain('email');
    expect(serialized).not.toContain('nonprofitStatus');
    expect(serialized).not.toContain('"funding"');
  });
});
