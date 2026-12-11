import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { Scintigram } from '../src/components/visual/Scintigram';
import { SCINTIGRAM_RAMPS } from '../src/lib/palette';
import { CASES } from '../src/content/academy';
import { PROCEDURES } from '../src/content/procedures';
import type { CaseImage } from '../src/lib/types';

/**
 * The synthetic image is the first thing a visitor sees on the home page and in
 * every case. It used to be a silhouette with a few blurred circles on a colour
 * gradient, and "alle afbeeldingen lijken nep" was a fair review: a gradient
 * colours by *position*, so the same uptake on the left and the right got two
 * different colours, and nothing about the picture looked like an acquisition.
 *
 * These tests pin the properties that make it read as a scan, because they are
 * invisible in a type system and easy to regress:
 *   - intensity maps to colour (a table transfer), not position (a gradient);
 *   - there is grain, and it is deterministic;
 *   - window/level changes the pixels;
 *   - no NaN or `undefined` can reach an attribute.
 *
 * They do not judge whether it looks good — that is what the screenshot is for.
 */

const image: CaseImage = {
  pattern: 'wholebody',
  hotspots: [
    { x: 0.5, y: 0.63, r: 0.05, intensity: 0.9, label: 'Blaas' },
    { x: 0.47, y: 0.48, r: 0.03, intensity: 0.8 },
  ],
  defects: [{ x: 0.6, y: 0.3, r: 0.04 }],
  window: { level: 0.5, width: 0.7 },
};

const markup = (props: Parameters<typeof Scintigram>[0]) =>
  renderToStaticMarkup(createElement(Scintigram, props));

describe('synthetic scintigram', () => {
  it('maps intensity to colour instead of laying a gradient over the image', () => {
    const html = markup({ image, tracer: '99mTc-MDP', label: '' });
    // The colour map is a table transfer on the greyscale uptake…
    expect(html).toMatch(/<feFuncR type="table" tableValues="[\d. ]+"/);
    // …and there is no position-dependent gradient standing in for it.
    expect(html).not.toMatch(/<linearGradient[^>]*>\s*<stop/);
  });

  it('has grain: a detector counts photons', () => {
    const html = markup({ image, label: '' });
    expect(html).toContain('feTurbulence');
    // Grain off means the picture is smoother than a real acquisition; the prop
    // has to actually remove it, or thumbnails pay for a filter they do not show.
    const quiet = markup({ image, label: '', noise: false });
    expect(quiet).not.toContain('feTurbulence');
  });

  it('is deterministic: the same input renders the same markup', () => {
    // The prerender, the screenshot and any future visual diff all rely on this.
    expect(markup({ image, label: '' })).toBe(markup({ image, label: '' }));
  });

  it('changes when the window changes, without touching the data', () => {
    const wide = markup({ image, label: '', window: { level: 0.5, width: 1 } });
    const narrow = markup({ image, label: '', window: { level: 0.5, width: 0.3 } });
    const slope = (html: string) =>
      Number(html.match(/<feFuncR type="linear" slope="([\d.]+)"/)![1]);
    expect(slope(narrow)).toBeGreaterThan(slope(wide));
    // Same lesions, same organ geometry: only the display changed.
    expect(narrow.match(/<ellipse/g)!.length).toBe(wide.match(/<ellipse/g)!.length);
  });

  it('never emits NaN or undefined into an attribute', () => {
    for (const teachingCase of CASES) {
      const html = markup({ image: teachingCase.images[0], label: '' });
      expect(html, teachingCase.id).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('gives every pattern its own uptake map, not a generic body', () => {
    // The patterns exist because a thyroid scan and a whole-body bone scan are
    // different pictures. If they rendered the same regions the pattern field
    // would be decoration.
    const drawn = new Set<string>();
    for (const teachingCase of CASES) {
      const html = markup({ image: teachingCase.images[0], label: '' });
      const shapes = [...html.matchAll(/<(?:ellipse|circle)[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"/g)]
        .map((m) => `${m[1]},${m[2]}`)
        .join(' ');
      drawn.add(shapes);
    }
    expect(drawn.size).toBeGreaterThanOrEqual(new Set(CASES.map((c) => c.images[0].pattern)).size);
  });

  it('draws every lesion the case describes', () => {
    // A lesion that silently does not render means the reader is asked about
    // something they cannot see, which is the worst kind of teaching case.
    const html = markup({ image, label: '' });
    const lesions = html.match(/filter="url\(#lesion-[^)]+\)"[^>]*>([\s\S]*?)<\/g>/)?.[1] ?? '';
    expect(lesions.match(/<ellipse/g)?.length ?? 0).toBe(image.hotspots.length);

    // With nothing to point at, the whole lesion filter is left out — an unused
    // filter is still built by the renderer for every image on the page.
    const empty = markup({ image: { pattern: 'brain', hotspots: [] }, label: '' });
    expect(empty).not.toContain('lesion-');
  });

  it('is labelled for a screen reader unless it is decoration', () => {
    const labelled = markup({ image, label: 'Synthetisch botscan' });
    expect(labelled).toContain('role="img"');
    expect(labelled).toContain('aria-label="Synthetisch botscan"');
    // `aria-hidden` + `role="img"` with no name is an axe violation, so the
    // decorative variant must drop the role entirely.
    const decorative = markup({ image, label: '' });
    expect(decorative).toContain('aria-hidden="true"');
    expect(decorative).not.toContain('role="img"');
  });

  it('uses the ramp the modality is read on', () => {
    // PSMA and FDG are read on the hot-iron map at every workstation; a bone scan
    // is printed warm grey. Picking the house colour for a clinical image is what
    // made it look like a poster.
    const ramps = (html: string) => {
      const tables = [...html.matchAll(/tableValues="([\d. ]+)"/g)].map((m) => m[1]);
      return tables.join('|');
    };
    const pet = ramps(markup({ image, tracer: '18F-PSMA-1007', label: '' }));
    const bone = ramps(markup({ image, tracer: '99mTc-MDP', label: '' }));
    expect(pet).not.toBe(bone);
    // An explicit colormap wins over the tracer default.
    const explicit = ramps(markup({ image, tracer: '18F-FDG', colormap: 'grey', label: '' }));
    const grey = ramps(markup({ image, colormap: 'grey', label: '' }));
    expect(explicit).toBe(grey);
  });

  it('ships every ramp the renderer can ask for', () => {
    for (const [name, ramp] of Object.entries(SCINTIGRAM_RAMPS)) {
      expect(ramp.length, name).toBeGreaterThanOrEqual(5);
      for (const colour of ramp) expect(colour, name).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('survives being rendered for every procedure card', () => {
    // Procedure cards pick a pattern from the category; a category without a
    // pattern used to fall through to a body that did not exist.
    for (const procedure of PROCEDURES) {
      const html = markup({
        image: { pattern: 'wholebody', hotspots: [] },
        tracer: procedure.tracer,
        label: '',
      });
      expect(html.length, procedure.slug).toBeGreaterThan(500);
    }
  });
});
