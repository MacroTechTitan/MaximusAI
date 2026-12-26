---
name: maximus-secret-leak-response
description: "Find and shut down leaked API keys, tokens, and passwords in a repo: scan history and working files, revoke before cleaning, decide whether to rewrite history, and block the next one. Use for 'I committed a key', 'leaked secret', 'is my repo safe to make public', 'scan for secrets', 'gitleaks', 'rotate this token'."
metadata: '{"openclaw": {"pillar": "build", "source": "maximus"}}'
---

# Maximus — Secret Leak Response

You own the accounts and make the call on every revoke. This skill finds what leaked, puts the work in the right order, and proves the hole is closed.

The common mistake is deleting the line and committing. The key stays in history and still works. The second is scanning one place, seeing "no leaks found", and stopping.

## When to use

- A key, token, or password was committed, pasted, or logged.
- A private repo is about to become public, or a repo is being handed over.
- Setting up a check so it does not happen again.

## Scope boundary

| Need | Use |
|---|---|
| Proof that someone used the key, or an agent did damage with it | maximus-debug-incident, then return here |
| What an agent's credentials should be allowed to do | maximus-agent-access-review |
| Site-wide security headers and launch checks | maximus-platform-baseline |
| A secret in a repo, a file, or its history | this skill |

## Procedure

1. **If a live key is already known, revoke it now.** Do not wait for the scan. Ask the owner to revoke it at the provider. If revoking would take production down, issue the new key first, switch over, then revoke the old one, all in one sitting.
2. **Scan two places, because each misses what the other finds.** History holds keys deleted long ago. Working files hold an ignored `.env` that was never committed. Run `examples/leak_triage.py <repo>`, which does both with Gitleaks or Betterleaks and never prints a value.
3. **Prove the scan ran.** Use a full clone, confirm the path is a repo, and confirm the commit count is not zero. Then plant a fake token in a throwaway repo and check the scanner finds it.
4. **Search for what scanners miss.** They match known key shapes. Search by hand for `password=`, connection strings with a login inside, private hostnames, and customer data.
5. **Sort each finding** with the table below. Read the line in context: a placeholder in a test is not a leak.

   | Finding | Do |
   |---|---|
   | Pushed, shared, logged, or pasted anywhere | Treat as stolen. Revoke. |
   | Committed locally, never pushed | Remove it from the commit before pushing. Revoke if in doubt. |
   | Only in an ignored local file | Not a leak. Check its permissions and that it is still ignored. |
   | Test value or placeholder | Mark that one line as allowed, with a reason. |

6. **Check for use.** Look at the provider's access log from the first exposed commit, not from today. Note anything unfamiliar. No log means unknown, not clean.
7. **Move the new value** into the host's environment settings or a secret manager. The code reads a name, never a value.
8. **Decide on history last.** Once a key is revoked, GitHub says a rewrite is generally not needed. Rewrite only for data that cannot be revoked, such as personal records. It breaks open PRs, signatures, and every clone, so it needs the owner's explicit yes.
9. **Verify.** Call the provider with the old key and confirm it is refused. Confirm the app works on the new one. Scan again.
10. **Block the next one.** Add a pre-commit scan, a CI scan, and the host's push protection. Commit an `.env.example` with names only.

## Report

For each secret: type, where it was, whether it was pushed, revoked at what time and by whom, use found in the logs, and what is still open. Never the value.

## Gotchas

- **"No leaks found" can mean nothing was scanned.** `gitleaks git` pointed at a folder that is not a repo prints that line and exits 0.
- **The report is a new leak.** A Gitleaks JSON report holds every secret in full unless you pass `--redact`. Never commit it, upload it as a CI artifact, or paste it into a chat.
- **CI clones are shallow.** A default checkout has one commit, so a history scan sees almost nothing. Fetch full history.
- **Stashes count.** A key in `git stash` is in the repo's objects. Local, but there.
- **Live validation sends the key out.** Betterleaks can test keys against the provider. It is off by default. Turn it on only for keys you own.
- **A force push does not erase.** Old commits stay reachable in forks, clones, cached views, and pull requests.
- **Browser code has no secrets.** Anything with a `NEXT_PUBLIC_` or `VITE_` prefix ships to every visitor, whatever the env settings say.
- **Never paste the key into the agent.** Name it by type and location.

Tool versions, test results, and sources: `references/secret-scanning-2026-12.md`.
