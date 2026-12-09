import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The parts of the GitHub repository that a reader meets before the code: issue
 * forms and the pull-request template. A YAML form with one bad key is not a
 * lint error — GitHub simply refuses to render it, and a contributor who clicks
 * "new issue" gets a 404. There is no CI for that, so it is a test.
 */
// `config.yml` is the chooser, not a form: it has a different schema entirely.
const templates = readdirSync('.github/ISSUE_TEMPLATE').filter(
  (file) => file.endsWith('.yml') && file !== 'config.yml'
);

describe('github issue forms', () => {
  it('has at least one form per audience: bug, content, module, collaboration', () => {
    expect(templates.sort()).toEqual(
      ['bug.yml', 'medische-fout.yml', 'module-voorstel.yml', 'samenwerking.yml'].sort()
    );
  });

  it('declares the three fields GitHub requires, with a valid name and description', () => {
    for (const file of templates) {
      const raw = readFileSync(join('.github/ISSUE_TEMPLATE', file), 'utf8');
      const name = raw.match(/^name:\s*(.+)$/m)?.[1]?.trim();
      const description = raw.match(/^description:\s*(.+)$/m)?.[1]?.trim();
      expect(name, file).toBeTruthy();
      expect(description, file).toBeTruthy();
      expect(raw, file).toMatch(/^body:\s*$/m);
      // A title prefix keeps the issue list scannable.
      expect(raw, file).toMatch(/^title:\s*'\[[a-z\-]+\]\s*'$/m);
    }
  });

  it('uses unique field ids, or GitHub silently drops the answers', () => {
    for (const file of templates) {
      const raw = readFileSync(join('.github/ISSUE_TEMPLATE', file), 'utf8');
      const ids = [...raw.matchAll(/^\s+id:\s*(\S+)\s*$/gm)].map((m) => m[1]);
      expect(ids.length, file).toBeGreaterThan(2);
      expect(new Set(ids).size, file).toBe(ids.length);
    }
  });

  it('routes every form from the config that hides the blank issue form', () => {
    const config = readFileSync('.github/ISSUE_TEMPLATE/config.yml', 'utf8');
    expect(config).toMatch(/blank_issues_enabled:\s*false/);
    for (const file of templates) {
      expect(config, file).toContain(`template=${file}`);
    }
    // A private channel for anything security-related, never a public issue.
    expect(config).toContain('security/advisories/new');
  });

  it('asks a collaboration proposal for the two things that matter', () => {
    const raw = readFileSync('.github/ISSUE_TEMPLATE/samenwerking.yml', 'utf8').toLowerCase();
    expect(raw).toContain('vendor-neutraal');
    expect(raw).toContain('patiëntgegevens');
    expect(raw).toContain('bevoegd');
  });

  it('keeps the PR template asking for the gate and for a source', () => {
    const raw = readFileSync('.github/PULL_REQUEST_TEMPLATE.md', 'utf8');
    for (const check of ['npm run build', 'npm run verify', 'check:content', 'check:security']) {
      expect(raw, check).toContain(check);
    }
    expect(raw).toContain('bron');
    expect(raw).toContain('patiëntgegevens');
  });

  it('has a funding file that never points at a platform it does not use', () => {
    expect(existsSync('.github/FUNDING.yml')).toBe(true);
    const raw = readFileSync('.github/FUNDING.yml', 'utf8');
    // Comments explain the switch; only an active key counts.
    const active = raw
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));
    for (const line of active) {
      expect(line).toMatch(/^(github|open_collective|custom|patreon|ko_fi|liberapay|tidelift):/);
    }
  });
});
