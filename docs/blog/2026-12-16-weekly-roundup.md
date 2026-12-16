# Weekly roundup: a portfolio section, a domain verification package, and tests for skills and agent-written tests

Week of 2026-12-16

Four pull requests merged into main this week. Two are owner changes outside the skill catalog: a portfolio of Macro Tech Titan products, and a TypeScript package for proving domain ownership. The other two are new experimental, opt-in incubator skills, both about whether tests actually verify anything. The counted suite is unchanged at 59 skills (44 core, 15 in opt-in packs), and the live homepage now shows 59 too. Incubator skills are not counted, not linked by `install.sh`, and are machine-drafted without human review.

## Portfolio of eight products

[PR #69](https://github.com/MacroTechTitan/MaximusAI/pull/69) adds `docs/portfolio.md` and a Portfolio section to the README and homepage prompt. It covers OptimaQuant, Deal Match AI, TitanShield, WindowZen Optimizer, TelePath OS, ExoTrade, DevOS, and Anything. Every claim was taken from each product's live site on December 13, and the "where AI fits" line repeats only what that site says. Source links appear only where the repository is public. The section is now on the live homepage.

## Domain ownership verification package

[PR #70](https://github.com/MacroTechTitan/MaximusAI/pull/70) adds `packages/domain-verification/`, a framework-agnostic TypeScript package with no runtime dependencies. It generates tokens, builds TXT records and `.well-known` paths, detects the DNS provider from nameservers, and verifies by TXT or HTTPS. Every fetch to a user-controlled host goes through an SSRF guard: HTTPS on 443 only, all resolved addresses must be public, same-host redirects only. It also builds signed Domain Connect apply URLs, with the private key passed in by the caller. The PR reports 126 passing tests. Token storage, re-verification, and rate limits stay in the app.

## Regression-test skills, not only code

[PR #71](https://github.com/MacroTechTitan/MaximusAI/pull/71) adds `maximus-skill-regression-eval`. It cites an IBM workshop paper in which 162 of 175 runs that got the final numbers right still failed at least one workflow check. The skill writes trigger, near-miss, and quality cases, and grades process (tool choice, order, arguments, state) as well as outcome. It runs a baseline arm without the skill, repeats each case at least three times on every supported model and harness, and gates on a promote, fix, or roll back verdict. `examples/compare_skill_runs.py` compares baseline and candidate runs.

## Check what agent-written tests verify

[PR #72](https://github.com/MacroTechTitan/MaximusAI/pull/72) adds `maximus-agent-test-verification`. Its starting point is a Google Cloud trial where 27 of 37 builds that passed the agents' own tests failed a hidden answer key. The skill keeps acceptance tests the builder cannot read, replaces the coverage gate with a mutation gate on changed lines, and scans for weak, trivial, and mock-only assertions. Surviving mutants go back to the agent, and repairs are scored on held-out mutants. A different model family reviews. `examples/mutation_probe.py` is a standard-library mutation probe and assertion scan.

## What's next

Open for owner review on [the PR list](https://github.com/MacroTechTitan/MaximusAI/pulls):

- The promotion of `maximus-coding-agent-sandbox` and `maximus-local-decision-models` to core. Both passed the 60-day incubator limit on December 13, and the PR now needs a rebase after the portfolio change.
- An owner-requested core skill, `maximus-platform-baseline`, a launch checklist for AI-built web platforms.
- This week's incubator digest.

Next promotion candidates: `maximus-agent-web-identity` and `maximus-agent-dependency-vetting`, with no recorded use yet. The incubator holds 20 skills, all experimental and opt-in.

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

Title: "Weekly roundup: a portfolio section, a domain verification package, and tests for skills and agent-written tests"
Date: 2026-12-16
Excerpt: "This week brought a portfolio of eight Macro Tech Titan products, a
dependency-free TypeScript package for domain ownership verification with an
SSRF guard, and two experimental, opt-in incubator skills:
maximus-skill-regression-eval and maximus-agent-test-verification. The counted
suite is unchanged."
Route: /blog/weekly-roundup-2026-12-16
Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/docs/blog/2026-12-16-weekly-roundup.md

Render the post page from the Source file, using only the content above the
"Lovable prompt" heading. Keep all other posts and their order unchanged.
```

---

## Social drafts

### X

This week in MaximusAI: a domain ownership verification package with an SSRF guard, a product portfolio, and two experimental, opt-in incubator skills for testing skills and agent-written tests. Suite unchanged at 59. https://github.com/MacroTechTitan/MaximusAI

### Bluesky

New in MaximusAI: a dependency-free TypeScript package for domain ownership checks, a portfolio of eight products, and two experimental, opt-in incubator skills: regression evals for agent skills, and mutation checks on agent-written tests. Suite at 59. https://github.com/MacroTechTitan/MaximusAI

### Facebook

MaximusAI added a domain verification package this week. It proves a user controls a domain by TXT record or a well-known file, routes every fetch through an SSRF guard, and has no runtime dependencies. The repo and homepage also gained a portfolio of eight Macro Tech Titan products.

Two experimental, opt-in incubator skills merged as well. maximus-skill-regression-eval tests a skill against a baseline across models and grades the process, not only the answer. maximus-agent-test-verification checks agent-written tests with hidden acceptance tests and mutation testing.

Details: https://github.com/MacroTechTitan/MaximusAI

### LinkedIn

Four changes merged into MaximusAI this week. The counted suite stays at 59 skills.

PR #70 adds a framework-agnostic TypeScript package for domain ownership verification. It builds TXT records and well-known paths, detects the DNS provider, verifies over DNS or HTTPS, and sends every fetch to a user-controlled host through an SSRF guard that allows only public addresses on HTTPS 443. The PR reports 126 passing tests.

PR #69 adds a portfolio of eight Macro Tech Titan products, with each claim taken from the product's own site.

Two experimental, opt-in incubator skills also merged. maximus-skill-regression-eval (PR #71) starts from an IBM study where most runs with correct final numbers still broke the workflow. It grades tool choice and order as well as outcome, runs a baseline arm, and repeats cases across models. maximus-agent-test-verification (PR #72) follows a trial where most builds that passed their own tests failed a hidden answer key. It uses hidden acceptance tests, mutation gates on changed lines, and assertion-strength scans.

Incubator skills are machine-drafted and unreviewed until promoted.

https://github.com/MacroTechTitan/MaximusAI/pull/70
