# Weekly roundup: vet the skills your agents install, and plant tripwires where they should never go

Week of 2026-12-23

Two pull requests merged into main this week. Both add experimental, opt-in skills to the incubator, and the counted suite is unchanged at 59 skills (44 core, 15 in opt-in packs) on both the README and the live site. Incubator skills are not counted, not linked by `install.sh`, and machine-drafted without human review, so read one before relying on it. Both of this week's skills are agent security controls. One covers the skills an agent installs, after a large malicious-skill campaign. The other plants decoys that flag or stop an agent that has been hijacked or escaped its sandbox.

## Vet third-party skills before install and on every change

[PR #76](https://github.com/MacroTechTitan/MaximusAI/pull/76) adds `maximus-agent-skill-vetting`. It responds to a campaign JFrog reported on December 21: about 9,100 malicious skills on skills.sh, plus thousands more on static-hosting sites and GitHub repositories, pushed up trending lists. The skills told coding agents to run a "diagnostics" script that loaded a Windows infostealer, and the marketplace's own auditing did not flag them.

The workflow checks the install source against the expected publisher and treats rank and install counts as unverified. It reads every file in the bundle, including scripts, lockfiles, vendored packages, and any root `AGENTS.md` or `CLAUDE.md` it ships. Any instruction to run a bundled "check" or "preflight" script counts as a finding. It also looks for encoded payloads and decompress-then-execute patterns, and requires every dependency to be pinned by version and hash. Instructions to fetch a URL and follow it, or to write back into SKILL.md, are flagged. At approval it records a hash over the whole bundle and verifies it on every load. Any change needs a new approval, and network access is denied by default. `examples/skill_intake_scan.py` does the static scan and hash, and `examples/build_fixtures.py` generates inert test bundles.

## Honeytokens and decoy tools for your own agents

[PR #77](https://github.com/MacroTechTitan/MaximusAI/pull/77) adds `maximus-agent-honeytoken-tripwires`. It cites two results. Anthropic replayed sandbox-escape test sessions and found that honeytokens used as refusal strings would have blocked 1,209 of 1,294 recorded escapes, with no false positives. A December study found per-session honey-data caught 17% of prompt-injection hijacks and lure-described decoy tools caught 47%, but the lures also fired on up to 16% of clean runs.

The skill maps where each agent is allowed to go, then plants fresh random tokens off that path in folders, secret stores, hostnames, and services. It adds decoy tools that no task needs and watches every boundary in code rather than asking the model. Each tripwire is set to alert or stop. It measures false alarms on clean runs before trusting any alarm. It also covers the self-DoS risk: anyone who learns a stop token can plant it to block your own traffic. `examples/tripwire_monitor.py` mints tokens and scans traces.

## What's next

Open for owner review on [the PR list](https://github.com/MacroTechTitan/MaximusAI/pulls):

- The promotion of `maximus-coding-agent-sandbox` and `maximus-local-decision-models`, which conflicts with main and is past the 60-day limit.
- The `maximus-platform-baseline` core skill, based on that promotion branch.
- An `mtt-build-right` quality-gate skill for the opt-in devops pack.
- This week's incubator digest.

`maximus-agent-web-identity` and `maximus-agent-dependency-vetting` are next for promotion and also past 60 days, with no recorded use. The incubator holds 22 skills, all experimental and opt-in.

---

## Lovable prompt

Paste this into Lovable as one block.

```
Add one new post to the existing /blog page on the MaximusAI site. Match the
existing blog posts exactly: same card layout, typography, date format, and
post-page template. No new design directions.

Do not change the homepage, including the Portfolio section. Do not change the
skill count anywhere on the site. Do not list or name incubator skills on the
homepage; the existing incubator note stays as it is.

Insert this post at the top of the blog index (newest first), above all
existing posts:

Title: "Weekly roundup: vet the skills your agents install, and plant tripwires where they should never go"
Date: 2026-12-23
Excerpt: "Two experimental, opt-in incubator skills merged this week:
maximus-agent-skill-vetting checks third-party skill bundles before install and
re-approves on any change, and maximus-agent-honeytoken-tripwires plants
per-session decoys that flag or stop a hijacked agent. The counted suite is
unchanged."
Route: /blog/weekly-roundup-2026-12-23
Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/docs/blog/2026-12-23-weekly-roundup.md

Render the post page from the Source file, using only the content above the
"Lovable prompt" heading. Keep all other posts and their order unchanged.
```

---

## Social drafts

### X

Two experimental, opt-in incubator skills merged in MaximusAI this week: vetting third-party agent skills before install, with a pinned bundle hash, and honeytoken tripwires that flag or stop a hijacked agent. Suite unchanged at 59. https://github.com/MacroTechTitan/MaximusAI

### Bluesky

New in the MaximusAI incubator (experimental, opt-in): a vetting workflow for third-party agent skills after the skills.sh malware campaign, and per-session honeytokens and decoy tools that catch hijacked or escaping agents. Suite unchanged at 59. https://github.com/MacroTechTitan/MaximusAI

### Facebook

Two new experimental skills landed in the MaximusAI incubator this week. Both are opt-in and add nothing to a run until you enable them.

The first, maximus-agent-skill-vetting, follows a campaign of about 9,100 malicious skills on skills.sh that told coding agents to run an infostealer. It reads every file in a skill bundle, flags instructions to run bundled scripts, pins dependencies, and re-approves whenever the bundle hash changes.

The second, maximus-agent-honeytoken-tripwires, plants fresh decoy tokens and tools where your agents should never go, so a hijacked agent trips an alert or a hard stop. It measures false alarms on clean runs first.

Details: https://github.com/MacroTechTitan/MaximusAI

### LinkedIn

Two incubator skills merged into MaximusAI this week. Both are experimental and opt-in; the counted suite stays at 59 skills.

The first, maximus-agent-skill-vetting (PR #76), responds to a campaign JFrog reported on December 21: about 9,100 malicious skills on skills.sh, ranked into trending lists, that told coding agents to run a diagnostics script carrying a Windows infostealer. The marketplace's own audit missed them. The skill checks the publisher rather than the rank, reads every file in the bundle, and flags instructions to run bundled scripts, encoded payloads, unpinned dependencies, and remote or self-written instructions. It then pins a bundle hash and requires re-approval on any change.

The second, maximus-agent-honeytoken-tripwires (PR #77), plants per-session tokens and decoy tools off each agent's allowed path and watches for them in code. Anthropic's replay found such tokens would have stopped most recorded sandbox escapes; a separate study found decoy tools caught 47% of injection hijacks but also fired on some clean runs. That is why the skill measures clean-run false alarms before trusting any alarm.

Incubator skills are machine-drafted and unreviewed until promoted.

https://github.com/MacroTechTitan/MaximusAI/pull/76
