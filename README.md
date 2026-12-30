<div align="center">

# Maximus 🐴

### 67 free agent skills for Claude Code, Codex, Cursor, and OpenClaw.

The workhorse of Macro Tech Titan.

**Not a model. A workhorse.** You bring the intelligence — Maximus brings the
labor, the tools, and the muscle to execute it.

Free · Open · Ungated, forever · Runs on any model, or a free local one

[maximus.macrotechtitan.com](https://maximus.macrotechtitan.com) · [Install](#install) · [Quickstart](#quickstart) · [Agents](#agents-standalone-apps) · [For developers](#for-developers)

![License](https://img.shields.io/badge/license-MIT-black?style=flat-square)
![Skills](https://img.shields.io/badge/skills-67-orange?style=flat-square)
![Pillars](https://img.shields.io/badge/pillars-4-black?style=flat-square)
![Free](https://img.shields.io/badge/free-forever-orange?style=flat-square)
![Model agnostic](https://img.shields.io/badge/model-agnostic-black?style=flat-square)
![GitHub stars](https://img.shields.io/github/stars/MacroTechTitan/MaximusAI?style=flat-square&color=orange)
![GitHub forks](https://img.shields.io/github/forks/MacroTechTitan/MaximusAI?style=flat-square&color=black)

</div>

> If Maximus is useful to you, a **star** helps others find it. That's the only ask.

---

## Install

One skill, into whichever agent you use:

```bash
npx skills add MacroTechTitan/MaximusAI --skill maximus-problem-solving
```

Drop `--skill` to pick from the core list, or add `--list` to look without installing.

As a Claude Code plugin (2.1.275 or later), core first, then any pack you want:

```
/plugin install maximus --marketplace MacroTechTitan/MaximusAI
/plugin install maximus-ai-seo --marketplace MacroTechTitan/MaximusAI
/plugin install maximus-dev-workflow --marketplace MacroTechTitan/MaximusAI
/plugin install maximus-film --marketplace MacroTechTitan/MaximusAI
/plugin install maximus-private-securities --marketplace MacroTechTitan/MaximusAI
/plugin install maximus-incubator --marketplace MacroTechTitan/MaximusAI
```

The core plugin adds about 4,300 tokens to every session, by Claude Code's estimate, because each skill's description is always loaded. If you only need a few, install them one at a time. `maximus-incubator` is experimental. For the full OpenClaw kit, use the [Quickstart](#quickstart).

**Try one without installing anything.** This scans a skill folder you are about to trust, reads every file, and runs none of them:

```bash
curl -sO https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/packs/incubator/skills/maximus-agent-skill-vetting/examples/skill_intake_scan.py
python3 skill_intake_scan.py path/to/some-skill
```

It is a heuristic, so a clean scan is a reason to keep reading, not a clearance.

**How it compares.** [anthropics/skills](https://github.com/anthropics/skills), [mattpocock/skills](https://github.com/mattpocock/skills), and [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) are far more widely used, and the last two focus on software engineering. Maximus is broader: local models, agent security, research, and film production sit next to the engineering skills. Skills mix freely, so take what helps from each.

---

## What Maximus is

Every company building in AI ships a "model." Macro Tech Titan ships a
**workhorse.**

The distinction is the entire point. A model is intelligence-for-rent — you ask,
it answers, and you hope it decided well. Maximus inverts that. Maximus is not
the intelligence. **You are.** Maximus is the animal that pulls the plough once
*you* set the line: the skills, the tools, the memory, and the tireless execution
that turn what a sharp human already decided into work that actually gets done.

This is our model in the only sense that matters — our *operating model* for how
humans and machines should divide the labor. The machine does not think for you,
decide for you, or replace you. It does the toil: the data operations, the
building, the connecting, the repetitive grind that eats a builder's day. You do
the thinking. **Human-driven, not human-in-the-loop** — you drive, it carries.

> Maximus plows your digital fields and harvests the crops, ships them to store,
> and optimizes the diet along the way. But it doesn't eat for you. It doesn't
> think for you. **You are the rider of the Maximus horse of destiny.**

## Why this matters

The industry keeps promising machines that replace people. We think that's both
wrong and uninspiring. The leverage isn't in a machine that thinks *instead* of
you — it's in one that removes every ounce of toil between your decision and its
execution, and then gets out of the way.

So Maximus is built on a few convictions that don't bend:

- **AI is a tool, not a mind.** It assists and aids; it does not replace human
  judgment. The moment it postures as the one who knows best, it's failing.
- **The human is in command.** Not consulted, not looped-in — in command. Maximus
  executes intent; it doesn't substitute its own.
- **Capability over cleverness.** A brilliant answer that doesn't move the work is
  a failure. A plain one that ships the thing is a win.
- **Free is a feature, not a tier.** Maximus is free, open, and ungated by design
  and forever. The value we maximize is the workhorse itself — and that's all gift.

## Two ways to put Maximus to work

This repo holds two complementary things — the **workhorse kit** (skills you run
locally inside OpenClaw) and **agents** (standalone, deployable web apps). Same
philosophy, different delivery. Use whichever fits the job.

---

## The workhorse kit

Maximus runs on top of [OpenClaw](https://github.com/openclaw/openclaw), an
open-source, local-first assistant gateway. On that foundation it adds the four
things that turn a raw model into a workhorse:

| Pillar | What it is |
|--------|------------|
| **Skills** | Encoded procedures for pulling specific loads — gotchas and all. The deeper the skills, the heavier the work Maximus carries. |
| **Tools / MCP** | Real hands. GitHub, databases, deploy platforms, the web. A horse with no harness pulls nothing. |
| **Context** | Holds the thread of *your* intent across a long job. |
| **Memory** | Remembers so you don't repeat yourself. Makes Maximus yours, not a rental. |

It is **built for technical people** — engineers, builders, founders,
scientists — using the tools they ship. Not retail users. No hand-holding, no
friction you didn't ask for. A power tool for people who know how to use power
tools, with the temperament of a scientist-engineer: rigorous, resourceful, dry
sense of humor, and allergic to hand-waving.

### Skills catalog

The kit ships with skills organized by pillar. Each is a self-contained folder under `skills/` (or `packs/` for opt-in bundles). Skills load only when their triggers match, so you carry no dead weight.

**Cognitive OS (2)**
- [`maximus-brain`](./skills/maximus-brain) — cognitive operating system: think-before-act, memory hygiene, depth-adaptive execution.
- [`maximus-problem-solving`](./skills/maximus-problem-solving) — for hard, ambiguous, or stuck problems: check the premise, keep rival explanations, run the test that separates them, verify outside the model, stop on a rule. Ships a script that ranks the next test.

**Build & ship (13)**
- [`maximus-design-spec`](./skills/maximus-design-spec) · [`maximus-plan-implementation`](./skills/maximus-plan-implementation) · [`maximus-build-feature`](./skills/maximus-build-feature) · [`maximus-code-review`](./skills/maximus-code-review) · [`maximus-debug-incident`](./skills/maximus-debug-incident) · [`maximus-eval-and-test`](./skills/maximus-eval-and-test) · [`maximus-devops-ship`](./skills/maximus-devops-ship) · [`maximus-fintech-payments`](./skills/maximus-fintech-payments) · [`maximus-python-scientific`](./skills/maximus-python-scientific) · [`maximus-replit-handoff-pro`](./skills/maximus-replit-handoff-pro) · [`maximus-platform-baseline`](./skills/maximus-platform-baseline) — launch floor for AI-built web platforms: env vars, edge and TLS, security headers, real 404s, SEO-friendly URLs, notifications, footer and legal, monitoring, with a read-only probe.
- [`maximus-secret-leak-response`](./skills/maximus-secret-leak-response) — find leaked keys in a repo's history and files, revoke in the right order, and block the next one.
- [`maximus-performance-tuning`](./skills/maximus-performance-tuning) — find where the time goes, change one thing, and prove it got faster.

**AI engineering (25)**
- [`maximus-agent-design`](./skills/maximus-agent-design) · [`maximus-prompt-engineering`](./skills/maximus-prompt-engineering) · [`maximus-rag-pipeline`](./skills/maximus-rag-pipeline) · [`maximus-llm-model-selection`](./skills/maximus-llm-model-selection) · [`maximus-ai-product-spec`](./skills/maximus-ai-product-spec) · [`maximus-ai-safety-governance`](./skills/maximus-ai-safety-governance) · [`maximus-ai-data-pipeline`](./skills/maximus-ai-data-pipeline) · [`maximus-fine-tuning`](./skills/maximus-fine-tuning) · [`maximus-ai-fluency-for-builders`](./skills/maximus-ai-fluency-for-builders) · [`maximus-ai-cost-control`](./skills/maximus-ai-cost-control) · [`maximus-mlops-deploy`](./skills/maximus-mlops-deploy) · [`maximus-ai-ux-patterns`](./skills/maximus-ai-ux-patterns) · [`maximus-k3-model-selection`](./skills/maximus-k3-model-selection) — decide when Kimi K3 wins vs. Claude Fable 5 / GPT-5.6 Sol / Opus 4.8 / GLM-5.2, benchmark-cited and honest. · [`maximus-k3-self-hosting`](./skills/maximus-k3-self-hosting) — plan and execute a self-hosted K3 deployment on vLLM / SGLang / TokenSpeed with MXFP4 weights, preserved-thinking, and a license gate. · [`maximus-chain-of-verification`](./skills/maximus-chain-of-verification) — apply factored CoVe as the final layer before delivery: draft → independent verification questions → fresh-context answers → revise, with a claim-by-claim confidence ledger. 40–60% documented hallucination reduction. · [`maximus-slm-local-stack`](./skills/maximus-slm-local-stack) — choose and deploy a 1B-14B model on hardware you own: hardware-ceiling and KV-cache VRAM math, GGUF quantization tradeoffs, runtime selection (Ollama / LM Studio / llama.cpp / MLX / vLLM), air-gapped install, and benchmark-your-own-box discipline. States the capability ceiling out loud instead of overselling local. · [`maximus-local-research-assistant`](./skills/maximus-local-research-assistant) — build a research or study assistant on a small local model you can actually trust: local RAG with local embeddings, a refusal contract tested before anything else, decomposition that names which steps must route up, span-level citation, and verification before display. Grounding over prompting. · [`maximus-openclaw-local`](./skills/maximus-openclaw-local) · [`maximus-ollama-ops`](./skills/maximus-ollama-ops) · [`maximus-slm-tool-calling`](./skills/maximus-slm-tool-calling) · [`maximus-slm-eval`](./skills/maximus-slm-eval) · [`maximus-slm-local-finetune`](./skills/maximus-slm-local-finetune) · [`maximus-agent-access-review`](./skills/maximus-agent-access-review) · [`maximus-coding-agent-sandbox`](./skills/maximus-coding-agent-sandbox) · [`maximus-local-decision-models`](./skills/maximus-local-decision-models)

**Writing, research, and people-finding (10)**
- [`maximus-write-article`](./skills/maximus-write-article) — long-form articles: thought leadership + technical/build-in-public.
- [`maximus-deep-research`](./skills/maximus-deep-research) — multi-source synthesis + competitive intelligence.
- [`maximus-deep-research-pro`](./skills/maximus-deep-research-pro) — **inference-driven** research: hypothesis-first, adversarial verification, cross-source inference, confidence ledger.
- [`maximus-investigative-research`](./skills/maximus-investigative-research) — research the way a working journalist or intelligence analyst does it: leads, source tiers (primary/secondary/adversarial), timeline construction, contradiction hunt, corroboration pass. Produces a story with a spine, not a topic summary.
- [`maximus-literature-review`](./skills/maximus-literature-review) — systematic literature review with PRISMA-style flow, inclusion/exclusion criteria, quality appraisal (RoB 2 / NOS / ROBINS-I / field-adapted), and GRADE confidence per finding. The academic-synthesis workhorse.
- [`maximus-people-finder`](./skills/maximus-people-finder) — deep 7-step agent for investors, journalists, partners, board members, subject-matter experts.
- [`maximus-people-finder-recruiter`](./skills/maximus-people-finder-recruiter) — deep 8-step recruiter agent (candidate sourcing across any employer type).
- [`maximus-counterparty-discovery`](./skills/maximus-counterparty-discovery) — finance-grade counterparty discovery with regulator filings, court dockets, source-by-source provenance, and a compliance gate before outreach.
- [`maximus-contact-intelligence`](./skills/maximus-contact-intelligence) — find the most likely professional business email from a LinkedIn URL, with pattern discovery, verification, and confidence scoring. Never labels a guess as verified.
- [`maximus-transaction-analyst`](./skills/maximus-transaction-analyst) — turn a dense deal folder (emails, term sheets, closing docs, wires) into a two-page executive transaction memo. Reconstructs chronology, reconciles numbers, separates facts from allegations, and names what's still unresolved. Never fills factual gaps with outside knowledge.

**Dev workflow pack (3, opt-in)** — see [`packs/devops/`](./packs/devops)
- [`mtt-claude-cursor`](./packs/devops/skills/mtt-claude-cursor) — the operating model for development driven by Claude Code inside Cursor: launch flags, a continuous-execution rule that pre-authorizes routine reversible in-repo work, interrupted-session recovery from git state, and approval-prompt triage across the two permission layers. Project-specific by design, so it lives in a pack.
- [`mtt-build-right`](./packs/devops/skills/mtt-build-right) — the quality gate for every Macro Tech Titan build, fix or hand-off: never invent data, reproduce before fixing, reconcile counts end to end, run the real user flow before hand-off. Project-specific by design, so it lives in a pack.
- [`maximus-mcp-stateless-migration`](./packs/devops/skills/maximus-mcp-stateless-migration) — move an MCP server to the 2026-07-28 stateless spec: handles instead of sessions, MRTR instead of server-initiated requests, cache fields, header and error-code changes, dual-era rollout and two-era regression tests. Serves one migration window; review for retirement by 2027-07-28.

**AI SEO pack (7, opt-in)** — see [`packs/ai-seo/`](./packs/ai-seo)
- [`maximus-ai-seo-strategy`](./packs/ai-seo/maximus-ai-seo-strategy) · [`maximus-aeo-optimization`](./packs/ai-seo/maximus-aeo-optimization) · [`maximus-geo-optimization`](./packs/ai-seo/maximus-geo-optimization) · [`maximus-technical-seo`](./packs/ai-seo/maximus-technical-seo) · [`maximus-content-seo`](./packs/ai-seo/maximus-content-seo) · [`maximus-seo-audit`](./packs/ai-seo/maximus-seo-audit) · [`maximus-llm-visibility-tracking`](./packs/ai-seo/maximus-llm-visibility-tracking)

**Film pack (6, opt-in)** — see [`packs/film/`](./packs/film) — for working filmmakers, feature-length only, no shorts, no AI slop
- [`maximus-screenplay-format`](./packs/film/maximus-screenplay-format) · [`maximus-production-schedule`](./packs/film/maximus-production-schedule) · [`maximus-film-budget`](./packs/film/maximus-film-budget) · [`maximus-post-pipeline`](./packs/film/maximus-post-pipeline) · [`maximus-filmhub-delivery`](./packs/film/maximus-filmhub-delivery) · [`mtt-filmmaking`](./packs/film/mtt-filmmaking)

**Private securities pack (1, opt-in)** — see [`packs/privsec/`](./packs/privsec)
- [`find-shareholders`](./packs/privsec/skills/find-shareholders) — given a company, find its shareholders and investors from public funding data, enrich contacts, and queue personalized outreach for human approval. Never sends on its own.

**Total: 67 skills** — 50 core, 17 in opt-in packs.

**Incubator (experimental, opt-in, not counted)** — see [`packs/incubator/`](./packs/incubator). Up to two machine-drafted skills a week (Wednesdays) from current AI trends, auto-merged into the incubator only, following [`SCOUT.md`](./packs/incubator/SCOUT.md). Nothing reaches core without a human-reviewed promotion PR.

| Skill | What it does |
|---|---|
| [`maximus-agent-interrupted-calls`](./packs/incubator/skills/maximus-agent-interrupted-calls) | Stop agents from repeating a call cut off by a timeout, crash, or user stop: log before dispatch, report unknown outcomes, check state before retry, fault tests |
| [`maximus-desktop-agent-guardrails`](./packs/incubator/skills/maximus-desktop-agent-guardrails) | Set limits for agents that use your screen, mouse, and keyboard: separate account, approved apps, fresh-screen checks, one-time approvals, proof of completion |
| [`maximus-agent-skill-vetting`](./packs/incubator/skills/maximus-agent-skill-vetting) | Vet third-party agent skills before install and on every change: run-this-script instructions, root agent files, vendored or unpinned deps, encoded payloads, pinned bundle hash |
| [`maximus-agent-honeytoken-tripwires`](./packs/incubator/skills/maximus-agent-honeytoken-tripwires) | Plant honeytokens and decoy tools where agents must never go: per-session tokens, stop vs alert, clean-run false-alarm checks, rotation, self-DoS limits |
| [`maximus-skill-regression-eval`](./packs/incubator/skills/maximus-skill-regression-eval) | Regression-test agent skills when the skill, model, harness, or tool API changes: trigger and near-miss cases, baseline arm, process checks, repeated runs, promote gate |
| [`maximus-agent-test-verification`](./packs/incubator/skills/maximus-agent-test-verification) | Check whether agent-written tests verify anything: hidden acceptance tests, mutation gates instead of coverage, assertion-strength scans, held-out repair loops |
| [`maximus-agent-failure-trace-review`](./packs/incubator/skills/maximus-agent-failure-trace-review) | Review failed agent runs from traces: harness check, origin, abandonment and visibility steps, ignored evidence, failure residue, matching control |
| [`maximus-inference-server-exposure-check`](./packs/incubator/skills/maximus-inference-server-exposure-check) | Audit self-hosted Ollama, vLLM, and LiteLLM servers as a scanner sees them: open routes, management routes, auth in front, outbound reach, patch level |
| [`maximus-agent-review-queue`](./packs/incubator/skills/maximus-agent-review-queue) | Keep review from becoming the bottleneck with agent PRs: queue metrics by author type, in-flight caps, evidence before review, wider approval paths |
| [`maximus-mcp-server-exposure-check`](./packs/incubator/skills/maximus-mcp-server-exposure-check) | Audit an MCP server you run as an anonymous client sees it: open tool lists, sign-in metadata, token audience, SDK fixes, honest tool metadata |
| [`maximus-agent-safe-write-tools`](./packs/incubator/skills/maximus-agent-safe-write-tools) | Lookup and write tools that cannot quietly act on the wrong record: list competing matches, require a user-supplied key, test with duplicates |
| [`maximus-coding-agent-bakeoff`](./packs/incubator/skills/maximus-coding-agent-bakeoff) | Pick a coding agent (model plus harness) on tasks from your own merged PRs, with repeats, intervals, cost per pass, and sanity anchors |
| [`maximus-agent-incident-response`](./packs/incubator/skills/maximus-agent-incident-response) | Respond when an AI agent goes out of bounds: confirm it stopped, revoke access, preserve evidence, scope actions from the log, reverse, notify, and disclose |
| [`maximus-llm-api-data-retention`](./packs/incubator/skills/maximus-llm-api-data-retention) | Audit and set what LLM providers keep from your API traffic: stored responses, request logs, uploads, store=false, and zero data retention |
| [`maximus-agent-context-files`](./packs/incubator/skills/maximus-agent-context-files) | Write AGENTS.md and CLAUDE.md rules agents follow, measure compliance per harness and model, and move must-hold rules into hooks or CI |
| [`maximus-parallel-agent-worktrees`](./packs/incubator/skills/maximus-parallel-agent-worktrees) | Run several coding agents on one repo with a worktree per task, an overlap check, separate ports and data, and one-at-a-time landing |
| [`maximus-agent-instruction-audit`](./packs/incubator/skills/maximus-agent-instruction-audit) | Audit which instruction files and config (AGENTS.md, CLAUDE.md, rules, MCP servers, base URLs) an agent loads, from where, and whether they drifted |
| [`maximus-agent-oversight-integrity`](./packs/incubator/skills/maximus-agent-oversight-integrity) | Keep agents from weakening the monitors, alerts, audit logs, and tests that watch them, and check their self-reports against the diff |
| [`maximus-agent-dependency-vetting`](./packs/incubator/skills/maximus-agent-dependency-vetting) | Vet packages an AI agent proposes before install: registry existence, first-publish age, publisher, scripts off, release-age cooldown, hashed locks |
| [`maximus-agent-web-identity`](./packs/incubator/skills/maximus-agent-web-identity) | Make agents identifiable to sites with Web Bot Auth signing, use sanctioned channels, and verify agent traffic with per-operator policy |
| [`maximus-agent-cache-aware-context`](./packs/incubator/skills/maximus-agent-cache-aware-context) | Manage agent-loop context under prefix caching: per-turn cache accounting, append-only history, compaction only past break-even, prefix-stability checks |
| [`maximus-llm-trading-backtest-audit`](./packs/incubator/skills/maximus-llm-trading-backtest-audit) | Audit an LLM trading-agent backtest: point-in-time inputs, measured model memory, blind and named runs, alpha versus beta, baselines, seeds, costs |

**Running on a local model?** Read [`maximus-openclaw-local`](./skills/maximus-openclaw-local) first. Maximus injects about 8,000 tokens per run, and Ollama's default context on most consumer machines is 4,096, so the prompt gets silently truncated unless you set the context explicitly.

### Portfolio

Maximus is built by [Macro Tech Titan](https://macrotechtitan.com), and the same team ships these products. Details, status and the source of each claim are in [`docs/portfolio.md`](./docs/portfolio.md).

| Product | What it does |
|---|---|
| [OptimaQuant](https://optimaquant.com) | Trading signal marketplace plus Earnings Radar |
| [Deal Match AI](https://dealmatch.macrotechtitan.com) | AI-assisted deal flow and investor matching, with prospect-discovery agents |
| [TitanShield](https://shield.macrotechtitan.com) | Free cybersecurity audit: live threat intel and a local Claude Code self-audit kit |
| [WindowZen Optimizer](https://windowzen.macrotechtitan.com) | Free, code-signed Windows cleanup, including AI and dev caches ([source](https://github.com/MacroTechTitan/WindowZenOptimization)) |
| [TelePath OS](https://telepath-os.com) | Encrypted messaging and file exchange built for an agentic world (beta) |
| [ExoTrade](https://exotrade.org) | Technology exchange for traders, researchers and investors (Phase 1 applications) |
| [DevOS](https://devos.macrotechtitan.com) | Product interview to scored architecture, blueprint and Decision Ledger ([docs](https://github.com/MacroTechTitan/devos-docs)) |
| [Anything](https://anything.macrotechtitan.com) | Physical product ideas to design, print, marketplace and retail |

Open source: [AI-Connect](https://github.com/MacroTechTitan/AI-Connect) (MIT) · [disclosure-ark](https://github.com/MacroTechTitan/disclosure-ark) (AGPL-3.0) · [OmniLang](https://github.com/MacroTechTitan/OmniLang) · [more](./docs/portfolio.md#open-source-from-macro-tech-titan).

### Homepage sync

The live site at [maximus.macrotechtitan.com](https://maximus.macrotechtitan.com) is managed by Lovable. When the skill catalog changes, edit [`docs/lovable-homepage-prompt.md`](./docs/lovable-homepage-prompt.md) first, then paste its **Copy-paste prompt for Lovable** block into Lovable to regenerate the homepage. This keeps the site, README, and skill library in sync.

### Blog

- [Maximus grows to 64 — a procedure for problems nobody has solved yet](./blog/2026-12-25-problem-solving.md) (2026-12-25)
- [Maximus grows to 62 — a launch floor for AI-built platforms](./blog/2026-12-12-platform-baseline.md) (2026-12-12)
- [Maximus grows to 61 — sandboxes and decision models join core](./blog/2026-12-03-sandbox-and-decision-models.md) (2026-12-03)
- [Maximus grows to 59 — the first two incubator promotions](./blog/2026-11-30-first-incubator-promotions.md) (2026-11-30)
- [Maximus grows to 57 — your local model isn't reading the manual](./blog/2026-09-30-local-model-skills.md) (2026-09-30)
- [Maximus grows to 51 — hallucination is usually an architecture bug](./blog/2026-09-22-slm-local-skills.md) (2026-09-22)
- [Maximus grows to 49 — the Film Pack, for working filmmakers](./blog/2026-09-20-film-pack-launch.md) (2026-09-20)
- [Maximus grows to 44 — the approval treadmill](./blog/2026-09-15-mtt-claude-cursor.md) (2026-09-15)
- [Maximus grows to 43 — adding the Transaction Analyst](./blog/2026-08-13-transaction-analyst.md) (2026-08-13)
- [Three skills that make Maximus research like a person](./blog/2026-08-12-reasoning-and-research-skills.md) (2026-08-12)
- [Two Kimi K3 skills join Maximus](./blog/2026-07-29-kimi-k3-skills.md) (2026-07-29)
- [Maximus grows to 37 — adding Contact Intelligence](./blog/2026-07-23-contact-intelligence.md) (2026-07-23)
- [Introducing the Maximus Suite — 36 skills for AI-native engineers](./blog/2026-07-20-maximus-suite-launch.md) (2026-07-20)

### Quickstart

Talk to Maximus in minutes. Requires
[OpenClaw](https://docs.openclaw.ai/start/getting-started) (Node 22.19+ or 24).

```bash
git clone https://github.com/MacroTechTitan/MaximusAI.git
cd MaximusAI
./install.sh
```

Then:

1. Edit `memory/memory.md` to teach Maximus about you.
2. Copy `config/openclaw.example.json` → `~/.openclaw/openclaw.json` and pick a
   model — a **free local one** (Ollama, no keys, no bill) or **bring your own**
   API key for frontier quality.
3. Start it: `openclaw gateway`

Talk to it through OpenClaw's built-in WebChat or any connected channel
(Telegram, Slack, Discord, Signal, and more). No custom UI required.

---

## Agents (standalone apps)

Full-stack, deployable agent applications. Each is a self-contained project under
`agents/` — clone the whole repo or copy a single `agents/<name>/` directory into
another project. These are hosted web apps, distinct from the OpenClaw skills of
similar names: the **skill** is a procedure Maximus follows locally; the **agent**
is a hosted implementation you deploy and visit.

| Agent | Description | Stack |
|---|---|---|
| [`recruiter-deep-find`](./agents/recruiter-deep-find) | Recruiter intake form + live deep-search. Sources candidates from DevOps agencies, dev shops, outsourcing firms, MSPs, and technical staffing agencies. | React + Vite, Express, Perplexity Sonar API |
| [`find-shareholders`](./agents/find-shareholders) | Input one or more company names (public or private); get institutional shareholders (funds) and named individuals at those funds. Exports CSVs shaped for Folk and Apollo enrichment. | React + Vite, Express, Perplexity Sonar API |

### Run an agent

```bash
git clone https://github.com/MacroTechTitan/MaximusAI.git
cd MaximusAI/agents/recruiter-deep-find
npm run install:all
cp .env.example .env   # add your API keys
npm run dev
```

See each agent's own README for details.

## Packages (shared code)

Framework-agnostic libraries that MTT platforms import instead of
re-implementing. The design and rules for each live in
[DevOS](https://docs.devos.macrotechtitan.com); the code lives here.

| Package | Description | Spec |
|---|---|---|
| [`domain-verification`](./packages/domain-verification) | Domain ownership verification: DNS TXT, `.well-known` file, DNS provider detection, SSRF-guarded fetch, Domain Connect discovery and signed apply URLs. | [Domain Ownership Verification](https://docs.devos.macrotechtitan.com/architecture/domain-verification) |

```bash
cd packages/domain-verification && npm install && npm test
```

## Free tools

Standalone apps anyone can install, free and ungated.

| Tool | What it is | Pattern |
|---|---|---|
| [Maximus PDF](./pdf) | A simple PDF viewer that prints. Installable web app and Chrome extension from one codebase; files never leave the device. | [Multi-Shell Distribution](https://docs.devos.macrotechtitan.com/architecture/multi-shell-distribution) |

```bash
cd pdf && npm install && npm run test:e2e
```

---

## Why it's free — honestly

The Maximus layer is free forever: persona, skills, memory, tooling. The one cost
no open project can erase is **model inference** — the intelligence you bring
takes compute to run, and compute is never free. So you choose where it comes
from: a **local model** on your own hardware (truly free, no keys), or **your own
API key** (frontier quality, you pay only your own inference). Maximus never gates
a feature behind money or routes you through a paid middleman.

## For developers

```
MaximusAI/
├── core/          SOUL.md · AGENTS.md · TOOLS.md   — Maximus's identity & operating rules
├── skills/        one folder per capability         — followed when a task matches
├── packs/         opt-in domain bundles (off by default)
├── memory/        persistent context store
├── mcp/           external tool wiring
├── config/        example OpenClaw config
├── install.sh     symlinks the kit into ~/.openclaw/workspace
├── CLAUDE.md      build brief for agent-driven development
├── agents/        standalone deployable agent apps
│   └── <name>/    self-contained project (client + server)
├── packages/      framework-agnostic shared libraries (TypeScript)
│   └── <name>/    one package per reusable pattern
└── pdf/           Maximus PDF — free PDF viewer (web app + Chrome extension)
```

The workhorse **core is generic** — it knows nothing about any specific project.
Everything domain-specific lives in a `pack/` you opt into, so one project pulls
`core` plus the skills it wants while another pulls a different set. **Compose,
don't fork.**

**Build your own skill:** copy `skills/_template/`, write a `SKILL.md` that
encodes a real procedure (the gotchas a generic model would miss — that's the
value), and link it in. See `CLAUDE.md` for the format and quality bar.

## Star history

[![Star History Chart](https://api.star-history.com/svg?repos=MacroTechTitan/MaximusAI&type=Date)](https://star-history.com/#MacroTechTitan/MaximusAI&Date)

## License

MIT. Fork it, extend it, ship it into your own work. The only ask that matches
its spirit: if you keep it public, keep it free.

<div align="center">

---

*The horse pulls. The rider decides. Don't confuse the two.*

**Macro Tech Titan**

</div>
