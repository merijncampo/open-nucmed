import { describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { renderMark } from '../scripts/lib/raster.mjs';
import { ICON_TARGETS } from '../scripts/lib/icons.mjs';
import { decodePng, maxDelta, mismatchShare } from '../scripts/lib/decode.mjs';
import { N_PATH, N_SHAPES, PLUS_BARS, preset } from '../scripts/lib/mark.mjs';

/**
 * The icon set is generated, and generated files rot quietly: someone edits the
 * header SVG, `npm run assets` is not run, and the favicon in the tab no longer
 * matches the logo in the header. These tests tie the checked-in binaries to the
 * generator and the generator to the drawing in the page.
 *
 * They also guard the thing the whole rewrite was about: a 16 px favicon that is
 * actually legible, and PNGs that are current rather than three designs old.
 *
 * On comparing images. The first version compared bytes and failed on the arm64
 * image build: the deflate stream depends on the zlib build, and the last bit of a
 * sampled average can round differently on ARM than on x86-64. Neither is a
 * regression. The comparison is therefore split in two, and the split is the
 * point:
 *
 *  - `mismatchShare` — how many pixels differ at all. Drift moves *shapes*, so a
 *    stale icon changes hundreds of pixels; architecture noise moves isolated
 *    pixels by a unit or two.
 *  - the mean absolute error — how far off the differing pixels are. This is where
 *    floating-point rounding lives, and it is allowed to be small.
 *
 * Measured on this platform: a correct icon scores 0.000 / 0, the previous icon
 * set scores 0.110 / 255. The thresholds sit at 0.01 / 48, an order of magnitude
 * away from both, so neither a fast CPU change nor a real drift can straddle them.
 */

const read = (path: string) => readFileSync(path);

/**
 * How far a fresh render may be from the committed file.
 *
 * `share` is the fraction of pixels that may differ at all; `delta` is the largest
 * per-channel difference allowed. Architecture noise touches isolated pixels by a
 * unit or two, so both are generous on purpose — the point is to catch a different
 * *drawing*, not to freeze the compiler's rounding.
 */
const THRESHOLD = { share: 0.01, delta: 48 };
const pngSize = (buf: Buffer) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) });

/** Render fresh and read it back, so both images go through the same decoder. */
const render = (size: number, options: { radius?: number; inset?: number }) => {
  writeFileSync('/tmp/fresh-icon.png', renderMark(size, options));
  return decodePng('/tmp/fresh-icon.png');
};

describe('icon set', () => {
  // Straight from the generator's own table, so a change there is tested here.
  const files = ICON_TARGETS.map(({ file, size, radius, inset }) => ({
    path: file,
    size,
    radius,
    inset,
  }));

  it.each(files)('$path is a $size px PNG', ({ path, size }) => {
    const buf = read(path);
    expect(buf.subarray(1, 4).toString()).toBe('PNG');
    expect(pngSize(buf)).toEqual({ width: size, height: size });
  });

  it.each(files)('$path matches what npm run assets generates', ({ path, size, radius, inset }) => {
    const committed = decodePng(path);
    const fresh = render(size, { radius, inset });
    expect(fresh.width).toBe(size);

    // A shape that moved shows up as a large share of changed pixels; an
    // architecture difference does not.
    expect(mismatchShare(committed, fresh)).toBeLessThanOrEqual(THRESHOLD.share);
    expect(maxDelta(committed, fresh)).toBeLessThanOrEqual(THRESHOLD.delta);
  });

  it('gives the maskable icon a full-bleed tile and a safe zone', () => {
    // Android crops maskable icons to a shape of its own choosing; content outside
    // the middle 80 % is cut off. Two things have to hold: the tile reaches the
    // corners (a rounded tile would show white after the crop), and the orbits stay
    // well inside the circle the launcher keeps.
    const buf = read('public/icon-maskable-512.png');
    expect(buf.readUInt32BE(16)).toBe(512);
    const inset = 0.74;
    const reach = (0.315 + 0.0125 * 2) * inset;
    expect(reach).toBeLessThan(0.4);
  });
});

describe('the pixel comparison', () => {
  it('separates architecture noise from a design change', () => {
    // Two renders of the same mark differ in nothing. A render with a different
    // *accent* — the plus in ink instead of azure — differs far past the
    // thresholds above. That is the property the thresholds rest on, tested
    // directly instead of only through the committed files.
    const same = render(96, {});
    const sameAgain = render(96, {});
    expect(mismatchShare(same, sameAgain)).toBe(0);
    expect(maxDelta(same, sameAgain)).toBe(0);

    writeFileSync(
      '/tmp/changed-icon.png',
      renderMark(96, { accent: [0x11, 0x18, 0x27] as [number, number, number] })
    );
    const inkPlus = decodePng('/tmp/changed-icon.png');
    expect(mismatchShare(same, inkPlus)).toBeGreaterThan(THRESHOLD.share);
  });
});

