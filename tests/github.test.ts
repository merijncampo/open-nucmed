import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_FACTS } from '../src/content/repo';
import { ACTIONS_HEAVIEST, ACTIONS_USAGE } from '../src/content/github';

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
    // The policy explains the current limitations; never present a public issue as private.
    expect(config).toContain('blob/main/SECURITY.md');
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

/**
 * The claims `/over/github` makes about this repository.
 *
 * The page is an argument that its own numbers are checkable, so the numbers
 * cannot be typed by hand and left to rot — "33 van 33 action-references" was
 * already ten references out of date. Every figure the page prints is derived
 * here from the files it talks about, in the same way the page derives its
 * *count of decisions* from `src/content/github.ts`.
 */
describe('the numbers on /over/github', () => {
  const files = readdirSync('.github/workflows').filter((file) => file.endsWith('.yml'));
  const raws = files.map((file) => readFileSync(join('.github/workflows', file), 'utf8'));

  /** `uses:` references, excluding the composite actions in this repo. */
  const uses = raws.flatMap((raw) =>
    [...raw.matchAll(/^\s*-?\s*uses:\s*(\S+)\s*(?:#.*)?$/gm)]
      .map((match) => match[1])
      .filter((ref) => !ref.startsWith('./') && !ref.startsWith('docker://'))
  );

  it('counts the workflows and the action references that actually exist', () => {
    expect(REPO_FACTS.workflows).toBe(files.length);
    expect(REPO_FACTS.actionRefs).toBe(uses.length);
    expect(REPO_FACTS.pinned).toBe(uses.filter((ref) => /@[0-9a-f]{40}$/.test(ref)).length);
  });

  it('can still say that nothing triggers on pull_request_target', () => {
    const triggers = raws.filter((raw) => /^\s*pull_request_target:/m.test(raw));
    expect(triggers).toHaveLength(REPO_FACTS.inboundTriggers);
  });

  it('keeps the security page free of a colour that means "current" only there', () => {
    // The header's shield used to turn jade on `/beveiliging`; the design keeps
    // the current icon neutral, and `aria-current` is what says "you are here".
    // This is the regression guard, because the class is one word away.
    const header = readFileSync('src/components/layout/Header.tsx', 'utf8');
    expect(header).toContain('circle-btn-active');
    expect(header).toContain(
      "aria-current={location.pathname === '/beveiliging' ? 'page' : undefined}"
    );
  });

  it('prints no number on the page that is not in the facts module', () => {
    const page = readFileSync('src/pages/GithubDecisionsPage.tsx', 'utf8');
    // A literal like '33 van 33' is the failure mode this test exists for.
    expect(page).not.toMatch(/\d+ van \d+/);
    expect(page).toContain('REPO_FACTS');
  });
});

/**
 * The usage table on `/over/github`.
 *
 * This is the one block on the site whose numbers do *not* come out of the repo:
 * they come out of GitHub's API over a five-day window, and nobody can re-derive
 * them from the source. That makes them exactly the numbers that rot silently.
 * The guards below are therefore about internal consistency and about the repo
 * half of the claim — a workflow that was renamed or removed may not stay in the
 * table, the rows must add up to the total, and the page must not carry a second
 * copy of a figure it already gets from the module.
 */
describe('the Actions usage table', () => {
  const names = readdirSync('.github/workflows')
    .filter((file) => file.endsWith('.yml'))
    .map((file) => readFileSync(join('.github/workflows', file), 'utf8'))
    .map((raw) => raw.match(/^name:\s*(.+)$/m)?.[1]?.trim())
    .filter((name): name is string => Boolean(name));

  it('lists only workflows that exist, plus the Dependabot updates', () => {
    for (const row of ACTIONS_USAGE.workflows) {
      if (row.workflow === 'Dependabot') continue;
      expect(names, row.workflow).toContain(row.workflow);
    }
  });

  it('identifies workflows absent from the historical measurement', () => {
    const listed = new Set(ACTIONS_USAGE.workflows.map((row) => row.workflow));
    const missing = names.filter((name) => !listed.has(name));
    // Maintenance was absent from the snapshot; manual CodeQL was added later.
    // Neither should be assigned invented historical runs or minutes.
    expect(missing.sort()).toEqual([
      'CodeQL manual',
      'agent audit',
      'agent sync',
      'maintenance',
      'pages',
    ]);
  });

  it('adds up: rows to the total, and billed is never below the real duration', () => {
    const jobs = ACTIONS_USAGE.workflows.reduce((sum, row) => sum + row.jobs, 0);
    const minutes = ACTIONS_USAGE.workflows.reduce((sum, row) => sum + row.minutes, 0);
    expect(jobs).toBe(ACTIONS_USAGE.jobs);
    expect(minutes).toBe(ACTIONS_USAGE.minutes);
    for (const row of ACTIONS_USAGE.workflows) {
      // Rounding up per job can only add: this catches a row where the two
      // columns were swapped, which is the mistake that reads as plausible.
      expect(row.minutes, row.workflow).toBeGreaterThanOrEqual(Math.floor(row.elapsed));
      expect(row.jobs, row.workflow).toBeGreaterThan(0);
    }
    expect(ACTIONS_USAGE.elapsed).toBeLessThanOrEqual(ACTIONS_USAGE.minutes);
  });

  it('keeps the window and the counts that make the figures checkable', () => {
    expect(ACTIONS_USAGE.from < ACTIONS_USAGE.to).toBe(true);
    expect(ACTIONS_USAGE.runs).toBeGreaterThan(0);
    // The heaviest jobs are a subset of the bill, never more than all of it.
    const heaviest = ACTIONS_HEAVIEST.reduce((sum, job) => sum + job.minutes, 0);
    expect(heaviest).toBeLessThan(ACTIONS_USAGE.minutes);
    // Billing rounds up per job, so `runs × per run` sits between the real
    // duration and that duration plus one minute per job. This is the band
    // the two columns are allowed to differ in: no job may bill more.
    for (const job of ACTIONS_HEAVIEST) {
      const real = job.runs * job.minutesPerRun;
      expect(real, job.job).toBeLessThanOrEqual(job.minutes + 0.5);
      expect(real, job.job).toBeGreaterThan(job.minutes - job.runs);
    }
  });

  it('does not turn free runner minutes into a bill', () => {
    const page = readFileSync('src/pages/GithubDecisionsPage.tsx', 'utf8');
    expect(page).toContain('ACTIONS_USAGE');
    // The regression this test exists for: an earlier version multiplied the
    // alert's minutes by the Linux per-minute rate and printed "$10,82 of $12".
    // Standard runners in a public repository do not draw from the included
    // compute allowance, so that sum was arithmetic on a price nobody pays.
    expect(page).not.toMatch(/ACTIONS_RATES/);
    // No currency figure and no sum that produces one. "per minuut gerekend" is
    // allowed: that sentence is about larger runners, which are billed.
    expect(page).not.toMatch(/\$\s?\d/);
    expect(page).not.toMatch(/\d\s*×\s*\$/);
    expect(page).not.toMatch(/≈\s*\$/);
    // A hardcoded minute figure in the markup is the other regression.
    expect(page).not.toMatch(/1\.?804/);
    expect(page).not.toMatch(/2\.?000 minuten/);
  });
});
