import { describe, expect, it } from 'vitest';
import { resolveBasePath, withBasePath } from '../src/lib/site-url';

describe('GitHub Pages base paths', () => {
  it('normalizes an optional project prefix', () => {
    expect(resolveBasePath(undefined)).toBe('');
    expect(resolveBasePath('/')).toBe('');
    expect(resolveBasePath('/open-nucmed/')).toBe('/open-nucmed');
    expect(resolveBasePath('/path/to-project')).toBe('/path/to-project');
  });
  it('maps local absolute paths under a project prefix without changing root hosting', () => {
    expect(withBasePath('/over/github', '')).toBe('/over/github');
    expect(withBasePath('/over/github', '/open-nucmed')).toBe('/open-nucmed/over/github');
    expect(withBasePath('/', '/open-nucmed')).toBe('/open-nucmed/');
    expect(() => withBasePath('over/github', '/open-nucmed')).toThrow();
  });
  it('rejects unsafe or ambiguous prefixes', () => {
    for (const path of ['relative', '//evil', '/..', '/a/../b', '/a?x=1', '/x#fragment']) {
      expect(() => resolveBasePath(path)).toThrow();
    }
  });
});
