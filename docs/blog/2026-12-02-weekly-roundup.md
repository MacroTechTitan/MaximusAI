# Weekly roundup: the first incubator promotions, cache-aware agent context, and honest trading backtests

Week of 2026-12-02

This was the first week the incubator's promotion gate was used. One owner-reviewed PR moved two scout-drafted skills out of the incubator and into the counted suite, which the README now lists as 59 skills: 44 core and 15 in opt-in packs. The live homepage still shows 57 until the owner pastes that PR's Lovable blocks. Separately, the scout shipped two new experimental, opt-in incubator skills, which are not counted. They cover cache costs inside agent loops and checking whether an LLM trading backtest supports a skill claim.

## Two skills pass the promotion gate

[PR #58](https://github.com/MacroTechTitan/MaximusAI/pull/58) promotes `maximus-agent-access-review` to core under the AI engineering pillar and moves `maximus-mcp-stateless-migration` into the opt-in Dev Workflow pack, with a retirement review due 2027-07-28. The reasoning: access review is a standing control, while the MCP migration serves a single protocol window. Before promotion, every reference URL was re-opened and the load-bearing claims were checked against their sources. One claim was weakened: approval fatigue is no longer called "documented", because its numbers were secondhand. The MCP smoke test stays labelled illustrative since it was never run against a live server.

The same PR fixes a format problem the review found. Incubator skills wrote `metadata` as bare single-line JSON, which `agentskills validate` rejects. The JSON is now wrapped in single quotes, `validate.py` requires that form and runs the validator when it is installed, and all 14 remaining incubator skills were converted. Thirteen counted skills still use the old form; that is left for a separate PR. The full story is in the post [Maximus grows to 59](https://github.com/MacroTechTitan/MaximusAI/blob/main/blog/2026-11-30-first-incubator-promotions.md).

## Count cache reads before you compact context

[PR #59](https://github.com/MacroTechTitan/MaximusAI/pull/59) adds `maximus-agent-cache-aware-context` to the incubator. In a multi-turn agent loop almost every input token is a cache read, so pruning old observations can raise the bill: an edit in the middle of a warm prefix re-bills everything after it. The workflow logs uncached, cache-write, cache-read, and output tokens per turn, treats turn count as the main cost driver, keeps history append-only, and compacts only past a break-even computed by `examples/cache_check.py breakeven`. It trims tool output when it first enters context, keeps the cached span byte-stable, and checks consecutive requests with `cache_check.py prefix`. The script was tested on synthetic data.

## Audit an LLM trading-agent backtest

[PR #60](https://github.com/MacroTechTitan/MaximusAI/pull/60) adds `maximus-llm-trading-backtest-audit` to the incubator. It is a checklist and script for deciding whether a reported result supports a skill claim. It is not investment advice and does not approve live trading. It gates every input by availability time, measures the model's knowledge boundary instead of trusting "answer as of" prompts, and runs both blind and named versions. Every return is reported with alpha, beta, and R-squared next to simple baselines and random picks. It requires at least three seeds and two market regimes, and prices the trades. `examples/backtest_audit.py` handles the leak check and the return decomposition.

## Housekeeping

[PR #56](https://github.com/MacroTechTitan/MaximusAI/pull/56) merged last week's incubator digest into the root README, and [PR #34](https://github.com/MacroTechTitan/MaximusAI/pull/34) records the homepage incubator note as live.

## What's next

- This week's incubator digest is [open for owner review](https://github.com/MacroTechTitan/MaximusAI/pulls).
- Promotion candidates: `maximus-coding-agent-sandbox` and `maximus-local-decision-models`. Neither has recorded use, and both reach 60 days on December 13.

The incubator holds 16 skills, all experimental and opt-in.

---

## Lovable prompt

Paste this into Lovable as one block.

```
Add one new post to the existing /blog page on the MaximusAI site. Match the
existing blog posts exactly: same card layout, typography, date format, and
post-page template. No new design directions.

Do not change the homepage. Do not change the skill count anywhere on the site;
the count update belongs to the separate homepage prompt from PR #58. Do not
list or name incubator skills on the homepage; the existing incubator note
stays as it is.

Insert this post at the top of the blog index (newest first), above all
existing posts:

Title: "Weekly roundup: the first incubator promotions, cache-aware agent context, and honest trading backtests"
Date: 2026-12-02
Excerpt: "Two scout-drafted skills passed the first promotion review:
maximus-agent-access-review moved to core and maximus-mcp-stateless-migration to
the Dev Workflow pack. Two new experimental, opt-in incubator skills also merged:
maximus-agent-cache-aware-context and maximus-llm-trading-backtest-audit."
Route: /blog/weekly-roundup-2026-12-02
Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/docs/blog/2026-12-02-weekly-roundup.md

Render the post page from the Source file, using only the content above the
"Lovable prompt" heading. Keep all other posts and their order unchanged.
```

---

## Social drafts

### X

First MaximusAI incubator promotions: agent access review moved to core, MCP stateless migration to an opt-in pack, after a source-by-source review. Plus two new experimental, opt-in incubator skills. https://github.com/MacroTechTitan/MaximusAI/pull/58

### Bluesky

MaximusAI used its incubator promotion gate for the first time: agent access review is now core, and the MCP stateless migration skill moved to an opt-in pack. Two new experimental, opt-in incubator skills cover agent cache costs and LLM trading backtests. https://github.com/MacroTechTitan/MaximusAI

### Facebook

MaximusAI promoted its first two incubator skills this week. After every source was re-checked, maximus-agent-access-review moved into the core suite and maximus-mcp-stateless-migration moved into the opt-in Dev Workflow pack. The README now lists 59 skills.

Two new incubator skills also merged. Both are experimental and opt-in. maximus-agent-cache-aware-context decides context compaction by cache break-even instead of token count, and maximus-llm-trading-backtest-audit checks whether an LLM trading backtest actually shows skill.

Details: https://github.com/MacroTechTitan/MaximusAI

### LinkedIn

The MaximusAI incubator has a rule: machine-drafted skills reach the counted suite only through a human-reviewed promotion PR. This week that gate was used for the first time (PR #58).

Every reference URL for two October drafts was re-opened and checked against the claims. maximus-agent-access-review moved to core, because access review is a standing control. maximus-mcp-stateless-migration went to the opt-in Dev Workflow pack with a review date, because it serves one protocol migration window. One unsupported claim was weakened on the way in. The README now lists 59 skills, 44 of them core.

Two new incubator skills also merged. Both are experimental and opt-in. maximus-agent-cache-aware-context (PR #59) starts from the fact that in agent loops nearly all input is cache reads, so it logs cache tokens per turn and compacts only past a computed break-even. maximus-llm-trading-backtest-audit (PR #60) checks LLM trading-agent backtests for look-ahead leaks, model memory of the test period, beta passed off as alpha, single-seed results, and unpriced trades. It is not investment advice.

https://github.com/MacroTechTitan/MaximusAI/pull/58
