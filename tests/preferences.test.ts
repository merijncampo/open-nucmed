import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, STORAGE_KEY } from '../src/lib/preferences';

/**
 * The preference system is the part of this site a visitor can break for
 * themselves: a theme that does not stick, text that cannot be read on the
 * ground it lands on, or a stored value that a newer version cannot parse. None
 * of that is visible in a type checker, so the invariants are pinned here.
 *
 * Three things are checked:
 *
 *  1. **The CSS has a value for every variable the theme sets.** A typo in one
 *     custom property does not throw — it silently falls back to the light value
 *     and the reader gets dark mode with one light patch.
 *  2. **Contrast holds in both themes.** This is the same maths as
 *     `scripts/contrast.mjs`, run against the CSS as the single source of truth,
 *     so a palette edit that fails AA fails the build.
 *  3. **The bootstrap and the module agree on the storage key and the shape.** The
 *     inline script in `index.html` runs before React; if it looked for a
 *     different key, dark mode would flash on every navigation.
 */

const css = readFileSync('src/styles/global.css', 'utf8');
const html = readFileSync('index.html', 'utf8');

function variables(selector: string) {
  const start = css.indexOf(selector);
  const open = css.indexOf('{', start);
  const close = css.indexOf('\n  }', open);
  const out: Record<string, [number, number, number]> = {};
  for (const m of css.slice(open, close).matchAll(/--([\w-]+):\s*(\d+)\s+(\d+)\s+(\d+);/g)) {
    out[m[1]] = [Number(m[2]), Number(m[3]), Number(m[4])];
  }
  return out;
}

const LIGHT = variables(':root {');
const DARK = { ...LIGHT, ...variables(":root[data-theme='dark'] {") };

const lum = ([r, g, b]: [number, number, number]) => {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a: [number, number, number], b: [number, number, number]) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe('theme tokens', () => {
  it('defines every variable the light theme defines in the dark theme too', () => {
    // Surfaces and ink must be repainted; the accent intentionally is as well
    // (a darker blue cannot carry a link on a dark ground). The plate is the one
    // family that is allowed to stay, but it still has to be defined.
    const missing = Object.keys(LIGHT).filter((key) => !(key in DARK));
    expect(missing).toEqual([]);
  });

  it('keeps the plate dark in both themes', () => {
    // `--plate` is the announcement bar, footer and hero scan. If a future theme
    // repainted it light, every `text-plate-text` label would vanish.
    expect(lum(DARK.plate)).toBeLessThan(0.05);
    expect(ratio(DARK['plate-ink'], DARK.plate)).toBeGreaterThan(7);
  });

  it.each([
    ['light', LIGHT],
    ['dark', DARK],
  ])('reaches AA for every text token on every surface (%s)', (_name, vars) => {
    const text = [
      'ink-300',
      'ink-350',
      'ink-400',
      'ink-500',
      'ink-600',
      'ink-700',
      'ink-800',
      'ink-900',
      'ink-950',
      'accent-600',
      'accent-700',
      'accent-800',
    ];
    const surfaces = ['paper', 'surface', 'wash', 'mist'];
    const failures: string[] = [];
    for (const token of text) {
      for (const surface of surfaces) {
        const value = ratio(vars[token], vars[surface]);
        if (value < 4.5) failures.push(`${token} op ${surface}: ${value.toFixed(2)}:1`);
      }
    }
    expect(failures).toEqual([]);
  });
});

describe('text scaling', () => {
  it('scales the type tokens rather than the root font size', () => {
    const config = readFileSync('tailwind.config.js', 'utf8');
    // The block may contain comments with `}` in them, so it cannot be sliced at
    // the next closing brace; it is sliced at the next key instead.
    const fontSizeBlock = config.slice(
      config.indexOf('fontSize: {'),
      config.indexOf('letterSpacing: {')
    );
    // Every step in the scale must be a `calc()` on `--type-scale`; a literal
    // step would be the one size that ignores the reader's choice.
    const steps = [...fontSizeBlock.matchAll(/'?(\w+)'?:\s*\[\s*'calc\([^)]*--type-scale/g)];
    expect(steps.map((s) => s[1])).toEqual(['3xs', '2xs', 'xs', 'sm', 'base', '7xl', '8xl']);
    // Scaling the root font size instead would move the whole layout, which is
    // what the choices in the panel deliberately do not do.
    expect(readFileSync('src/styles/global.css', 'utf8')).not.toMatch(
      /\.display\s*\{[^}]*font-size:/
    );
  });

  it('has exactly three steps, each larger than the last', () => {
    const steps = [
      ...css.matchAll(/:root\[data-text-size='(\w+)'\] \{\s*--type-scale: ([\d.]+);/g),
    ];
    expect(steps.map((s) => s[1])).toEqual(['large', 'xlarge']);
    const values = steps.map((s) => Number(s[2]));
    expect(values[0]).toBeGreaterThan(1);
    expect(values[1]).toBeGreaterThan(values[0]);
    // 116 % keeps the 8rem hero inside the 82rem wrap at 390 px; beyond that the
    // stacked headline starts to overflow. Pinned so nobody "improves" it.
    expect(Math.max(...values)).toBeLessThanOrEqual(1.16);
  });
});

describe('bootstrap parity', () => {
  it('reads the same storage key as the module', () => {
    expect(html).toContain(`localStorage.getItem('${STORAGE_KEY}')`);
  });

  it('applies the same data attributes the module sets', () => {
    for (const attribute of ['theme', 'themeChoice', 'textSize', 'spacing', 'motion']) {
      expect(html).toContain(`root.dataset.${attribute}`);
      expect(readFileSync('src/lib/preferences.ts', 'utf8')).toContain(`dataset.${attribute}`);
    }
  });

  it('defaults to following the operating system, not to dark', () => {
    expect(DEFAULT_PREFERENCES.theme).toBe('auto');
    expect(html).toContain('prefers-color-scheme: dark');
  });

  it('lets the security gate report a missing header file instead of crashing', async () => {
    // The image build failed on an ENOENT at import time, which surfaced as
    // "process did not complete successfully" with no file name. The gate now
    // reads through a helper that records the missing path; this pins that the
    // helper is what it uses, so the failure stays readable.
    const gate = readFileSync('scripts/check-security.mjs', 'utf8');
    expect(gate).toContain("const read = (path, encoding = 'utf8')");
    expect(gate).toMatch(/problems\.push\(`\$\{path\} ontbreekt/);
    expect(gate).not.toMatch(/^const \w+ = readFileSync\(/m);
  });

  it('is the only inline script, and its hash is in every CSP', async () => {
    const { createHash } = await import('node:crypto');
    const inline = (html.match(/<script>([\s\S]*?)<\/script>/) ?? ['', ''])[1];
    const hash = 'sha256-' + createHash('sha256').update(inline).digest('base64');
    for (const file of [
      'public/_headers',
      'vercel.json',
      'deploy/nginx/snippets/open-nucmed-headers.conf',
      'scripts/serve-dist.mjs',
    ]) {
      expect(readFileSync(file, 'utf8'), file).toContain(hash);
    }
    expect(html.match(/<script>/g)).toHaveLength(1);
  });
});
