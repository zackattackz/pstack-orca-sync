# pstack for Orca (Upstream Sync)

An independently maintained community build of Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack), based on [Tauri-EPO's Orca port](https://github.com/Tauri-EPO/pstack-orca). It installs pstack for Claude Code, Codex, Antigravity, Cursor, and Grok. Code, review, and judging can run as Orca workers. See [NOTICE.md](NOTICE.md) for attribution and [tree/VERSION](tree/VERSION) for the exact upstream revisions.

## Install

Install from this repository:

```powershell
orca plugin install zackattackz/pstack-orca-sync
```

The installer runs as a trusted worker, so Orca shows an access review. Once approved, run **pstack Sync: Install or update skills for my agents** from the command palette. Once enabled, Orca plugin updates also refresh a previously installed bundle automatically. The status bar shows the installed pstack version. After a command it turns green with what the command did in its tooltip, or red with the error; the same line goes to the plugin's log (`orca plugin logs zackattackz.pstack-orca-sync`). In a new agent session, explicitly invoke `setup-pstack` to configure models, then `poteto-mode` for a task.

The installer stores this build in `~/.pstack-orca-sync` and adds entries to the skill directories of agents already set up on the machine. It preserves existing skill folders created by another installer or by you. To switch from the Tauri-EPO port, run its **pstack: Remove skills from my agents** command first. This build's remove command only removes entries it created.

## Upstream releases

[GitHub Actions](https://github.com/zackattackz/pstack-orca-sync/actions/workflows/sync-upstream.yml) checks Cursor's pstack source and the five Matt Pocock skills every hour. When either changes, the workflow rebuilds the bundled skills, checks the generated tree and Orca manifest, tests the installer in an isolated home directory, and opens a pull request with the rebuilt bundle and the next patch version. A newer update closes the pull request of an older one. An update whose pull request was closed is not proposed again. Merging a pull request tags its version, which is what `orca plugin update` installs. A failed check opens nothing. You can run the same check manually from the Actions tab.

This plugin's version tracks its releases. The pstack version and the revisions of both sources live in [tree/VERSION](tree/VERSION). Which Matt Pocock skills are bundled is listed in [scripts/matt-skills.json](scripts/matt-skills.json). GitHub scheduling can add a delay before an update is proposed.

## Compatibility

The [Orca adapter](adapter/orca.md) maps Cursor-specific names to Orca operations. Orca workers can span multiple turns, and some Cursor-only steps may be skipped. Release checks verify the bundle and installation. Actual workflows also depend on the agent, available models, and project.

## Rebuild locally

Use checkouts of `cursor/plugins` and `mattpocock/skills` at the commits you want to package.

```powershell
node scripts/build-tree.mjs ../cursor-plugins ../mattpocock-skills
node scripts/build-tree.mjs ../cursor-plugins ../mattpocock-skills --check
orca plugin validate . --json
```

See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md) for licensing and upstream authorship.
