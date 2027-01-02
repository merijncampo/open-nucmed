/**
 * Facts about *this repository that ship with the site*.
 *
 * The `/over/github` page used to spell these out in the JSX — "33 van 33" — and
 * the number was wrong for three releases: the workflow and action counts had
 * drifted away from what was actually checked in. A page whose whole argument is "every claim here is checkable"
 * cannot carry a hand-typed count, so the count moved here, and
 * `tests/github.test.ts` derives it again from `.github/workflows/*.yml` and fails
 * when the two disagree.
 *
 * The same test proves the other two claims on the page: that no workflow
 * triggers on `pull_request_target`, and that every action reference is pinned to
 * a 40-character commit SHA rather than a tag. If a change ever breaks one, the
 * build breaks before the sentence becomes a lie.
 */
export const REPO_FACTS = {
  /** `owner/repo`, for links that must not be assembled by hand. */
  slug: 'merijncampo/open-nucmed',
  /** Workflow files in `.github/workflows`. */
  workflows: 14,
  /** Every `uses:` reference across those workflows. */
  actionRefs: 52,
  /** How many of them are pinned to a full commit SHA. */
  pinned: 52,
  /** Workflows that trigger on `pull_request_target`. */
  inboundTriggers: 0,
  /** Releases published so far (`gh release list`). */
  releases: 0,
} as const;
