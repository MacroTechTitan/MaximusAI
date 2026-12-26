# Secret scanning — dated notes, 2026-12-25

Recheck versions and flags before relying on them.

## Tools

| Tool | Version tested | License | State |
|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) | 8.30.1 | MIT | The README calls it feature complete, with security patches only from here. The maintainer is moving to Betterleaks. |
| [Betterleaks](https://github.com/betterleaks/betterleaks) | 2.0.3 | MIT | Active. Its flags differ from Gitleaks: a Gitleaks command line fails with exit 126. |

Gitleaks' older `detect` and `protect` commands are deprecated in favor of `git`, `dir`, and `stdin`.

## What we saw

One throwaway repo on Linux with made-up secrets: a GitHub token committed then deleted, one on another branch, one in a stash, one in an ignored `.env`, plus `password=hunter2` and a database URL containing a password in a committed file.

| Check | Gitleaks | Betterleaks |
|---|---|---|
| History scan finds deleted, other-branch, and stashed tokens | Yes, all 3 | Yes, all 3 |
| History scan finds the ignored `.env` | No | No |
| File scan finds the ignored `.env` | Yes | Yes |
| `password=hunter2` | Missed | Found, low confidence |
| Password inside the database URL | Missed | Missed |
| Report holds full secrets without `--redact` | Yes | Yes |
| History scan of a folder that is not a repo | "no leaks found", exit 0 | Error, exit 1 |
| Direct path scan also reads `.git/objects` | No | Yes |

This is one small case. It shows the traps are real. It does not rank the tools.

## Sources

- [GitHub: removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository): revoke first, when a rewrite is not needed, what survives a force push, and the `git-filter-repo --sensitive-data-removal` steps (version 2.47 or later).
- [Gitleaks README](https://github.com/gitleaks/gitleaks/blob/master/README.md): commands, exit codes, `--redact`, `.gitleaksignore`, pre-commit setup.
- [Betterleaks README](https://github.com/betterleaks/betterleaks/blob/main/README.md): validation sends the candidate key to the provider's API.
