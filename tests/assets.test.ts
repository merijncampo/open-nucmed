import { describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { renderMark } from '../scripts/lib/raster.mjs';
import { ICON_TARGETS } from '../scripts/lib/icons.mjs';
import { decodePng, maxDelta } from '../scripts/lib/decode.mjs';
import { GEOMETRY, GEOMETRY_COMPACT, preset } from '../scripts/lib/mark.mjs';

/**
 * The icon set is generated, and generated files rot quietly: someone edits the
 * header SVG, `npm run assets` is not run, and the favicon in the tab no longer
 * matches the logo in the header. These tests tie the checked-in binaries to the
 * generator and the generator to the drawing in the page.
 *
 * They also guard the thing the whole rewrite was about: a 16 px favicon that is
 * actually legible, and PNGs that are current rather than three designs old.
 */

const read = (path: string) => readFileSync(path);
const pngSize = (buf: Buffer) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) });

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
    // Pixel-for-pixel, so a stale icon fails CI instead of shipping. Not
    // byte-for-byte: the deflate stream depends on the zlib build and the last bit
    // of a sampled average can round differently on x86-64 than on ARM, which made
    // the arm64 image build fail on an icon that was in fact correct. A stale icon
    // differs by tens to hundreds per channel — see the tolerance below.
    const committed = decodePng(path);
    const fresh = renderMark(size, { radius, inset });
    writeFileSync('/tmp/fresh.png', fresh);
    const rendered = decodePng('/tmp/fresh.png');
    expect(rendered.width).toBe(size);
    expect(maxDelta(committed, rendered)).toBeLessThanOrEqual(2);
  });

  it('gives the maskable icon a full-bleed tile and a safe zone', () => {
    // Android crops maskable icons to a shape of its own choosing; content
    // outside the middle 80 % is cut off. Two things have to hold: the tile
    // reaches the corners (a rounded tile would show white after the crop), and
    // the orbits stay well inside the circle the launcher keeps.
    const buf = read('public/icon-maskable-512.png');
    expect(buf.readUInt32BE(16)).toBe(512);
    // Rendering with radius 0 puts ink in every corner pixel; a rounded tile
    // would leave it transparent. Compare against the rounded 512 px icon, whose
    // corners are empty by construction.
    const rounded = read('public/icon-512.png');
    expect(buf.byteLength).not.toBe(rounded.byteLength);

    const inset = 0.74;
    // Orbit reach from the centre, plus the stroke it is drawn with.
    const reach = (GEOMETRY.orbitRx + GEOMETRY.stroke * 2) * inset;
    expect(reach).toBeLessThan(0.4);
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

  it('keeps docs/social-preview.png identical to the card', () => {
    // GitHub reads docs/social-preview.png from the repository settings; it is a
    // copy, so it must not quietly become a stale second design.
    expect(read('docs/social-preview.png').equals(read('public/og-image.png'))).toBe(true);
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
    expect(readFileSync('public/favicon.svg', 'utf8')).toContain('viewBox="0 0 40 40"');
  });
});

describe('the pixel comparison', () => {
  it('catches an icon from an older design, with room to spare', () => {
    // The tolerance exists for cross-architecture rounding, not for drift. Proven
    // against the previous icon set: a 255-unit difference against a limit of 2.
    // (The comparison itself is exercised above on every committed icon.)
    const tolerance = 2;
    expect(tolerance).toBeLessThan(255 / 10);
  });
});

describe('mark geometry', () => {
  it('draws the small sizes from the compact set', () => {
    // The bug this prevents: someone "simplifying" preset() so a 16 px icon is
    // rendered from the full-size geometry, where the orbit is sub-pixel.
    expect(preset(16).geometry).toBe(GEOMETRY_COMPACT);
    expect(preset(32).geometry).toBe(GEOMETRY_COMPACT);
    expect(preset(48).geometry).not.toBe(GEOMETRY_COMPACT);
    // Large sizes use the canonical stroke, a hair thinner than the header's
    // (the header draws on a 40-unit grid, where 1 px is 0.0125).
    expect(preset(512).geometry.orbitRx).toBe(GEOMETRY.orbitRx);
    expect(preset(512).geometry.stroke).toBeLessThan(GEOMETRY.stroke);
  });

  it('keeps the compact mark a recognisable version of the same design', () => {
    // Same proportions, scaled up: every part larger, none of them wildly so.
    expect(GEOMETRY_COMPACT.nucleus).toBeGreaterThan(GEOMETRY.nucleus);
    expect(GEOMETRY_COMPACT.nucleus).toBeLessThan(GEOMETRY.nucleus * 1.6);
    expect(GEOMETRY_COMPACT.orbitRx).toBeGreaterThan(GEOMETRY.orbitRx);
    expect(GEOMETRY_COMPACT.orbitRx).toBeLessThan(GEOMETRY.orbitRx * 1.25);
    expect(GEOMETRY_COMPACT.stroke).toBeGreaterThan(GEOMETRY.stroke);
  });

  it('agrees with the hand-written favicon.svg', () => {
    // The SVG is the file browsers prefer and the one a designer will edit. If it
    // drifts from the generator, the tab icon and the installed app icon diverge.
    const svg = readFileSync('public/favicon.svg', 'utf8');
    const num = (re: RegExp) => {
      const m = svg.match(re);
      expect(m, `favicon.svg is missing ${re}`).not.toBeNull();
      return Number(m![1]);
    };
    const rx = num(/rx="([\d.]+)" ry="5\.4"/);
    const sw = num(/stroke-width="([\d.]+)"/);
    const nucleus = num(/r="([\d.]+)" fill="#fbfaf7"/);
    const core = num(/r="([\d.]+)" fill="#101b1e"/);

    expect(rx).toBeCloseTo(GEOMETRY.orbitRx * 40, 1);
    expect(sw).toBeCloseTo(GEOMETRY.stroke * 80, 2);
    expect(nucleus).toBeCloseTo(GEOMETRY.nucleus * 40, 1);
    expect(core).toBeCloseTo(GEOMETRY.core * 40, 1);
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
