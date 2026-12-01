# git-status

A [Claude Code](https://claude.com/claude-code) mod that keeps one line below the prompt telling you
whether the session's repository has loose ends:

```
git-status │  up to date · main
git-status │  unpushed: app main ↑4
git-status │  app feature/login: 3 changed · ↑1
```

- **the branch** after the repository's name — cut with … past 24 characters
- **changed** — changed files: modified, added, deleted, untracked (a rename counts as two)
- **↑n** — commits no remote-tracking branch holds yet: what a push would still have to send
- **up to date** — nothing changed, nothing to push
- **status unknown** — Claude Code could not read the repository, for example before you trusted the
  folder
- **no git repository** — the session's folder is in none

It checks every five seconds and only locally: no `git fetch`, so "unpushed" is as fresh as your last
fetch or push.

## What it runs

Everything happens on your machine and only reads. The mod is one TypeScript hooks module
(`hooks/register.ts`); these are all the calls it makes to Claude Code's mod API:

- `$.session.cwd()` — the session's working directory
- `$.vcs.detect({ path })` — every five seconds: the repository that directory is in, its root and
  checked-out branch
- `$.vcs.status({ path })` — every five seconds: that repository's changed files and how many commits no
  remote-tracking branch holds
- `$.clock.every(5000, …)` — the five-second tick, started once when the session starts
- `$.ui.status(text)` — the line itself

### Programs

The mod starts **no program of its own**: it has no `$.process.run` or `$.process.spawn`. To answer
`$.vcs.detect` and `$.vcs.status`, Claude Code itself reads the repository with `git` (as it does for
its own git status), and only for the session's trusted repository and its worktrees. None of it fetches,
pushes or writes.

### What it sends, and where

Nothing leaves your machine. The mod reaches no network host (`"network": { "hosts": [] }` in
`plugin.json`) and has no call that could reach one. Its only output is `$.ui.status(text)`: Claude Code
draws that text as this plugin's line below the prompt. The text holds the repository folder's name, its
branch name and counts, for example `app feature/login: 3 changed · ↑1`. It writes no files, changes no
settings and sends nothing to any server.

## Install

Mods need Claude Code 2.1.331 or later. At the prompt of a session:

```
/plugin install git-status --marketplace marco-rademacher/claude-git-status
```

Answer `y` to add the marketplace and pick a scope; the line appears in the next session.

The mod has no settings.

## Notes

- Only the session's own repository is shown. Version 1 also checked nested and extra repositories and
  counted merge commits; that needed the mod to run `git` itself, which the plugin directory does not
  accept for a mod, so version 2 leaves it to Claude Code.
- `$.vcs` is marked experimental in Claude Code's mod API and may change.
- In the desktop app the line appears after your first message in a session: the app starts Claude
  Code, and with it every mod, only then.
- The app writes the plugin's name in front of the line; the `│` keeps the two apart.
- The line has no colour: the status line takes plain text only (an ANSI code shows as raw characters
  in the desktop app).

## Development

```
claude plugin test .
claude plugin validate .
```

## License

MIT — see [LICENSE](LICENSE).
