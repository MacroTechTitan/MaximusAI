# Weekly roundup: Maximus reaches 67 skills, a free PDF viewer, and a one-line install

Week of 2026-12-30

This was the busiest week since launch. Eighteen pull requests merged into main. The counted suite went from 59 to 67 skills, now 50 core and 17 in opt-in packs, and the README and live site both show 67. The repo gained a free PDF viewer, a one-line install path, and CI that checks every skill. Two new incubator skills also landed. Incubator skills are experimental, opt-in, and not counted.

## Six skills join core

[PR #63](https://github.com/MacroTechTitan/MaximusAI/pull/63) promotes `maximus-coding-agent-sandbox` and `maximus-local-decision-models` from the incubator after a source-by-source review that corrected several dates and figures. [PR #68](https://github.com/MacroTechTitan/MaximusAI/pull/68) adds `maximus-platform-baseline`, a launch floor for AI-built web platforms with a read-only probe for headers, redirects, `security.txt`, soft 404s, and email DNS records. [PR #82](https://github.com/MacroTechTitan/MaximusAI/pull/82) adds `maximus-problem-solving`: check the premise, keep at least three rival explanations, and run the test that separates them. [PR #85](https://github.com/MacroTechTitan/MaximusAI/pull/85) adds `maximus-secret-leak-response`, which scans both history and files, never prints a secret, and revokes before any history rewrite. [PR #86](https://github.com/MacroTechTitan/MaximusAI/pull/86) adds `maximus-performance-tuning`: measure, profile, change one thing, and compare runs with a 95% interval. None of the new procedures has been tested against a no-skill baseline, and each PR says so.

## Two pack skills

[PR #75](https://github.com/MacroTechTitan/MaximusAI/pull/75) adds `mtt-build-right`, a build and hand-off quality gate, to the Dev Workflow pack. [PR #81](https://github.com/MacroTechTitan/MaximusAI/pull/81) adds `mtt-filmmaking` to the Film pack. Both are project-specific, so they live in opt-in packs.

## Maximus PDF

[PR #80](https://github.com/MacroTechTitan/MaximusAI/pull/80) adds Maximus PDF v0.1.0, a free viewer that runs as an installable web app or a Chrome extension. Files stay on the device, and it prints at the PDF's own paper size. [PR #90](https://github.com/MacroTechTitan/MaximusAI/pull/90) upgrades pdf.js to fix a high-severity advisory, adds a Content-Security-Policy, and raises the minimum Chrome version to 147.

## Install, CI, and counts

[PR #83](https://github.com/MacroTechTitan/MaximusAI/pull/83) adds `npx skills add` and a Claude Code marketplace file offering core and each pack as plugins. [PR #84](https://github.com/MacroTechTitan/MaximusAI/pull/84) splits skill work from plumbing so skill PRs stop conflicting. [PR #88](https://github.com/MacroTechTitan/MaximusAI/pull/88) generates every count from the folders. [PR #89](https://github.com/MacroTechTitan/MaximusAI/pull/89) adds CI for frontmatter, the incubator, and bundled example tests. [PR #91](https://github.com/MacroTechTitan/MaximusAI/pull/91) syncs the catalog to 67. [PR #92](https://github.com/MacroTechTitan/MaximusAI/pull/92) keeps the homepage prompt in line with the merged product section. [PR #78](https://github.com/MacroTechTitan/MaximusAI/pull/78) merged the December 23 incubator digest.

## Two incubator skills

[PR #93](https://github.com/MacroTechTitan/MaximusAI/pull/93) adds `maximus-agent-interrupted-calls`. A cut-off tool call is recorded before dispatch, carries a runtime-owned idempotency key, and is checked against the target instead of being replayed. [PR #94](https://github.com/MacroTechTitan/MaximusAI/pull/94) adds `maximus-desktop-agent-guardrails` for agents that drive the mouse and keyboard. It covers a separate account or VM, a deny-by-default app list, hard stops on sending and buying, and approvals tied to one action on one screen.

## What's next

- This week's incubator digest is [open for owner review](https://github.com/MacroTechTitan/MaximusAI/pulls). It names `maximus-agent-skill-vetting` as the next promotion candidate, pending a human review and a test on 20 public skill repos.
- Four incubator skills from October are past 60 days and are retirement candidates on age alone.

---

## Lovable prompt

Paste this into Lovable as one block.

```
Add one new post to the existing /blog page on the MaximusAI site. Match the
existing blog posts exactly: same card layout, typography, date format, and
post-page template. No new design directions.

Do not change the homepage, including the product section. Do not change the
skill count anywhere on the site. Do not list or name incubator skills on the
homepage; the existing incubator note stays as it is.

Insert this post at the top of the blog index (newest first), above all
existing posts:

Title: "Weekly roundup: Maximus reaches 67 skills, a free PDF viewer, and a one-line install"
Date: 2026-12-30
Excerpt: "Eighteen PRs merged this week. Six skills joined core and two joined
opt-in packs, taking the suite to 67. The repo also gained Maximus PDF, a free
on-device PDF viewer, a one-line install with a Claude Code marketplace, and CI
for every skill. Two experimental, opt-in incubator skills also landed."
Route: /blog/weekly-roundup-2026-12-30
Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/docs/blog/2026-12-30-weekly-roundup.md

Render the post page from the Source file, using only the content above the
"Lovable prompt" heading. Keep all other posts and their order unchanged.
```

---

## Social drafts

### X

MaximusAI is at 67 skills after a big week: six new core skills, including secret-leak response and performance tuning, a free on-device PDF viewer, a one-line install, and CI for every skill. https://github.com/MacroTechTitan/MaximusAI

### Bluesky

MaximusAI went from 59 to 67 skills this week: two incubator promotions and new core skills for platform baselines, problem solving, leaked secrets, and performance tuning. Also new: Maximus PDF, a one-line install, and skill CI. https://github.com/MacroTechTitan/MaximusAI

### Facebook

MaximusAI now has 67 skills: 50 core and 17 in opt-in packs. This week two incubator skills passed review into core, and four new core skills cover platform launch baselines, problem solving, leaked-secret response, and performance tuning.

The repo also shipped Maximus PDF, a free PDF viewer that keeps files on your device and prints at the right paper size. It runs as a web app or a Chrome extension. You can now install the skills with one command or as Claude Code plugins, and CI checks every skill on every PR.

Details: https://github.com/MacroTechTitan/MaximusAI

### LinkedIn

Eighteen pull requests merged into MaximusAI this week, and the suite went from 59 to 67 skills: 50 core and 17 in opt-in packs.

Two incubator drafts, coding-agent sandboxing and local decision models, were promoted after their sources were re-checked (PR #63). Four new core skills arrived alongside them: platform-baseline, a launch floor for AI-built web platforms; problem-solving, which keeps rival explanations alive until a test separates them; secret-leak-response, which revokes first and never prints a secret; and performance-tuning, which proves a speedup with a confidence interval. Each PR states what was not tested, including the lack of a no-skill baseline.

The repo also gained Maximus PDF (PR #80), a free on-device viewer for the web and Chrome, patched this week for a pdf.js advisory. There is now a one-line install with a Claude Code marketplace (PR #83), skill counts generated from the folders, and CI that checks frontmatter and runs bundled example tests.

Two experimental, opt-in incubator skills also merged. One covers interrupted tool calls, the other guardrails for desktop agents.

https://github.com/MacroTechTitan/MaximusAI
