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
for (const file of readdirSync('tests').filter((name) => name.endsWith('.test.ts'))) {
  const source = readFileSync(join('tests', file), 'utf8');
  for (const match of source.matchAll(/(?:readFileSync|existsSync)\(\s*'([^']+)'/g)) {
    // .dockerignore/Dockerfile are read to check the contract itself, not shipped
    // into the image; the rest must be present in the builder stage.
    if (/^(\.dockerignore|Dockerfile)$/.test(match[1])) continue;
    if (!match[1].startsWith('src/') && !match[1].startsWith('tests/')) readPaths.add(match[1]);
  }
}

/** COPY <src> … lines in the builder stage. */
const copied = [...dockerfile.matchAll(/^COPY\s+(.+)$/gm)]
  .flatMap((line) => line[1].trim().split(/\s+/))
  .filter((token) => !token.startsWith('--'))
  .slice(0, -1); // the last token of each COPY is the destination

const covers = (path: string) =>
  copied.some((source) => {
    const clean = source.replace(/^\.\//, '').replace(/\/$/, '');
    return clean === path || path.startsWith(`${clean}/`) || clean === '.';
  });

const ignored = (path: string) =>
  dockerignore.some((pattern) => {
    if (pattern.startsWith('!')) return false;
    return pattern === path || path.startsWith(pattern.replace(/\*$/, ''));
  });

describe('docker build context', () => {
  it('finds the paths the tests actually read', () => {
    // A guard on the guard: if this list shrinks to nothing, the regex broke.
    expect(readPaths.size).toBeGreaterThan(3);
    expect([...readPaths]).toEqual(
      expect.arrayContaining(['index.html', 'docker-compose.yml', 'docs/sponsoring.md'])
    );
  });

  it('copies every file a test reads into the builder stage', () => {
    const missing = [...readPaths].filter((path) => !covers(path));
    expect(missing, `not COPYed in the Dockerfile: ${missing.join(', ')}`).toEqual([]);
  });

  it('does not exclude those files from the build context', () => {
    const excluded = [...readPaths].filter((path) => ignored(path) && !covers(path));
    expect(excluded, `copied but .dockerignore keeps them out: ${excluded.join(', ')}`).toEqual([]);
  });

  it('keeps the metadata the tests check, with an explicit un-ignore', () => {
    // `docs` and `.github` are excluded wholesale; the exceptions must be named.
    expect(dockerignore).toContain('!docs/sponsoring.md');
    expect(dockerignore).toContain('!.github/FUNDING.yml');
    expect(dockerignore).toContain('!.github/ISSUE_TEMPLATE');
    expect(dockerfile).toContain('COPY .github ./.github');
    expect(dockerfile).toContain('COPY docs/sponsoring.md ./docs/sponsoring.md');
  });
});
