import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { PROCEDURES } from '../src/content/procedures';
import { CASES, QUIZ_QUESTIONS } from '../src/content/academy';
import { THERAPIES } from '../src/content/therapies';
import { parseFont } from '../scripts/lib/truetype.mjs';
import { SITE } from '../src/content/site';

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

  it('draws the same name the site shows', async () => {
    // The renderer is plain `.mjs` and cannot import the `.ts` content module, so
    // the name is written twice. This is the check that keeps the two equal: a
    // rename that updates `SITE.name` and not the screenshots (or the reverse)
    // would otherwise ship pictures with a different name than the header.
    const { SITE_NAME } = await import('../scripts/lib/site-render.mjs');
    expect(SITE_NAME).toBe(SITE.name);
    expect(SITE.name).toBe('Nucleaire Geneeskunde Info');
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

  /**
   * The dark capture is what `docs/ontwerp.md` shows for the theme. It is generated
   * by the same renderer, so the risk is not "the CSS is wrong" but "the picture
   * claims a dark page while drawing the light one": a ground that stayed white, or
   * a heading that stayed dark. Both are measured here.
   */
  it('draws the dark theme on a dark ground with light type', async () => {
    const { renderPage } = await import('../scripts/lib/site-render.mjs');
    const data = {
      counts: { procedures: PROCEDURES.length, therapies: 8, hospitals: 24, pages: 129 },
      heroLink: 'test',
      trust: [],
    };
    const light = renderPage('home', data);
    const dark = renderPage('home', data, { theme: 'dark' });
    const at = (image: { width: number; pixels: Uint8Array }, x: number, y: number) => {
      const i = (y * image.width + x) * 4;
      return [image.pixels[i], image.pixels[i + 1], image.pixels[i + 2]];
    };
    const luminance = (rgb: number[]) => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];

    // The plate above the header (y < 68 device px), then the hero ground far
    // below the headline: the two surfaces a theme has to get right.
    const lightGround = at(light, 2400, 1500);
    const darkGround = at(dark, 2400, 1500);
    expect(luminance(lightGround)).toBeGreaterThan(200);
    expect(luminance(darkGround)).toBeLessThan(60);

    // The ink of the headline: "Nucleaire" starts at the 56 CSS px margin and is
    // 84 px tall on a 250 px baseline, so a point at (70, 240) CSS is inside the N.
    const lightInk = at(light, 140, 480);
    const darkInk = at(dark, 140, 480);
    expect(luminance(lightInk)).toBeLessThan(120);
    expect(luminance(darkInk)).toBeGreaterThan(150);
  });

  it('keeps the plate dark in the dark capture', async () => {
    const { renderPage } = await import('../scripts/lib/site-render.mjs');
    const dark = renderPage(
      'home',
      { counts: { procedures: 1 }, heroLink: 't', trust: [] },
      {
        theme: 'dark',
      }
    );
    // The announcement bar is the top 34 CSS px; at 2× that is y < 68.
    const i = (20 * dark.width + 400) * 4;
    expect(dark.pixels[i]).toBeLessThan(40);
    expect(dark.pixels[i + 1]).toBeLessThan(40);
    expect(dark.pixels[i + 2]).toBeLessThan(50);
  });
});
