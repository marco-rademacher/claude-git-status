// git-status: a status line below the prompt with the changes and unpushed commits of the session's
// repository.
//
// Every five seconds, local only: no fetch, so "unpushed" is as old as the last fetch or push.
//
// The mod starts no program of its own: it asks the engine through `$.vcs.detect` and `$.vcs.status`,
// and the engine reads the repository. That keeps the module's reach readable for the plugin directory,
// which counts a module that starts programs itself as one that can send data anywhere.
//
// Learned in the desktop app (Claude Code 2.1.295): a label in the footer (`ui.render` on
// `SessionMode`) is not drawn there, the status line is — with the plugin's name in front.

import type { EngineInterface, Register } from 'claude-code'

import { readCheckout, statusLine } from './line'

const INTERVAL_MS = 5000

/** The session's repository as the engine sees it; null when there is none or the engine cannot say. */
async function measure($: EngineInterface) {
  try {
    const copy = await $.vcs.detect({ path: await $.session.cwd() })
    if (!copy) return null
    const status = await $.vcs.status({ path: copy.root }).catch(() => null)
    return readCheckout(copy, status)
  } catch {
    return null
  }
}

let busy = false

async function refresh($: EngineInterface) {
  if (busy) return
  busy = true
  try {
    $.ui.status(statusLine(await measure($)))
  } finally {
    busy = false
  }
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    await refresh($)
    $.clock.every(INTERVAL_MS, () => refresh($))
    return next(e)
  })
}
