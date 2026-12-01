import { expect, test } from 'claude-code/testing'

import { readCheckout, repoName, shortBranch, statusLine } from './line'
import type { Checkout } from './line'

const FRONT = ' │  '

const copy = (root: string, branch: string | null) =>
  ({ vcs: 'git', root, mainRoot: root, revision: 'abc', branch, defaultBranch: null, remote: null })

test('checkout: branch, unpushed and changed from the engine', () => {
  const changes = [{ path: 'a.swift', state: 'modified' as const }, { path: 'b.swift', state: 'untracked' as const }]
  expect(readCheckout(copy('/p/ios/', 'develop'), { changes, unpublished: 4 }))
    .toEqual({ name: 'ios', branch: 'develop', ahead: 4, changed: 2, unknown: false })
  expect(readCheckout(copy('/p/ios', null), { changes: [], unpublished: 0 }))
    .toEqual({ name: 'ios', branch: null, ahead: 0, changed: 0, unknown: false })
  expect(readCheckout(copy('/p/ios', 'main'), { unknown: 'not trusted' }))
    .toEqual({ name: 'ios', branch: 'main', ahead: 0, changed: 0, unknown: true })
  expect(readCheckout(copy('/p/ios', 'main'), null)?.unknown).toBe(true)
  expect(readCheckout(null, null)).toBe(null)
  expect(repoName('/p/app/ios/')).toBe('ios')
})

const c = (branch: string | null, ahead = 0, changed = 0, unknown = false): Checkout =>
  ({ name: 'app', branch, ahead, changed, unknown })

test('line: always there, with the branch, changes first', () => {
  expect(statusLine(c('develop'))).toBe(`${FRONT}up to date · develop`)
  expect(statusLine(c(null))).toBe(`${FRONT}up to date`)
  expect(statusLine(null)).toBe(`${FRONT}no git repository`)
  expect(statusLine(c('develop', 4))).toBe(`${FRONT}unpushed: app develop ↑4`)
  expect(statusLine(c('chore/uhr-bonjour-hinweis', 0, 1))).toBe(`${FRONT}app chore/uhr-bonjour-hinwe…: 1 changed`)
  expect(statusLine(c('develop', 2, 3))).toBe(`${FRONT}app develop: 3 changed · ↑2`)
  expect(statusLine(c('main', 2, 3, true))).toBe(`${FRONT}app main: status unknown`)
})

test('branch: cut past 24 characters', () => {
  expect(shortBranch('develop')).toBe('develop')
  expect(shortBranch('chore/uhr-bonjour-hinweis')).toBe('chore/uhr-bonjour-hinwe…')
  expect(shortBranch('x'.repeat(24))).toBe('x'.repeat(24))
})
