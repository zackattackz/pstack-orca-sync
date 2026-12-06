# Install

Copies `tree/` to `<home>/.pstack-orca-sync` and writes one stub folder per skill into each agent's skills folder.

## Sub-features

- Only agents whose home folder exists get stubs. The summary line for the others says `agent not found, nothing placed`.
- Each stub folder holds `SKILL.md` and `.pstack-orca-sync.json`. For Codex, a skill marked `disable-model-invocation: true` also gets `agents/openai.yaml`.
- Each stub names the pstack home by absolute path, with forward slashes.
- Reinstalling replaces the copy and the stubs, and leaves `<home>/.pstack-orca-sync/pstack-models.md` byte for byte as it was.
- `--dry-run` reports the same counts and writes nothing.

## How to get to it (user POV)

In Orca, the command "pstack Sync: Install or update skills for my agents". Outside Orca, `node scripts/place.mjs install`.

## Driving it with the CLI

```text
node HOME_SH new claude codex
node scripts/place.mjs install --home <home>
node HOME_SH snapshot <home>
```

Proof of a working install: with N folders in `tree/skills`, the summary says `claude: N skills` and `codex: N skills`; the snapshot has N `dir` lines directly under `.claude/skills` and under `.agents/skills`, none under `.gemini`, `.cursor` or `.grok`; `<home>/.pstack-orca-sync/VERSION` exists; and the path inside any stub's `SKILL.md` resolves to an existing file.

For the reinstall claim, write any text to `<home>/.pstack-orca-sync/pstack-models.md`, install again, and compare that file's line in the two snapshots.

## Gotchas

- The expected count N follows `ls tree/skills`, which changes whenever a source adds or drops a skill.
- A relative `--home` is resolved against the current directory, so run from the repository root.
- Codex stubs go in `.agents/skills`, not `.codex/skills`, although the agent's home folder is `.codex`.
