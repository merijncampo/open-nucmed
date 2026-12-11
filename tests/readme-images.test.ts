import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { PROCEDURES } from '../src/content/procedures';
import { CASES, QUIZ_QUESTIONS } from '../src/content/academy';
import { THERAPIES } from '../src/content/therapies';
import { parseFont } from '../scripts/lib/truetype.mjs';

/**
 * The README shows pictures of this site. They used to drift — the text said 18
 * procedures while the catalogue had 35, and "nine cases" when there were eighteen
 * — because they were captured by hand. A test cannot prove a picture is beautiful,
 * but it can prove the pipeline works, the font subset still has every glyph the
 * copy needs, and the numbers on the images agree with the content.
 */
describe('README images', () => {
  const readme = readFileSync('README.md', 'utf8');

  it('references every rendered screenshot, and nothing that does not exist', () => {
    const referenced = [...readme.matchAll(/src="(docs\/assets\/[^"]+)"/g)].map(
      (match) => match[1]
    );
    expect(referenced.length).toBeGreaterThan(5);
    for (const path of referenced) {
      // A README image that 404s is a broken product page, not a broken link.
      expect(statSync(path).size, path).toBeGreaterThan(2000);
    }
  });

  it('does not repeat a count that the content already knows', () => {
    // "18 procedures" and "nine cases" are the two that went stale.
    expect(readme).not.toMatch(/\b18 procedures\b/);
    expect(readme).not.toMatch(/nine synthetic teaching cases/i);
    expect(readme).toContain(`${PROCEDURES.length} studies`);
    expect(readme).toContain(`${CASES.length} synthetic teaching cases`);
  });

  it('states the numbers the content layer actually has', () => {
    expect(readme).toContain(`| Procedures | ${PROCEDURES.length} |`);
    expect(readme).toContain(`| Therapies | ${THERAPIES.length} |`);
    expect(readme).toContain(`| Quiz questions | ${QUIZ_QUESTIONS.length} |`);
  });

  it('ships the font subset the renderer needs, with every glyph the copy uses', () => {
    for (const file of ['PlusJakartaSans-ExtraBold', 'Inter-Regular']) {
      const font = parseFont(readFileSync(`scripts/assets/fonts/${file}.ttf`) as unknown as Buffer);
      expect(font.unitsPerEm, file).toBeGreaterThan(500);
      for (const char of 'Nucleaire geneeskunde 1234567890 ÀÉëï–—’“”·±×') {
        expect(font.has(char), `${file} mist ${char}`).toBe(true);
      }
      expect(font.advance('N'), file).toBeGreaterThan(300);
    }
  });

  it('renders a page from content, at device scale, without a browser', async () => {
    // The whole set takes ~10 s, which is a CI job (`screenshots.yml --check`), not
    // a unit test. Here: one page, rendered the same way, to prove the two layers
    // (content → layout → PNG) still fit together.
    const { renderPage } = await import('../scripts/lib/site-render.mjs');
    const image = renderPage('procedures', {
      counts: { procedures: PROCEDURES.length, therapies: 8, hospitals: 24, pages: 128 },
      systems: 9,
      announcement: 'test',
      facets: {
        categories: [{ id: 'alle', label: `Alle ${PROCEDURES.length}` }],
        systems: [{ id: 'alle', label: `Alle stelsels ${PROCEDURES.length}` }],
      },
      featured: [],
    });
    // 2× the 1280 CSS box, so the README's downscale starts from sharp edges.
    expect(image.width).toBe(2560);
    expect(image.height).toBe(1600);
  });

  it('fills the frame instead of returning a blank canvas', async () => {
    const { renderPage } = await import('../scripts/lib/site-render.mjs');
    const image = renderPage('home', {
      counts: { procedures: PROCEDURES.length, therapies: 8, hospitals: 24, pages: 128 },
      heroLink: 'test',
      trust: [],
    });
    let inked = 0;
    for (let i = 0; i < image.pixels.length; i += 4) {
      if (image.pixels[i] < 250 || image.pixels[i + 1] < 250 || image.pixels[i + 2] < 250) inked++;
    }
    expect(inked / (image.width * image.height)).toBeGreaterThan(0.05);
  });
});
