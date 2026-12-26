# Plumbing handoff for Claude Code

*Written 2026-12-25, with `main` at `7a39e26` and 64 skills (48 core, 16 in packs).*

Read `CLAUDE.md` first, especially "Who does what". Work top to bottom, one PR per
item, each branched from `main`. Open PRs and stop there: the human approves every
merge, publish, and settings change.

## 1. Bring the website up to date

The live site says 59 skills. The desired state is in
`docs/lovable-homepage-prompt.md`.

1. Connect Lovable: `claude mcp add --transport http lovable "https://mcp.lovable.dev"`,
   then log in when the browser opens
   ([Lovable docs](https://docs.lovable.dev/integrations/lovable-mcp-server)).
2. This connection can reach every project in the account. Work only on the project
   behind maximus.macrotechtitan.com, and confirm which one that is before editing.
3. Edits use Lovable credits. The workspace ran out on 2026-12-13, so check first.
4. Send Block 1, then Block 2, in a draft. Show the human the result.
5. Publish only after approval. Then run the file's "After pasting" checklist
   against the raw HTML, and record the date in its changelog.

## 2. Add CI

Nothing checks skills or the catalog on a PR today; the only workflow is for the
PDF app. Add one that runs on every PR and fails when:

- a `SKILL.md` has frontmatter that does not parse as YAML, a missing `name` or
  `description`, a multi-line key, or a name that differs from its folder
- an incubator skill fails `packs/incubator/validate.py` (it needs folder paths)
- a bundled `test_*.py` under a skill's `examples/` fails

Run `python3 scripts/build_marketplace.py --check` on `main` and on sync PRs, not on
skill PRs. A new skill makes that file out of date until the sync PR lands.

Pin actions to commit SHAs and give the workflow read-only permissions.

## 3. Generate the counts

The total is typed by hand in the README and many places in the homepage prompt,
which is why every skill PR used to conflict. Extend `scripts/` so one command
rewrites every count from the folders, with a `--check` mode. Rules: core excludes
`_template` and the three OpenClaw base tools (`file-ops`, `memory-keeper`,
`web-research`); the incubator is never counted.

## 4. Unblock PR #81

`feat/filmmaking-pack` conflicts with `main` in `README.md`. Merge `main` in, keep
the skill, and correct the counts. If nothing else has merged, the total is 65.

## 5. Finish the repo page

Needs approval for each: a description without a skill count, topics trimmed to
about 10, a first release, a social preview image (uploaded by hand in Settings),
and three starter issues. Why these matter is in
[`docs/promo/launch-plan-2026-12.md`](../promo/launch-plan-2026-12.md).

## 6. Clean up metadata

At last count, 16 `SKILL.md` files, including `mtt-build-right` and
`mtt-claude-cursor`, used an unquoted JSON `metadata` value that
`agentskills validate` rejects. Normal YAML parsers accept it. Check that a change
also works in OpenClaw's parser before touching all of them.

## Ground rules

- Never put a key or token in a file, a PR, or a chat.
- No force-push to `main`, and no merging your own PR.
- If something fails, report the exact error and what is needed.
