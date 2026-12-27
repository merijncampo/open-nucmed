import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Every file the tests read must be inside the Docker build context.
 *
 * This is not hypothetical: adding tests that check `.github/` and
 * `docs/sponsoring.md` turned the image build red for a day, because the builder
 * stage copies a hand-written list of paths and `.dockerignore` excludes both.
 * The failure looked like a broken test and was really a broken COPY.
 *
 * The rule: if a test reads a repository file, the Dockerfile must ship it.
 */
const dockerfile = readFileSync('Dockerfile', 'utf8');
const dockerignore = readFileSync('.dockerignore', 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

/** Paths a test reads from the working tree, collected from the source. */
const readPaths = new Set<string>();
for (const file of readdirSync('tests').filter((name) => /\.test\.tsx?$/.test(name))) {
  const source = readFileSync(join('tests', file), 'utf8');
  for (const match of source.matchAll(/(?:readFileSync|existsSync)\(\s*'([^']+)'/g)) {
    if (!match[1].startsWith('src/') && !match[1].startsWith('tests/')) readPaths.add(match[1]);
  }
}

/** COPY <src> … lines in the builder stage. */
const copied = [...dockerfile.matchAll(/^COPY\s+(.+)$/gm)].flatMap((line) =>
  line[1]
    .trim()
    .split(/\s+/)
    .filter((token) => !token.startsWith('--'))
    .slice(0, -1)
); // the last token of each COPY is its destination

const covers = (path: string) =>
  copied.some((source) => {
    const clean = source.replace(/^\.\//, '').replace(/\/$/, '');
    return clean === path || path.startsWith(`${clean}/`) || clean === '.';
  });

/**
 * Docker's rule, faithfully enough to be useful: patterns are evaluated in order,
 * the *last* match wins, `!` re-includes, and a pattern only matches a directory
 * when it names the whole directory (`docs/*` does not exempt `docs/` itself).
 */
const isIgnored = (path: string): boolean => {
  let ignored = false;
  for (const raw of dockerignore) {
    const negate = raw.startsWith('!');
    const pattern = (negate ? raw.slice(1) : raw).replace(/^\.\//, '').replace(/\/$/, '');
    if (!pattern) continue;
    // `docs/*` matches docs/x but not docs; `docs` matches docs and docs/x.
    const matches =
      path === pattern ||
      (pattern.endsWith('/*')
        ? path.startsWith(`${pattern.slice(0, -2)}/`)
        : path.startsWith(`${pattern}/`));
    if (matches) ignored = !negate;
  }
  return ignored;
};

describe('docker build context', () => {
  it('finds the paths the tests actually read', () => {
    // A guard on the guard: if this list shrinks to nothing, the regex broke.
    expect(readPaths.size).toBeGreaterThan(3);
    expect([...readPaths]).toEqual(
      expect.arrayContaining([
        'index.html',
        'docker-compose.yml',
        'docs/sponsoring.md',
        'docs/behandelingen-redactie.md',
      ])
    );
  });

  it('copies every file a test reads into the builder stage', () => {
    const missing = [...readPaths].filter((path) => !covers(path));
    expect(missing, `not COPYed in the Dockerfile: ${missing.join(', ')}`).toEqual([]);
  });

  it('copies the two docs images the asset test decodes', () => {
    // A re-ignored path is not a copied path: `!docs/logo.png` puts the file in the
    // build context, and only a COPY puts it in the image. This pair was copied,
    // then lost when the screenshots moved to docs/assets, and the image build
    // failed on a missing PNG.
    for (const file of ['docs/logo.png', 'docs/social-preview.png']) {
      expect(covers(file), file).toBe(true);
    }
  });

  it('ships the README screenshots, which a test reads from a generated path', () => {
    // The collection above only sees string literals, and the image test builds its
    // paths from the README; this is the file the build got wrong once already.
    expect(covers('docs/assets')).toBe(true);
    expect(isIgnored('docs/assets/home.png')).toBe(false);
  });

  it('does not exclude those files from the build context', () => {
    const excluded = [...readPaths].filter((path) => isIgnored(path));
    expect(excluded, `.dockerignore keeps them out of the image: ${excluded.join(', ')}`).toEqual(
      []
    );
  });

  it('leaves the whole repository available except for a short deny list', () => {
    // The build context is small on purpose, but a file that ships is only
    // excluded if the entry is deliberate. A broad `*.md` is fine because the
    // two Markdown files the tests read are re-included at the bottom.
    expect(isIgnored('docs/sponsoring.md')).toBe(false);
    expect(isIgnored('.github/ISSUE_TEMPLATE/bug.yml')).toBe(false);
    expect(isIgnored('.github/FUNDING.yml')).toBe(false);
    // The docs images a test reads are re-included (the logo, the social preview
    // and the README screenshots); the rest of `docs/`, like the tour recording,
    // stays out of the image.
    expect(isIgnored('docs/media/tour.webp')).toBe(true);
    expect(isIgnored('docs/assets/home.png')).toBe(false);
    expect(isIgnored('node_modules/left-pad/index.js')).toBe(true);
    expect(isIgnored('.git/config')).toBe(true);
  });

  it('ships every workflow, not only the ones a test reads by name', () => {
    // tests/workflows.test.ts reads *all* of them at module load: it asserts that
    // every action is pinned and every file declares its permissions. Copying
    // two files was enough for the tests that named paths, and left the rest of
    // the directory outside the image — the same class of bug as before.
    for (const file of readdirSync('.github/workflows')) {
      expect(isIgnored(`.github/workflows/${file}`), file).toBe(false);
    }
    expect(dockerfile).toContain('COPY .github/workflows ./.github/workflows');
  });

  it('ships the deployment headers the security gate reads', () => {
    // scripts/check-security.mjs compares every host's CSP against the theme
    // bootstrap's hash and tests/preferences.test.ts does the same; vercel.json is
    // one of those hosts. It was in neither the COPY list nor the un-ignore list,
    // so the image built against a checkout that did not have it.
    expect(dockerfile).toContain('COPY vercel.json ./');
    expect(isIgnored('vercel.json')).toBe(false);
  });

  it('keeps the metadata the tests check, with an explicit un-ignore', () => {
    // `docs` and `.github` are excluded wholesale; the exceptions must be named.
    expect(dockerignore).toContain('!docs/sponsoring.md');
    expect(dockerignore).toContain('!.github/FUNDING.yml');
    expect(dockerignore).toContain('!.github/ISSUE_TEMPLATE');
    expect(dockerignore).toContain('!.github/workflows');
    expect(dockerfile).toContain('COPY .github ./.github');
    expect(dockerfile).toContain('COPY docs/sponsoring.md ./docs/sponsoring.md');
  });
});
