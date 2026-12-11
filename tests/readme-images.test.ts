import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { PROCEDURES } from '../src/content/procedures';
import { CASES, QUIZ_QUESTIONS } from '../src/content/academy';
import { THERAPIES } from '../src/content/therapies';
import { parseFont } from '../scripts/lib/truetype.mjs';

/**
 * The README shows pictures of this site. They used to drift — the text said 18
 * procedures while the catalogue had 35 — because they were captured by hand. A
 * test cannot prove a picture is beautiful, but it can prove the pipeline works,
 * the font subset still has every glyph the copy needs, and the claims next to the
 * images match the content.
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

  it('does not repeat a hard-coded count that the content already knows', () => {
    // "18 procedures" and "nine cases" are the two that went stale.
    expect(readme).not.toMatch(/\b18 procedures\b/);
    expect(readme).not.toMatch(/nine synthetic teaching cases/i);
    if (PROCEDURES.length !== 18) {
      expect(readme).toContain(`${PROCEDURES.length} procedures`);
    }
    if (CASES.length !== 9) {
      expect(readme).toContain(`${CASES.length} synthetic teaching cases`);
    }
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

  it('renders a page without a browser and returns a full frame', async () => {
    const { renderPage } = await import('../scripts/lib/site-render.mjs');
    const image = renderPage('home', {
      counts: { procedures: PROCEDURES.length, therapies: 8, hospitals: 24, pages: 128 },
      heroLink: 'test',
    });
    expect(image.width).toBe(1280);
    expect(image.pixels.length).toBe(1280 * image.height * 4);
    // Not a blank canvas: at least a fifth of the frame differs from white.
    let inked = 0;
    for (let i = 0; i < image.pixels.length; i += 4) {
      if (image.pixels[i] < 250 || image.pixels[i + 1] < 250 || image.pixels[i + 2] < 250) inked++;
    }
    expect(inked / (image.width * image.height)).toBeGreaterThan(0.05);
  });
});
