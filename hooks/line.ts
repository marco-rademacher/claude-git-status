// The pure part of git-status: what the engine says about the session's repository and the line that
// comes out of it. No `$` here, so `claude plugin test` checks it without an engine.

import type { VcsStatusResult, VcsWorkingCopy } from 'claude-code'

/**
 * The session's repository: `branch` the checked-out branch (null when detached), `ahead` the commits no
 * remote-tracking branch holds yet (as of the last fetch or push), `changed` the changed files, and
 * `unknown` when the engine could not say.
 */
export type Checkout = { name: string; branch: string | null; ahead: number; changed: number; unknown: boolean }

/** The repository from `$.vcs.detect` and `$.vcs.status`; null when the session is in none. */
export function readCheckout(copy: VcsWorkingCopy | null, status: VcsStatusResult | null): Checkout | null {
  if (!copy) return null
  const known = status !== null && status.unknown === undefined
  return {
    name: repoName(copy.root),
    branch: copy.branch?.trim() || null,
    ahead: known ? status.unpublished : 0,
    changed: known ? status.changes.length : 0,
    unknown: !known,
  }
}

const BRANCH_MAX = 24

/** A branch name as the line shows it: cut with an ellipsis past 24 characters. */
export function shortBranch(branch: string): string {
  return branch.length > BRANCH_MAX ? `${branch.slice(0, BRANCH_MAX - 1)}…` : branch
}

/**
 * The status line, always shown: changes first, then unpushed commits — `ios feature/login: 3 changed · ↑4`;
 * commits only `unpushed: ios develop ↑4`; nothing open `up to date · develop`.
 *
 * It starts with a bar between no-break spaces: the app puts the plugin's name in front of the line and
 * collapses ordinary spaces; two after the bar match the gap before it. No colour — the API has none for
 * the status line, and the desktop app shows an ANSI code as raw characters.
 */
export function statusLine(c: Checkout | null): string {
  const label = c ? (c.branch ? `${c.name} ${shortBranch(c.branch)}` : c.name) : ''
  const text = !c ? 'no git repository'
    : c.unknown ? `${label}: status unknown`
    : c.changed > 0 ? `${label}: ${c.changed} changed${c.ahead > 0 ? ` · ↑${c.ahead}` : ''}`
    : c.ahead > 0 ? `unpushed: ${label} ↑${c.ahead}`
    : `up to date${c.branch ? ` · ${shortBranch(c.branch)}` : ''}`
  return ` │  ${text}`
}

/** The name a checkout goes by in the line: its folder's name. */
export function repoName(path: string): string {
  return path.split('/').filter(Boolean).pop() ?? path
}
