# Toolkits

Third-party tools Maximus points an agent at for a kind of work. Each file is one toolkit; each
entry is one repo, pinned to the commit that was checked.

| File | Toolkit | Entries |
|---|---|---|
| [`frontend-design.json`](./frontend-design.json) | Design direction, UI systems, components, references, frontend implementation | 10 |

The rules for choosing and using these (which one for which job, what to check first) live in
DevOS: `design/frontend-toolkit` in [devos-docs](https://github.com/MacroTechTitan/devos-docs).

## Rules

- **Listed, not bundled.** Nothing here is copied into this repo. Install from upstream with the
  command in the entry, at the pinned commit when the installer allows it.
- **Status is honest.** `listed` means the repo, license, install path and requirements were
  checked. It becomes `in-use` only after it has shipped work on an MTT product.
- **Third-party skills are untrusted input.** Read a skill's `SKILL.md` before installing it, and
  re-read it before bumping the pinned commit.
- **Check the license before shipping output.** One entry (`better-react-web-ui`) has a share-alike
  license, and MCP servers return code under each source's own license.
- **Keys stay with the owner.** Entries that need an API key or an account say so in `needs`.
  Keys go in the owner's own env, never in this repo or in chat.

## Checks

```bash
python3 scripts/check_toolkit.py          # offline, runs in CI
python3 scripts/check_toolkit.py --drift  # reports upstream commits newer than the pin
```

`single_line_frontmatter` says whether the repo's SKILL.md files already use the single-line
frontmatter OpenClaw's parser needs. `false` means a converted copy is needed before loading the
skill in OpenClaw; Claude Code, Cursor and Codex load it as is.