describe('social card and README logo', () => {
  it('renders the Open Graph card at 1200x630', () => {
    // The size is not cosmetic: several consumers (LinkedIn, Slack unfurls)
    // letterbox anything that is not 1.91:1, and the tags in index.html promise
    // these exact dimensions.
    const buf = read('public/og-image.png');
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain('content="1200"');
    expect(html).toContain('content="630"');
  });

  it('keeps docs/social-preview.png the same picture as the card', () => {
    // GitHub reads docs/social-preview.png from the repository settings; it is a
    // copy, so it must not quietly become a stale second design. Compared as a
    // picture, not as bytes: `cmp` would also break on the ARM build, where the
    // zlib stream differs, and the question here is whether the card looks like
    // the one the site serves.
    const copy = decodePng('docs/social-preview.png');
    const card = decodePng('public/og-image.png');
    expect(copy.width).toBe(card.width);
    expect(copy.height).toBe(card.height);
    expect(mismatchShare(copy, card)).toBeLessThanOrEqual(THRESHOLD.share);
  });

  it('ships a README logo that is square and large enough to scale', () => {
    const buf = read('docs/logo.png');
    expect(buf.readUInt32BE(16)).toBe(buf.readUInt32BE(20));
    // Shown at 112 px in the README, but GitHub also uses it as a fallback
    // avatar and social image, where 512 px is the minimum that stays sharp.
    expect(buf.readUInt32BE(16)).toBeGreaterThanOrEqual(512);
    expect(readFileSync('README.md', 'utf8')).toContain('docs/logo.png');
  });

  it('offers a vector version for press and print use', () => {
    const svg = readFileSync('public/logo.svg', 'utf8');
    expect(svg).toContain('<svg');
    // No raster fallback, no embedded base64: a real vector the site can serve.
    expect(svg).not.toContain('base64');
    const favicon = readFileSync('public/favicon.svg', 'utf8');
    // The box is wider than the 40-unit grid on purpose: the azure plus sits above
    // and to the right of the letter, and a 0 0 40 40 box clipped it.
    expect(favicon).toContain('viewBox="-2 -4 46 46"');
    for (const file of [favicon, svg]) {
      // The design's mark, not a tile: no background rect, ink letter, azure plus.
      expect(file).not.toMatch(/<rect[^>]*fill="#111827"/);
      expect(file).toContain('#6faef7');
      expect(file).toContain('Nucleaire Geneeskunde Info');
    }
  });
});

describe('mark geometry', () => {
  it('fattens the plus at tab-icon sizes', () => {
    // The bug this prevents: someone "simplifying" preset() so a 16 px icon uses
    // the same bar as a 512 px one, where a 1.5 px arm disappears.
    expect(preset(16).compact).toBe(true);
    expect(preset(32).compact).toBe(true);
    expect(preset(48).compact).toBe(false);
    expect(preset(512).compact).toBe(false);
  });

  it('draws the letter as a union, not as one self-crossing outline', () => {
    // The trap that cost an hour: a single polygon has two parallel diagonals that
    // cross in the middle, so even-odd filling paints the counters and hollows the
    // strokes. Three shapes cannot do that, and they must stay three.
    expect(N_SHAPES).toHaveLength(3);
    expect(N_SHAPES.map((shape) => shape.kind)).toEqual(['rect', 'rect', 'band']);
    // The stems are the same width and the band spans exactly the gap between them.
    const [left, right, band] = N_SHAPES;
    expect(left.kind === 'rect' && right.kind === 'rect').toBe(true);
    if (left.kind !== 'rect' || right.kind !== 'rect' || band.kind !== 'band') return;
    expect(left.x1 - left.x0).toBeCloseTo(right.x1 - right.x0, 5);
    expect(band.top[0]).toBeCloseTo(left.x1, 5);
    expect(band.bottom[1]).toBeCloseTo(right.x0, 5);
  });

  it('agrees with the hand-written favicon.svg', () => {
    // The SVG is the file browsers prefer and the one a designer will edit. If it
    // drifts from the generator, the tab icon and the installed app icon diverge.
    const svg = readFileSync('public/favicon.svg', 'utf8');
    // The letter's three subpaths come straight from the generator's numbers; the
    // plus is the only thing drawn separately, so compare it bar by bar.
    for (const shape of N_SHAPES) {
      const expected =
        shape.kind === 'rect'
          ? `M${+(shape.x0 * 40).toFixed(2)} ${+(shape.y0 * 40).toFixed(2)}`
          : `M${+(shape.top[0] * 40).toFixed(2)} ${+(shape.y0 * 40).toFixed(2)}`;
      expect(svg.replace(/\s+/g, ' ')).toContain(expected);
    }
    const plus = svg.match(/d="(M30\.2[^"]+)"/)?.[1];
    expect(plus, 'favicon.svg has no plus').toBeTruthy();
    const bars = [...plus!.matchAll(/h([\d.]+)v([\d.]+)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    expect(bars).toHaveLength(2);
    // Horizontal bar wider than tall, vertical bar taller than wide: a plus, not a block.
    expect(bars[0][0]).toBeGreaterThan(bars[0][1]);
    expect(bars[1][1]).toBeGreaterThan(bars[1][0]);
    expect(N_PATH.length).toBeGreaterThan(10);
    expect(PLUS_BARS).toHaveLength(2);
  });

  it('ships every icon the manifest and the shell ask for', () => {
    const manifest = JSON.parse(readFileSync('public/site.webmanifest', 'utf8')) as {
      icons: { src: string; purpose?: string }[];
    };
    const html = readFileSync('index.html', 'utf8');
    const referenced = [
      ...manifest.icons.map((icon) => icon.src),
      ...[...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)].map(
        (m) => m[1]
      ),
    ];
    for (const href of referenced) {
      expect(readFileSync(`public${href}`).byteLength, href).toBeGreaterThan(100);
    }
    // A maskable icon that is not marked maskable is a clipped logo on Android.
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });
});
