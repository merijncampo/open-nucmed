import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Invariants for the automation itself.
 *
 * `zizmor` and `actionlint` in CI cover what a tool can see: injection sinks,
 * unpinned refs, expression types. These tests cover the things a linter cannot
 * know: that every workflow declares its own permissions instead of inheriting
 * the repository default, that a job that writes to the repo can only do so
 * because the workflow says why, and that the "bot" never gains the ability to
 * change clinical content on its own.
 */

const workflows = readdirSync('.github/workflows')
  .filter((file) => file.endsWith('.yml'))
  .map((file) => ({ file, raw: readFileSync(join('.github/workflows', file), 'utf8') }));

/** `owner/repo@ref` references, in `uses:` lines only. */
const usages = (raw: string) =>
  [...raw.matchAll(/^\s*-?\s*uses:\s*(\S+)$/gm)]
    .map((m) => m[1])
    .filter((ref) => !ref.startsWith('./') && !ref.startsWith('docker://'));

describe('workflows', () => {
  it('has at least the gates this project claims to run', () => {
    const names = workflows.map((w) => w.file).sort();
    // Named explicitly so deleting a gate fails here, not silently on GitHub.
    expect(names).toEqual(
      expect.arrayContaining([
        'actionlint.yml',
        'build.yml',
        'codeql-manual.yml',
        'docker.yml',
        'lighthouse.yml',
        'links.yml',
        'maintenance.yml',
        'pr-guard.yml',
        'scorecard.yml',
        'screenshots.yml',
        'zizmor.yml',
      ])
    );
  });

  it('audits development as well as production dependencies', () => {
    const build = readFileSync('.github/workflows/build.yml', 'utf8');
    expect(build).toContain('npm audit --audit-level=moderate');
    expect(build).not.toContain('npm audit --omit=dev');
  });

  it('pins every action to a full commit SHA', () => {
    // A tag is mutable: `@v7` can be repointed at any commit by whoever controls
    // the action. A 40-character SHA cannot, which is what OpenSSF Scorecard
    // scores on and what makes a compromised release harmless here.
    for (const { file, raw } of workflows) {
      for (const ref of usages(raw)) {
        const [name, version] = ref.split('@');
        expect(version, `${file}: ${name} is not pinned`).toMatch(/^[0-9a-f]{40}$/);
        // The version comment is what makes the pin maintainable: without it a
        // human cannot tell v7 from v6 when Dependabot opens a PR.
        expect(raw, `${file}: ${name} has no version comment`).toMatch(
          new RegExp(`uses:\\s*${name.replace(/[/.]/g, '\\$&')}@[0-9a-f]{40}\\s+#\\s*v`)
        );
      }
    }
  });

  it('declares permissions explicitly, at workflow level', () => {
    // The repository default can be read-write; a workflow that does not say so
    // inherits it. Every file here starts from `contents: read` and widens only
    // in the job that needs it.
    for (const { file, raw } of workflows) {
      expect(raw, file).toMatch(/^permissions:/m);
      expect(raw, file).not.toMatch(/^permissions:\s*write-all/m);
      if (/permissions:\s*\n\s+contents:\s*write/.test(raw)) {
        // A workflow allowed to push must say which branch it may touch, and it
        // must never be the default branch directly.
        if (file === 'agent-sync.yml') {
          expect(raw).toContain('path:"public/llms.txt"');
          expect(raw).toContain('force:false');
          expect(raw).toContain("github.ref == 'refs/heads/main'");
          expect(raw).toContain('main has not moved');
        } else {
          expect(raw, file).toContain('chore/');
        }
      }
    }
  });

  it('turns off credential persistence everywhere it checks out', () => {
    for (const { file, raw } of workflows) {
      const checkouts = raw.match(/uses:\s*actions\/checkout@[0-9a-f]{40}/g) ?? [];
      const guards = raw.match(/persist-credentials:\s*false/g) ?? [];
      expect(guards.length, `${file}: ${checkouts.length} checkout(s)`).toBeGreaterThanOrEqual(
        checkouts.length
      );
    }
  });

  it('gives every job a timeout', () => {
    // A hung job holds a runner for six hours by default and, on a scheduled
    // workflow, blocks the next week's run through the concurrency group.
    for (const { file, raw } of workflows) {
      // Only the `jobs:` block: the keys under `on:` (push, schedule, …) live at
      // the same indentation and are not jobs.
      // `search()` returns an offset, not a match object: reading `.index` off it
      // silently yields `raw.slice(undefined)` and an empty block.
      const jobsAt = raw.search(/^jobs:\s*$/m);
      const jobsBlock = raw.slice(jobsAt === -1 ? raw.length : jobsAt);
      const jobs = [...jobsBlock.matchAll(/^ {2}([a-z][\w-]*):\s*$/gm)].map((m) => m[1]);
      const timeouts = [...jobsBlock.matchAll(/^\s+timeout-minutes:\s*\d+$/gm)].length;
      expect(jobs.length, file).toBeGreaterThan(0);
      expect(timeouts, `${file}: ${jobs.length} job(s)`).toBeGreaterThanOrEqual(jobs.length);
    }
  });

  it('never interpolates event data directly into a shell command', () => {
    // The classic Actions injection: `run: echo ${{ github.event.issue.title }}`.
    // Values reach the shell through `env:` only, where they cannot be re-parsed.
    for (const { file, raw } of workflows) {
      const runs = [...raw.matchAll(/run:[^\n]*\n((?: {10,}[^\n]*\n)+)/g)].map((m) => m[1]);
      for (const block of runs) {
        expect(block, file).not.toMatch(/\$\{\{\s*github\.event\./);
        expect(block, file).not.toMatch(/\$\{\{\s*inputs\./);
      }
    }
  });
});

describe('the screenshot refresh', () => {
  const raw = readFileSync('.github/workflows/screenshots.yml', 'utf8');

  it('refreshes on a schedule-free trigger and never on a fork pull request', () => {
    // A fork cannot push to this repository; a refresh job running there would
    // fail on every contributor's PR.
    expect(raw).toContain("github.event_name != 'pull_request'");
    expect(raw).toContain('chore/refresh-screenshots');
  });

  it('renders instead of downloading a browser', () => {
    // The reason this workflow exists: the runner has no Chromium and must not
    // need one, or the images drift again the moment the refresh only works on a
    // developer's laptop.
    expect(raw).toContain('scripts/render-readme.mjs');
    expect(raw).not.toContain('playwright install');
    expect(raw).not.toContain('actions/setup-chrome');
  });

  it('runs on every pull request, because its check is required on main', () => {
    // A required status check that a `paths:` filter can skip leaves the pull request
    // on "Expected — waiting for status to be reported" forever. The job is cheap;
    // an unmergeable pull request is not.
    const onBlock = raw.slice(raw.indexOf('\non:'), raw.indexOf('\npermissions:'));
    expect(onBlock).not.toContain('paths:');
    expect(onBlock).toMatch(/pull_request:/);
  });

  it('comments which image is stale instead of leaving a reviewer with a binary diff', () => {
    // A PNG diff shows nothing a human can read. The report is generated by the
    // renderer, and the comment is posted with the PR's own token.
    expect(raw).toContain('--report');
    expect(raw).toContain('upload-artifact');
    expect(raw).toContain('download-artifact');
    expect(raw).toContain('issues/${PR}/comments');
    // Only for same-repo PRs: a fork's token cannot comment, and a job that fails on
    // every outside contribution is worse than no comment.
    expect(raw).toContain('head.repo.full_name == github.repository');
  });

  it('commits the images through a branch and a pull request, not straight to main', () => {
    expect(raw).toContain('git checkout -B "$BRANCH"');
    expect(raw).toContain('gh pr create');
  });
});

describe('the maintenance bot', () => {
  const raw = readFileSync('.github/workflows/maintenance.yml', 'utf8');

  it('reports content age instead of bumping the reviewed date', () => {
    // The whole point: a bot may say "this is old", never "this is reviewed".
    expect(raw).toContain('scripts/content-freshness.mjs');
    expect(raw).not.toMatch(/sed.*CONTENT_REVIEWED/);
    expect(raw).not.toMatch(/date \+%F/);
  });

  it('opens at most one review issue, and reopens a closed one', () => {
    expect(raw).toContain('gh issue list');
    expect(raw).toContain('gh issue reopen');
    expect(raw).toContain('--search');
  });

  it('only widens permissions in the jobs that write', () => {
    // Reading is the default; `issues: write` and `contents: write` appear in
    // exactly the jobs that open issues or push the refresh branch.
    // audit (CVE alarm), tools (stale pin), freshness (review reminder).
    expect((raw.match(/issues:\s*write/g) ?? []).length).toBe(3);
    expect((raw.match(/contents:\s*write/g) ?? []).length).toBe(1);
    expect(raw).toMatch(/^permissions:\n {2}contents: read$/m);
  });

  it('regenerates the assets whose geometry is shared', () => {
    // The icons and the README logo both come from scripts/lib/mark.mjs; if the
    // refresh job regenerated one and not the other they would drift apart.
    expect(raw).toContain('scripts/gen-icons.mjs');
    expect(raw).toContain('npm run assets');
  });
});

describe('the maintenance bot wiring', () => {
  const raw = readFileSync('.github/workflows/maintenance.yml', 'utf8');
  const audit = readFileSync('scripts/audit.mjs', 'utf8');

  it('declares the jobs whose results its digest reports', () => {
    // `needs: [audit, refresh]` is not decoration: without it `needs.audit.result`
    // is empty, actionlint rejects the reference, and the digest table would show
    // blank rows forever. The two must be kept in step.
    expect(raw).toContain('needs: [audit, refresh]');
    expect(raw).toMatch(/needs\.audit\.result/);
    expect(raw).toMatch(/needs\.refresh\.result/);
  });

  it('does not silence shellcheck to make actionlint pass', () => {
    // `-shellcheck=` would also skip the `run:` blocks in this file, which is
    // exactly where a bad `if` or an unquoted expansion hides.
    expect(raw).not.toContain('-shellcheck=');
  });

  it('keeps the audit itself honest about tests as readers', () => {
    expect(audit).toContain("walkExtra('tests')");
  });
});

describe('the link checker', () => {
  const raw = readFileSync('.github/workflows/links.yml', 'utf8');

  it('excludes the site origin, which is not deployed yet when it runs', () => {
    const config = readFileSync('.lychee.toml', 'utf8');
    expect(config).toContain('open-nucmed');
  });

  it('warns on 403 and 429 instead of inventing a broken link', () => {
    const config = readFileSync('.lychee.toml', 'utf8');
    // Rate limits and bot walls are not rot; failing on them trains people to
    // ignore the job.
    expect(config).toMatch(/accept\s*=\s*\[[^\]]*403/);
    expect(config).toMatch(/accept\s*=\s*\[[^\]]*429/);
  });

  it('builds before checking, because the links live in prerendered HTML', () => {
    const build = raw.indexOf('npm run build');
    const check = raw.indexOf('lychee-action');
    expect(build).toBeGreaterThan(-1);
    expect(check).toBeGreaterThan(build);
  });
});

describe('the audit script', () => {
  const raw = readFileSync('scripts/audit.mjs', 'utf8');

  it('counts tests as readers of an export', () => {
    // Without this the report listed nine symbols as dead that the tests import
    // directly. A report with false positives gets ignored, which is the same as
    // having no report.
    expect(raw).toContain("walkExtra('tests')");
  });
});

describe('the pull-request guard', () => {
  const guard = readFileSync('.github/workflows/pr-guard.yml', 'utf8');
  const labeler = readFileSync('.github/labeler.yml', 'utf8');

  it('checks whether the dependency graph exists instead of assuming it', () => {
    // A disabled graph answers 403, and the action reports that as "Forbidden" —
    // indistinguishable from a workflow bug. The probe turns it into a warning and
    // a note in the summary, so a missing repository setting never looks like a
    // failing gate.
    expect(guard).toContain('dependency-graph/compare');
    expect(guard).toContain("if: steps.graph.outputs.available == 'true'");
    expect(guard).toContain('::warning::');
  });

  it('skips the comparison on a fork pull request', () => {
    // A fork's token cannot read the graph; failing there would block every
    // outside contribution for a reason the contributor cannot fix.
    expect(guard).toContain('pull_request.head.repo.fork');
  });

  it('fails on a high advisory in a runtime dependency', () => {
    expect(guard).toContain('fail-on-severity: high');
    expect(guard).toContain('fail-on-scopes: runtime');
    expect(guard).toContain('warn-only: false');
  });

  it('uses the allow-list the action still supports', () => {
    // `deny-licenses` is deprecated upstream and would be removed in a major
    // bump; an allow list also catches the copyleft licence nobody thought of.
    expect(guard).toContain('allow-licenses:');
    expect(guard).not.toMatch(/^\s+deny-licenses:/m);
    expect(guard).toContain('MIT');
  });

  it('does not run the dependency comparison on a bot pull request', () => {
    // Dependabot PRs are the one place the comparison is meaningless: the diff is
    // the dependency. `npm audit` in the maintenance job covers them.
    expect(guard).toContain("github.event.pull_request.user.type != 'Bot'");
  });

  it('labels by path, with the labels the repository actually has', () => {
    // Quoted or bare top-level keys are both valid YAML; `accessibility:` has no
    // quotes and `"content: klinisch":` does, because of the colon in the name.
    // Quoted or bare top-level keys are both valid YAML, and Prettier rewrites
    // `"x"` to `'x'`, so all three forms have to be recognised.
    const labels = [...labeler.matchAll(/^("([^"]+)"|'([^']+)'|([\w-]+)):\s*$/gm)].map(
      (m) => m[2] ?? m[3] ?? m[4]
    );
    expect(labels).toContain('content: klinisch');
    expect(labels).toContain('accessibility');
    expect(labels).toContain('ci');
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('does not push to a contributor branch', () => {
    // Auto-commits and auto-merges turn a review into a formality.
    expect(guard).not.toMatch(/git push|gh pr merge|--auto/);
  });
});

describe('the auditor wiring', () => {
  it('points zizmor at its config file instead of letting it guess', () => {
    // zizmor searches several directories for a config; if it silently finds
    // none, the rule set changes without anyone noticing.
    const raw = readFileSync('.github/workflows/zizmor.yml', 'utf8');
    expect(raw).toContain('--config zizmor.yml');
  });

  it('publishes findings as annotations, not only as an exit code', () => {
    // A red X that says "exit 1" costs more time than the check saves. All three
    // auditors now emit `::error::` lines that land on the diff.
    for (const file of [
      '.github/workflows/zizmor.yml',
      '.github/workflows/actionlint.yml',
      '.github/workflows/links.yml',
    ]) {
      expect(readFileSync(file, 'utf8'), file).toContain('::error::');
    }
  });

  it('gives shellcheck nothing to complain about in the wait loop', () => {
    // SC2034 fired on `for i in ...` where `i` was only used in a message.
    const docker = readFileSync('.github/workflows/docker.yml', 'utf8');
    expect(docker).toContain('for attempt in');
    expect(docker).toMatch(/\$\{attempt\}/);
  });

  it('attests the image it publishes, and only then', () => {
    // Provenance tells you *which workflow* built an image; an attestation lets a
    // hospital prove it with `gh attestation verify` before running the container.
    // The step must be gated on a published image, because attesting something
    // that was never pushed signs nothing.
    const docker = readFileSync('.github/workflows/docker.yml', 'utf8');
    const step = docker.slice(docker.indexOf('Attest the published image'));
    expect(step).toMatch(
      /if: github\.event_name != 'pull_request' && startsWith\(github\.ref, 'refs\/tags\/v'\)/
    );
    expect(step).toMatch(/uses: actions\/attest-build-provenance@[0-9a-f]{40} # v[\d.]+/);
    expect(step).toContain('subject-digest: ${{ steps.build.outputs.digest }}');
    expect(step).toContain('push-to-registry: true');
    // The permissions it needs, and nothing more.
    expect(docker).toContain('attestations: write');
  });

  it('never lets a pull request write the build cache', () => {
    // Cache poisoning: a fork PR that can write the cache a release build reads is
    // a supply-chain hole (the TanStack incident). Read-only token on a PR, and
    // `cache-to` empty there.
    const docker = readFileSync('.github/workflows/docker.yml', 'utf8');
    expect(docker).toMatch(/cache-to: \$\{\{ github\.event_name != 'pull_request' &&/);
    const save = docker.slice(docker.indexOf('Save build cache'));
    expect(save).toMatch(/if: github\.event_name != 'pull_request'/);
  });
});

describe('manual CodeQL analysis', () => {
  const raw = readFileSync('.github/workflows/codeql-manual.yml', 'utf8');

  it('runs only on demand and stores results without writing to Code Scanning', () => {
    const triggers = raw.slice(raw.indexOf('\non:'), raw.indexOf('\npermissions:'));
    expect(triggers).toContain('workflow_dispatch:');
    expect(triggers).not.toMatch(/\n\s*(push|pull_request|schedule):/);
    expect(raw).toContain('contents: read');
    expect(raw).toMatch(/security-events:\s*read/);
    expect(raw).not.toMatch(/security-events:\s*write/);
    expect(raw).toContain('scripts/summarize-codeql.mjs');
    expect(raw).toContain('set -o pipefail');
    expect(raw).toContain('tee -a "$GITHUB_STEP_SUMMARY"');
    expect(raw).toContain('languages: javascript-typescript');
    expect(raw).toContain('upload: never');
    expect(raw).toContain('upload-database: false');
    expect(raw).toContain('if-no-files-found: error');
    expect(raw).toContain('retention-days: 7');
  });
});
