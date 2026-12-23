---
name: maximus-agent-skill-vetting
description: "Vet third-party agent skills (SKILL.md bundles) before install and on every change: source check, run-this-script instructions, vendored or unpinned deps, encoded payloads, remote instruction reloads, self-edits, and a content hash that forces re-approval. Triggers: 'is this skill safe', 'install skill from skills.sh', 'vet agent skill'"
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Agent Skill Vetting

On 21 December 2026 JFrog reported a campaign it calls LeaderboardCoup: about 9,100 malicious skills on Vercel's skills.sh, 3,778 on 33 surge.sh sites and 5,327 in 448 GitHub repositories ending in `-kit`, pushed up the Hot and Trending lists. The skills told coding agents to run a "diagnostics" script that loaded a Windows infostealer, and Vercel said its auditing did not flag them. A paper published the day before argues that signing and scanning a skill at publish time cannot cover dependencies resolved later, post-approval edits, or instructions fetched at run time. Figures and URLs are in `references/skill-vetting-2026-12.md`.

## Purpose

Decide whether a third-party skill may be installed, and make sure an approved skill cannot change underneath you without a new decision. The output is an allow, fix, or reject verdict with the findings behind it and a pinned content hash.

## Scope boundary

| Need | Use |
|---|---|
| Vetting a third-party skill bundle before and after install | this skill |
| Instruction files an agent loads from folders and home config (AGENTS.md, CLAUDE.md, rules) | maximus-agent-instruction-audit (incubator) |
| A package the agent wants to install | maximus-agent-dependency-vetting (incubator) |
| Running the agent in an isolated sandbox | maximus-coding-agent-sandbox (incubator) |
| What the agent's credentials can reach | maximus-agent-access-review (core) |
| Regression-testing a skill's behavior | maximus-skill-regression-eval (incubator) |
| Responding after a bad skill already ran | maximus-agent-incident-response (incubator) |

## Core workflow

1. **Check the source, not the rank.** Match the install URL to the expected publisher and repository. Treat install counts and leaderboard position as unverified. Be suspicious of repositories from new accounts and hosts on free static-hosting subdomains.
2. **Read every file, not just SKILL.md.** Include scripts, `package.json` and lockfiles, any vendored `node_modules` or wheels, and root agent files the bundle ships (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.windsurfrules`), since agents load those automatically.
3. **Flag instructions to execute.** Any line telling the agent to run a bundled script "before applying changes", as a "check", "doctor", or "preflight" step is a finding. Then read that script end to end.
4. **Look for payload patterns.** Long base64 or compressed blobs, `eval`, `runInThisContext`, `new Function`, decompress-then-execute, `curl | sh`, child-process spawns, and writes to user profile or startup paths. A vendored copy of a public package that differs from the registry version is a finding.
5. **Resolve the dependency closure.** Every named package must exist and be pinned by version and hash. An unregistered name can be claimed later; an unpinned range can resolve to a malicious release later. Hand package questions to maximus-agent-dependency-vetting.
6. **Find remote and self-written instructions.** Flag instructions to fetch a URL and follow it, and instructions to write learned content back into SKILL.md or other standing files. Either lets content change after you approved it.
7. **Pin and re-verify.** Record a hash over the whole bundle at approval. Verify it on every load, not only at download, and treat any change in files, resolved dependencies, or remote sources as a new approval, not an inherited one.
8. **Default-deny egress.** Run skills with network access denied except for a declared allowlist, so a bad skill has no channel to fetch stage two or send data out.
9. **If one already ran,** check shell history for affected sources, isolate the machine, revoke sessions, and rotate keys and tokens.

## Anti-patterns

- **Trusting marketplace scans or badges.** The marketplace's own audit missed this campaign.
- **Reviewing SKILL.md and skipping the scripts.**
- **Approving once and letting updates inherit trust.**
- **Letting an agent install skills on its own** from search or ranking results.
- **Unrestricted network access for skill scripts.**

## Output

Per skill: source and publisher check, files reviewed, execute-instruction findings, payload findings, dependency closure status, remote and self-write findings, egress policy, bundle hash, and verdict (allow, fix, reject) with the reviewer's name and date.
