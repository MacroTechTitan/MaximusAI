# Lovable prompt — MaximusAI site

This document is the source of truth for the live site. Edit it first, then paste
its blocks into Lovable.

**Live site:** [maximus.macrotechtitan.com](https://maximus.macrotechtitan.com) (Lovable-managed)
**Repo source of truth:** [MacroTechTitan/MaximusAI](https://github.com/MacroTechTitan/MaximusAI)
**Total skills:** 67 across 4 pillars + 4 opt-in packs (50 in `skills/`, 7 in `packs/ai-seo/`, 3 in `packs/devops/`, 6 in `packs/film/`, 1 in `packs/privsec/`)
**Last updated:** 2027-01-01

## How to use this file

Both blocks below describe the **current desired state of the site**, not a diff
against the last release. Paste them in order and the site converges on that
state regardless of how many releases the site has fallen behind.

That property is deliberate. Earlier versions of this file accumulated
release-by-release delta instructions ("add this card", "remove the NEW tag from
that one") which contradicted each other after four releases and could not be
pasted safely without a human reconciling them first. If you find yourself adding
a "remove the X from last time" instruction, put the correct end state in the
block instead and record the change in the changelog at the bottom.

**Before pasting, check what the live site actually shows.** It has silently
failed to receive an update at least once. Do not assume the site matches this
file.

---

## Block 1 — homepage

```
Update the MaximusAI homepage to feature the full 67-skill Maximus suite across
4 pillars and 4 opt-in packs. Match the existing visual language exactly — do
not redesign, do not introduce new fonts, colors, gradients, or layouts. This
prompt describes the desired end state of the page; bring the page to it.

## Counts, headline, and SEO

- Suite headline: "67 skills. 4 pillars. 4 packs. One workhorse."
- Subhead: "Each skill is a self-contained instruction set an AI agent loads on
  demand. No dead weight, no hand-waving. Built for engineers, founders,
  scientists, and working filmmakers."
- Update every hero, nav, badge, and footer instance of the skill count to 67. The
  current page reads 59, which is out of date; the correct number is 67.
- Title tag and Open Graph title: "MaximusAI — 67 skills for AI-native engineers
  and working filmmakers"
- Meta and Open Graph description: "A suite of 67 AI agent skills across
  engineering, AI, local models, research, people-finding, SEO, private
  securities, and feature-film production.
  Built for engineers, founders, scientists, and working filmmakers."
- Canonical: https://maximus.macrotechtitan.com/
- Schema.org: SoftwareApplication with applicationCategory DeveloperApplication.

Do NOT change any number appearing inside a blog post title, date, or excerpt.
Those are dated records.

## Pillar 1: Cognitive OS (2 skills)

- maximus-brain — Cognitive operating system: think-before-act, memory hygiene,
  depth-adaptive execution. The meta-skill that sits above the rest.
- maximus-problem-solving — For hard, ambiguous, or stuck problems: check the
  premise, keep rival explanations, run the test that separates them, verify
  outside the model, stop on a rule.

## Pillar 2: Build & Ship (13 skills)

- maximus-design-spec — Write a software design spec before code.
- maximus-plan-implementation — Break an approved design into a minimum-change plan.
- maximus-build-feature — Implement features with read-before-edit discipline.
- maximus-code-review — Review diffs and PRs for correctness, security, performance.
- maximus-debug-incident — Reproduce, isolate, hypothesize, fix, regress.
- maximus-eval-and-test — Unit, integration, e2e, and LLM evals.
- maximus-devops-ship — CI/CD, IaC, progressive delivery, rollbacks.
- maximus-fintech-payments — Stripe, webhooks, idempotency, PCI awareness.
- maximus-python-scientific — Reproducible pipelines: pinned deps, fixed seeds.
- maximus-replit-handoff-pro — Production handoffs between Computer and Replit Agent.
- maximus-platform-baseline — Launch floor for AI-built platforms: env vars, edge, headers, real 404s, SEO URLs, notifications, footer, monitoring.
- maximus-secret-leak-response — Find leaked keys in a repo's history and files, revoke in the right order, and block the next one.
- maximus-performance-tuning — Find where the time goes, change one thing, and prove it got faster.

## Pillar 3: AI Engineering (25 skills)

- maximus-agent-design — Tool loops, memory, recovery, 3-tier evals.
- maximus-prompt-engineering — Production system prompts, JSON schemas, few-shot.
- maximus-rag-pipeline — Chunking, embeddings, hybrid search, reranking, citation grounding.
- maximus-llm-model-selection — Pick the right model for cost/latency/quality.
- maximus-ai-product-spec — Behavior, evals, staged rollout, kill switch.
- maximus-ai-safety-governance — PII redaction, injection defense, audit logs.
- maximus-ai-data-pipeline — Dataset curation, labeling, DVC, dataset cards.
- maximus-fine-tuning — When to fine-tune vs RAG vs prompt; LoRA, QLoRA, DPO.
- maximus-ai-fluency-for-builders — The meta-skill for delegating well.
- maximus-ai-cost-control — Token economics, prompt caching, $/request budgets.
- maximus-mlops-deploy — Model registry, canary, drift, rollback.
- maximus-ai-ux-patterns — Streaming, citations, confidence, guardrails.
- maximus-k3-model-selection — Decide when Kimi K3 wins vs. Claude Fable 5 /
  GPT-5.6 Sol / Opus 4.8 / GLM-5.2. Benchmark-cited, honest, refuses to
  recommend K3 when fit is worse.
- maximus-k3-self-hosting — Plan and execute a self-hosted K3 deployment on
  vLLM / SGLang / TokenSpeed with MXFP4 weights, preserved-thinking, and a
  license gate.
- maximus-chain-of-verification — Apply factored CoVe as the final layer before
  delivery: draft → independent verification questions → fresh-context answers →
  revise. 40-60% documented hallucination reduction. Never labels a claim
  verified without independent-context confirmation.
- maximus-slm-local-stack — Run a small language model (1B-14B) on hardware you
  own. Hardware-ceiling and KV-cache VRAM math, GGUF quantization tradeoffs,
  runtime selection across Ollama / LM Studio / llama.cpp / MLX / vLLM,
  air-gapped install. Honest about the capability ceiling: private and free, not
  frontier.
- maximus-local-research-assistant — Build a research or study assistant on a
  small local model you can trust. Local RAG with local embeddings, a refusal
  contract tested before anything else, task decomposition that names which steps
  must route to a bigger model, span-level citation, verification before display.
  Private, offline, and honest about its range.
- maximus-openclaw-local — Run OpenClaw and Maximus on a local model so the
  agent actually sees its own prompt. Current config schema, the 64K context
  floor, setting context where it takes effect, and a check that proves nothing
  is being silently truncated.
- maximus-ollama-ops — Operate Ollama as a service, not a demo. Modelfiles,
  context and KV-cache sizing under concurrency, server settings, GGUF import
  with template checks, native vs OpenAI-compatible API, structured outputs.
- maximus-slm-tool-calling — Make small models call tools and emit JSON
  reliably. Native templates, grammar-constrained decoding, a smaller tool
  surface, one tool per step, and a measured failure rate instead of a lucky run.
- maximus-slm-eval — Evaluate local models and quants on your own tasks and
  hardware: promptfoo side by side, lm-eval-harness for quant degradation,
  llama-bench at real context depth, and a decision memo.
- maximus-slm-local-finetune — Fine-tune on hardware you own and ship it to
  Ollama: LoRA/QLoRA with Unsloth or MLX, eval against the base model, GGUF
  export, and the chat template kept intact. Earns the fine-tune first.
- maximus-agent-access-review — Inventory and right-size what AI agents can
  reach: an owner and a scoped, expiring credential per agent and MCP server,
  toxic combinations flagged, tested revocation and restore drills.
- maximus-coding-agent-sandbox — Contain coding agents with a boundary the
  operating system enforces: the right isolation layer per risk, strict sandbox
  settings, secret read denies, a narrow egress allowlist, protected auto-run
  paths, and probes that prove it.
- maximus-local-decision-models — Route, triage, and gate with decision models
  over the /v1/systemone API (Ollama, llama.cpp, vLLM Semantic Router):
  described options, a confidence cutoff per model from your own labeled data,
  and a fallback for the rest.

## Pillar 4: Writing, Research & People-Finding (10 skills)

- maximus-write-article — Long-form articles: thought leadership + technical builds.
- maximus-deep-research — Multi-source synthesis and competitive intelligence.
- maximus-deep-research-pro — Inference-driven research: hypothesis-first,
  adversarial verification, confidence ledger.
- maximus-investigative-research — Research the way a working journalist or
  intelligence analyst does it: source tiers (primary/secondary/adversarial),
  timeline construction, contradiction hunt, corroboration pass. Produces a story
  with a spine, not a topic summary.
- maximus-literature-review — Systematic literature review with PRISMA-style
  flow, inclusion/exclusion criteria, quality appraisal (RoB 2 / NOS /
  ROBINS-I / field-adapted), and GRADE confidence per finding.
- maximus-people-finder — Deep 7-step agent for investors, journalists,
  partners, board members, experts.
- maximus-people-finder-recruiter — Deep 8-step recruiter agent for candidate sourcing.
- maximus-counterparty-discovery — Finance-grade counterparty discovery: SEC
  filings, court dockets, source-by-source provenance, compliance gate before
  outreach.
- maximus-contact-intelligence — Find the most likely professional business email
  from a LinkedIn URL, with pattern discovery, verification, and confidence
  scoring. Never labels a guess as verified.
- maximus-transaction-analyst — Turn a dense deal folder (emails, term sheets,
  closing docs, wires) into a two-page executive transaction memo. Reconstructs
  chronology, reconciles numbers, separates facts from allegations. Never fills
  factual gaps with outside knowledge.

## AI SEO Pack (7 skills, opt-in)

Headline: "AI SEO Pack — opt-in"
Subhead: "Get cited by ChatGPT, Perplexity, Google AI Overviews, and Copilot.
Answer Engine Optimization + Generative Engine Optimization + classical
technical SEO, unified."

- maximus-ai-seo-strategy — The strategy layer.
- maximus-aeo-optimization — Answer Engine Optimization for LLM answers.
- maximus-geo-optimization — Generative Engine Optimization for Perplexity, SGE, Copilot.
- maximus-technical-seo — Core Web Vitals, JSON-LD, crawlability, JS SEO.
- maximus-content-seo — On-page, internal linking, E-E-A-T, refresh cadence.
- maximus-seo-audit — Umbrella audit that ties the pack together.
- maximus-llm-visibility-tracking — Measure citation share across Perplexity,
  ChatGPT, Claude, Gemini, AI Overviews.

## Dev Workflow Pack (3 skills, opt-in)

Directly below the AI SEO Pack, same opt-in pack styling.

Headline: "Dev Workflow Pack — opt-in"
Subhead: "Project-specific delivery skills. Off by default, linked in when you
want them."

- mtt-claude-cursor — Run Claude Code inside Cursor with fewer approval
  interruptions: launch flags, a continuous-execution rule that pre-authorizes
  routine reversible in-repo work, interrupted-session recovery from git state,
  and approval-prompt triage across the two permission layers. Honest about the
  limit: fewer confirmations, not fewer consequences.
- mtt-build-right — Quality gate for every build, fix or hand-off: never invent
  data, reproduce before fixing, reconcile counts end to end, run the real user
  flow before hand-off. Project-specific by design.
- maximus-mcp-stateless-migration — Move an MCP server to the 2026-07-28
  stateless spec without breaking legacy clients: handles instead of sessions,
  MRTR, cache fields, header and error-code changes, dual-era rollout, two-era
  tests.

## Film Pack (6 skills, opt-in)

Directly below the Dev Workflow Pack, same opt-in pack styling.

Headline: "Film Pack — opt-in"
Subhead: "For working filmmakers. Feature-length only. No shorts. No AI slop.
Console-first, industry-standard formats: Fountain, EDL/AAF/XML, AICP account
codes, DCP, Rec.709/ACES."

- maximus-screenplay-format — Console-first Fountain screenplay authoring;
  industry-standard PDF (Courier Prime 12pt, 1.5" margin) and Final Draft .fdx
  export; runtime estimation.
- maximus-production-schedule — Turn a locked Fountain script into scene
  breakdown, stripboard, one-liner, day-out-of-days. Console-first, a Movie Magic
  alternative.
- maximus-film-budget — AICP/AMPTP account-code budget templating (1000-4700
  series), ATL/BTL, contingency, completion bond, fringes. CSV/XLSX Movie Magic
  round-trip.
- maximus-post-pipeline — Dailies workflow, offline/online conform, EDL/AAF/XML
  round-trip, ACES vs Rec.709, DCP prep, per-buyer deliverables matrix.
- maximus-filmhub-delivery — Prepare, validate, and troubleshoot feature-film
  delivery masters. FFprobe-first, remux-don't-re-encode, attached-thumbnail
  cleanup, WSP/OBA compliance flag.
- mtt-filmmaking — Direct a film from treatment to delivery with AI-assisted
  production: production record, sequence breakdowns, plate-anchored shot
  briefs and prompts, sound as a production asset, tool choice per shot, take
  tracking and handoffs. Film-specific rules live in per-project profiles.

## Private Securities Pack (1 skill, opt-in)

Directly below the Film Pack, same opt-in pack styling. Keep the existing
section as it is.

Headline: "Private Securities Pack — opt-in"
Subhead: "Private-securities sourcing. Assembles public funding data, enriches
contacts, and drafts outreach. Off by default, and it never sends anything on its
own — the human approves every message."

- find-shareholders — Given a company, find its shareholders and investors from
  public funding data, enrich contacts through a connected provider, log them to
  a store you choose, and queue personalized outreach for approval.

## Incubator note (experimental, not counted)

Directly below the Private Securities Pack, add a single short text note. This
is NOT a fifth pack: no card grid, no skill cards, no NEW badge, no count. Use
the existing muted body-text style, visually quieter than the pack sections.

Heading: "Incubator — experimental"
Text: "Machine-drafted skills from a weekly scout that tracks what is trending
in AI. Off by default and not counted in the 67.
Treat them as drafts: nothing reaches the core suite without a human-reviewed
promotion PR."
Link: "Browse the incubator" →
https://github.com/MacroTechTitan/MaximusAI/tree/main/packs/incubator

Do not list individual incubator skills on the page. They change weekly
and are retired after 60 days if not promoted.

## Frontend design toolkit (third-party, not counted)

Directly below the Incubator note, add a section with anchor id `toolkit`. It
is not a skill pack: no skill counts, no NEW badges, no "Built with Maximus"
badges, and it does not change any number on the page. No nav link.

Eyebrow: "The Toolkit"
Heading: "Frontend design toolkit"
Subhead: "Ten open-source tools that give your coding agent a frontend team:
design direction, UI systems, components, references and implementation. Made
by their authors, not by us. Maximus lists them, pinned to the version we
checked, and never bundles them."

Ten cards in this order, 2 columns on desktop, 1 on mobile, same style as the
skill cards. Each card: name, kind chip, license line, the one-line text, a
"Needs:" line when given, and "View on GitHub →" to https://github.com/<repo>.
Source of truth: `config/toolkit/frontend-design.json`.

| # | Name | Repo | Kind | License | Text | Needs |
|---|---|---|---|---|---|---|
| 1 | Superdesign Skill | superdesigndev/superdesign-skill | Skill | MIT | Design direction, a design system, and UI, slide and graphic drafts on a canvas. | a superdesign.dev account |
| 2 | Agentic Design | Hyper-AI-Lab/agentic-design | Skill | Apache-2.0 | A design thesis built in your existing stack, plus an evidence-based UI review. | — |
| 3 | Better Design | marvkr/better-design | Skill + MCP | MIT | Design systems, tokens, component code, icons and review rules for your agent. | Free better-design.com key |
| 4 | Better React Web UI | aladicf/better-react-web-ui | Skills | Custom share-alike | React + Tailwind directions, critique, typography, spacing and polish. | — |
| 5 | Scroll World | oso95/scroll-world | Skill | MIT | Cinematic scroll-through 3D landing pages from generated video. | Paid video credits (Monid or Higgsfield) |
| 6 | Sharp Design | ostaver/Sharp-Design | Skills | MIT | Eleven distinct design languages for original, professional sites. | — |
| 7 | Frontend Inspo MCP | notsointresting/frontend-inspo-mcp | MCP server | MIT | Search 89 sources for real component code, tokens and design references. | — |
| 8 | Screenshot to Code | abi/screenshot-to-code | Self-hosted app | MIT | Screenshots, mockups and Figma exports into working frontend code. | Your own model API key |
| 9 | Web Element Repositories | ZenithFr/web-element-repositories | Catalog | MIT | 422 curated sites for components, icons, animations and inspiration. | — |
| 10 | Universal UI Skills | thakur698/universal-ui-skills | Skills | MIT | 26 skills: design direction, motion, responsive layout and visual QA. | — |

Below the grid, one muted line: "Install commands, pinned versions and the
rules for using them:" with a link "config/toolkit on GitHub" →
https://github.com/MacroTechTitan/MaximusAI/tree/main/config/toolkit

No star counts, ratings or other figures beyond the ones in the table. When an
entry is added to or removed from the registry, update this table in the same
plumbing PR.

## Portfolio — Built by Macro Tech Titan

Directly below the Frontend design toolkit and above the "Try the workhorse." CTA, add a
Portfolio section with anchor id `portfolio`. It is not a skill pack: no skill
counts, no NEW badges, and it does not change any skill number on the page.

Section heading: "Built by Macro Tech Titan"
Section subhead: "Products we ship. The ones marked Built with Maximus run on
the free engine: the products charge for the use case, the engine underneath
stays free."

This is the page's only product section. Do not add a separate "Built on
Maximus" section or an "…and more" card. Panels marked **[Built with Maximus]**
below carry a small "Built with Maximus" badge; no other panel does. The live
stats window shows "Built with Maximus" with the number of badged panels (7),
sub-label "products in production", computed from this list.

Render each product below as its own CTA panel, in this order. Two panels per
row on desktop, one per row on mobile, with equal heights in a row. Reuse the
existing card or CTA panel styling; no new colors, fonts or gradients. Each
panel shows, top to bottom: product name, a small status chip, the tagline in
bold, the badge where marked, the body, a short "Where AI fits" line in muted
text, then the buttons. Omit any part not given below.
Primary button opens the site in a new tab. Show a secondary "View source"
button only where one is listed below. Use the exact text given; do not add
features, metrics, testimonials or AI claims that are not written here.

1. AI Connect **[Built with Maximus]** — chip "Live"
   Tagline: "Build-and-ship orchestration and DevOps platform."
   Button: "Visit site" → https://aiconnect.macrotechtitan.com

2. Deal Match AI **[Built with Maximus]** — chip "Live · Request access"
   Tagline: "AI-powered deal flow and investor matching."
   Body: "Organize deal flow, qualify fit and surface the strongest investor or
   buyer matches, with multi-provider contact enrichment, built-in SEC data and
   two-way CRM sync."
   Where AI fits: "Prospect discovery across 10 segments and purpose-built
   agents that find LPs, CRE buyers, SaaS acquirers and counterparties, with
   human judgment kept in the loop."
   Button: "Get access" → https://dealmatch.macrotechtitan.com


3. OptimaQuant **[Built with Maximus]** — chip "Live · Free account"
   Tagline: "Real trading signals, free to follow."
   Body: "A marketplace for free and paid trading signal programs, delivered by
   email and in-platform, plus Earnings Radar: an upcoming-earnings calendar
   with countdowns, a watchlist and a weekly digest."
   Button: "Create free account" → https://optimaquant.com


4. Maximus Content Engine AI **[Built with Maximus]** — chip "Live"
   Tagline: "Generate, schedule, and ship content at scale — powered by the
   engine."
   Button: "Visit site" → https://maximuscontent.macrotechtitan.com

5. FilmStack **[Built with Maximus]** — chip "Live"
   Tagline: "Production tooling for working filmmakers — scheduling, budgets,
   and delivery, powered by the engine."
   Button: "Visit site" → https://filmstack.ai

6. DevOS **[Built with Maximus]** — chip "Preview"
   Tagline: "Build better software before you write code."
   Body: "A guided product interview becomes a scored architecture, a full
   blueprint and a permanent Decision Ledger of every choice and reason. Checks
   and review gate every change before it merges."
   Where AI fits: "AI connects. DevOS governs. Claude, Codex and future agents
   each get bounded work behind one adapter."
   Buttons: "Visit site" → https://devos.macrotechtitan.com and
   "View source" → https://github.com/MacroTechTitan/devos-docs


7. TitanShield **[Built with Maximus]** — chip "Free"
   Tagline: "Free cybersecurity audit and implementation."
   Body: "Live threat intelligence from CISA KEV, FIRST EPSS and abuse.ch,
   plain-English explanations of scan findings, free website monitoring and
   physical security guidance. Everything runs on your own machine."
   Where AI fits: "A self-audit kit of Claude Code skills and an MCP server
   that proposes fixes as pull requests you review. Coming soon."
   Button: "Run a free audit" → https://shield.macrotechtitan.com


8. WindowZen Optimizer — chip "Free · Windows"
   Tagline: "Clean, reclaim and secure your Windows PC."
   Body: "A free, code-signed desktop app: deep clean, large and duplicate
   files, a reversible startup manager and a read-only security report. Every
   removal goes to the Recycle Bin behind a System Restore point."
   Where AI fits: "Reclaims space from AI and dev caches: HuggingFace, Ollama,
   pip, npm and Docker."
   Buttons: "Download free" → https://windowzen.macrotechtitan.com and
   "View source" → https://github.com/MacroTechTitan/WindowZenOptimization


9. TelePath OS — chip "Beta · Free"
   Tagline: "Private communication built for an AI-first world."
   Body: "End-to-end encrypted messaging, encrypted file exchange and group
   chat, a free @username, and multi-device sign-in with device revocation."
   Where AI fits: "Intelligence designed into the communication layer. Agent
   collaboration is coming next."
   Button: "Sign up free" → https://telepath-os.com


10. ExoTrade — chip "Beta · Phase 1"
   Tagline: "Build opportunities beyond familiar boundaries."
   Body: "A technology exchange where traders, researchers and investors create
   projects and contribute capital, technology and research, operated through
   the Institute for Scientific Integrity and Legal Policy. Phase 1 collects
   nonbinding applications; no funds are accepted."
   Where AI fits: omit this line for ExoTrade.
   Button: "Submit interest" → https://exotrade.org


11. Anything — chip "Live"
   Tagline: "Build anything. From idea to market."
   Body: "Turn physical product ideas into designs, prototypes, 3D prints,
   products and retail opportunities, with verified experts, a print network,
   a marketplace and manufacturing pathways."
   Where AI fits: "Anything AI turns a plain-language idea into a structured,
   printable design brief."
   Button: "Build anything" → https://anything.macrotechtitan.com

Below the eleven panels, one muted line of links:
"Open source from Macro Tech Titan:" AI-Connect →
https://github.com/MacroTechTitan/AI-Connect · disclosure-ark →
https://github.com/MacroTechTitan/disclosure-ark · OmniLang →
https://github.com/MacroTechTitan/OmniLang · "All projects" →
https://github.com/MacroTechTitan/MaximusAI/blob/main/docs/portfolio.md

## Card links

- Core skills: https://github.com/MacroTechTitan/MaximusAI/tree/main/skills/<skill-name>
- AI SEO Pack: https://github.com/MacroTechTitan/MaximusAI/tree/main/packs/ai-seo/<skill-name>
- Dev Workflow Pack: https://github.com/MacroTechTitan/MaximusAI/tree/main/packs/devops/skills/<skill-name>
- Film Pack: https://github.com/MacroTechTitan/MaximusAI/tree/main/packs/film/<skill-name>
- Private Securities Pack: https://github.com/MacroTechTitan/MaximusAI/tree/main/packs/privsec/skills/<skill-name>

## NEW badges — exhaustive

After this update, exactly five cards on the entire page carry a NEW badge:

1. maximus-secret-leak-response
2. maximus-performance-tuning
3. maximus-platform-baseline
4. mtt-build-right
5. maximus-problem-solving

Every other card has no NEW badge. Remove any NEW badge not on that list.

## CTA, nav, constraints

Full-width CTA below the pillars:
- Headline: "Try the workhorse."
- Buttons: "Open the repo" → https://github.com/MacroTechTitan/MaximusAI
  and "Read the latest post" → /blog/problem-solving

"Blog" appears in the main nav (the page itself comes from the second prompt).
"Portfolio" appears in the main nav and scrolls to #portfolio.

Match brand colors and typography. Do not introduce new fonts, gradients, or
design directions. Preserve WCAG AA contrast and keyboard navigation.
```

---

## Block 2 — blog

Paste after Block 1.

```
Create or update the Blog section on the MaximusAI site. Match the existing
site's visual language. No new design directions. This describes the desired end
state; bring the site to it.

## Blog index

Route: /blog
Layout: list of posts with title, date, and one-line excerpt, newest first.

Thirteen posts:

1. Title: "Maximus grows to 64 — a procedure for problems nobody has solved yet"
   Date: 2026-12-25
   Excerpt: "maximus-problem-solving is for problems where the cause is unknown:
   check the premise, keep rival explanations, run the test that separates them,
   verify outside the model, stop on a rule. You make the call; it does the
   legwork. Suite now at 64 skills."
   Route: /blog/problem-solving
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-12-25-problem-solving.md

2. Title: "Maximus grows to 62 — a launch floor for AI-built platforms"
   Date: 2026-12-12
   Excerpt: "AI builders ship a working app in an afternoon and skip the floor
   under it. maximus-platform-baseline is that floor: env vars, edge and TLS,
   security headers, real 404s, SEO-friendly URLs, notifications, footer and
   legal pages, and monitoring, with a read-only probe. Suite now at 62 skills."
   Route: /blog/platform-baseline
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-12-12-platform-baseline.md

3. Title: "Maximus grows to 61 — sandboxes and decision models join core"
   Date: 2026-12-03
   Excerpt: "Two more scout-drafted skills passed the promotion gate after
   every source was re-checked: maximus-coding-agent-sandbox for OS-enforced
   containment of coding agents, and maximus-local-decision-models for routing
   and triage over the /v1/systemone API. Five reference errors were corrected
   on the way in. Suite now at 61 skills."
   Route: /blog/sandbox-and-decision-models
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-12-03-sandbox-and-decision-models.md

4. Title: "Maximus grows to 59 — the first two incubator promotions"
   Date: 2026-11-30
   Excerpt: "The incubator's promotion gate, used for the first time. Two
   scout-drafted skills had every source re-checked and passed:
   maximus-agent-access-review joins core, and maximus-mcp-stateless-migration
   joins the Dev Workflow Pack with a 2027 review date. Suite now at 59 skills."
   Route: /blog/first-incubator-promotions
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-11-30-first-incubator-promotions.md

5. Title: "Maximus grows to 57 — your local model isn't reading the manual"
   Date: 2026-09-30
   Excerpt: "Five skills for running Maximus on open-source local models:
   OpenClaw on Ollama, Ollama operations, reliable tool calling from small
   models, evaluation on your own tasks, and local fine-tuning. The finding
   behind them: on most consumer machines, the default setup silently cut off
   most of Maximus's own prompt. Suite now at 57 skills."
   Route: /blog/local-model-skills
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-09-30-local-model-skills.md

6. Title: "Maximus grows to 51 — hallucination is usually an architecture bug"
   Date: 2026-09-22
   Excerpt: "Two skills for small local models: maximus-slm-local-stack for
   hardware, KV-cache VRAM math, quantization and runtime, and
   maximus-local-research-assistant for grounded local RAG with a refusal
   contract, span citations, and verification. The premise: 'it makes things up'
   is usually an architecture bug, not a model bug. Suite now at 51 skills."
   Route: /blog/slm-local-skills
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-09-22-slm-local-skills.md

7. Title: "Maximus grows to 49 — the Film Pack, for working filmmakers"
   Date: 2026-09-20
   Excerpt: "Five opt-in skills for people who make films with cameras, cast,
   and a call sheet: Fountain screenplay formatting to industry-standard PDF and
   .fdx, scene breakdown to stripboard and day-out-of-days, AICP account-code
   budgeting, post pipeline, and Filmhub delivery. Feature-length only, no AI
   slop. Suite now at 49 skills."
   Route: /blog/film-pack-launch
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-09-20-film-pack-launch.md

8. Title: "Maximus grows to 44 — the approval treadmill"
   Date: 2026-09-15
   Excerpt: "mtt-claude-cursor — the operating model for development driven by
   Claude Code inside Cursor. Pre-authorizes routine reversible in-repo work,
   keeps hard stops where they belong, recovers interrupted sessions from git
   state, and fixes command shape instead of weakening protections. Suite now at
   44 skills."
   Route: /blog/mtt-claude-cursor
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-09-15-mtt-claude-cursor.md

9. Title: "Maximus grows to 43 — adding the Transaction Analyst"
   Date: 2026-08-13
   Excerpt: "maximus-transaction-analyst — turn a dense deal folder (emails,
   term sheets, closing docs, wires) into a two-page executive transaction memo.
   Reconstructs chronology, reconciles numbers, separates facts from
   allegations, and names what's still unresolved. Suite now at 43 skills."
   Route: /blog/transaction-analyst
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-08-13-transaction-analyst.md

10. Title: "Three skills that make Maximus research like a person"
   Date: 2026-08-12
   Excerpt: "maximus-chain-of-verification, maximus-investigative-research, and
   maximus-literature-review — the reasoning-quality layer, the reporter's
   discipline, and the researcher's PRISMA workflow. Suite now at 42 skills."
   Route: /blog/reasoning-and-research-skills
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-08-12-reasoning-and-research-skills.md

11. Title: "Two Kimi K3 skills join Maximus"
   Date: 2026-07-29
   Excerpt: "maximus-k3-model-selection and maximus-k3-self-hosting — pick the
   right frontier model when K3 is on the shortlist, and run K3 on your own GPUs
   (or honestly decide not to)."
   Route: /blog/kimi-k3-skills
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-07-29-kimi-k3-skills.md

12. Title: "Maximus grows to 37 — adding Contact Intelligence"
   Date: 2026-07-23
   Excerpt: "A new skill for finding professional business emails from a
   LinkedIn URL — with pattern discovery, verification, and honest confidence
   scoring. Never labels a guess as verified."
   Route: /blog/contact-intelligence
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-07-23-contact-intelligence.md

13. Title: "Introducing the Maximus Suite — 36 skills for AI-native engineers"
   Date: 2026-07-20
   Excerpt: "36 skills. 5 pillars. One workhorse. The full suite for engineers,
   founders, and scientists building with AI — from cognitive OS to AI SEO."
   Route: /blog/maximus-suite-launch
   Source: https://raw.githubusercontent.com/MacroTechTitan/MaximusAI/main/blog/2026-07-20-maximus-suite-launch.md

## Post pages

A page at each of the thirteen routes above, fetching content from that post's
Source Markdown URL, rendered as a long-form article with:

- Article title as H1
- Date byline
- Table of contents auto-generated from H2 headings
- Prose max-width around 720px
- Working links preserved (they point to github.com/MacroTechTitan/MaximusAI)
- JSON-LD BlogPosting structured data: headline, datePublished, author
  "Macro Tech Titan", canonical URL
- Bottom CTA: "Try Maximus" → maximus.macrotechtitan.com, "Open the repo" →
  github.com/MacroTechTitan/MaximusAI

## Header and footer

"Blog" in the main nav. Newest post as a small "Latest post" card in the footer.
Do not change existing pages other than the nav and footer. Preserve WCAG AA
contrast and keyboard navigation.
```

---

## After pasting — verify

1. Headline reads 67; no stray older count (including 63, 62, 61, 59, 57, or 55) outside blog excerpts.
2. Pillar 1 shows 2 cards, Pillar 2 shows 13 cards, Pillar 3 shows 25 cards, Pillar 4 shows 10, the Dev Workflow Pack shows 3.
3. Exactly five NEW badges on the whole page.
4. All four pack sections use the same opt-in styling, not a new design.
5. `/blog` lists thirteen posts and every post route renders.
6. The incubator appears only as a short text note below the Private
   Securities Pack, with no skill cards, and every count still reads 67.
7. A Portfolio section titled "Built by Macro Tech Titan" sits above the
   "Try the workhorse." CTA with eight panels in the listed order. Each primary
   button opens its product site; only WindowZen and DevOS show "View source".
   "Portfolio" in the nav scrolls to it.
8. A "Frontend design toolkit" section (id `toolkit`) sits between the
   incubator note and the Portfolio, with ten cards in the listed order, each
   linking to its GitHub repo, no Built with Maximus badges, and no nav link.

Check the raw HTML, not only a fetch or preview service. On 2026-09-30 a fetch
service returned a stale 42-skill copy while the live HTML was already current.

Record the paste date in the changelog below. A release is not shipped until the
site shows it.

---

## Release changelog

Newest first. The blocks above always reflect the newest row.

| Date | Total | Change | Pasted to site |
|---|---|---|---|
| 2027-01-01 | 67 | Frontend design toolkit section: ten third-party cards from `config/toolkit/frontend-design.json`, placed between the incubator note and the Portfolio; verify check #8. Pasted directly as an edit, not via Block 1. | yes — published 2027-01-01 (commit `7f0f64d`), confirmed live: 10 cards under `#toolkit`, each linking to its repo |
| 2026-12-27 | 67 | Portfolio merged into one section (11 panels, 7 Built with Maximus badges, stats window count); share image `og-image-v2.jpg` (1536×1024) with single og/twitter tags; opening de-duplicated. Pasted directly as an edit, not via Block 1. | yes — published 2026-12-31, confirmed live (og-image-v2.jpg loads; 11 panels, 7 badges) |
| 2026-12-26 | 67 | `maximus-secret-leak-response` and `maximus-performance-tuning` (Pillar 2 → 13); NEW badges move to these two from the 2026-12-03 promotions; no blog post. Includes the unpublished 64 and 65 releases. | pending |
| 2026-12-26 | 65 | `mtt-filmmaking` (Film Pack → 6); NEW badges unchanged; no blog post. Counts in this file and the README are now written by `scripts/sync_counts.py`. | pending |
| 2026-12-25 | 64 | `maximus-problem-solving` (Pillar 1 → 2); fifth NEW badge; blog post #13. Includes the unpasted 61, 62 and 63 releases, so one paste of both blocks brings the site current. | accepted into Lovable main 2026-12-26 (draft `drft_01mas6nstke82szmazddedjv4c`); not yet published |
| 2026-12-25 | 63 | `mtt-build-right` (Dev Workflow Pack → 3); fourth NEW badge; no blog post. Includes the unpasted 61 and 62 releases. | pending |
| 2026-12-25 | 62 | `maximus-platform-baseline` (Pillar 2 → 11); NEW badges on the two 2026-12-03 promotions plus this one, since none has reached the site; blog post #12. Includes the unpasted 61 release. | pending |
| 2026-12-03 | 61 | Incubator promotions: `maximus-coding-agent-sandbox` and `maximus-local-decision-models` (Pillar 3 → 25); NEW badges moved to those two; blog post #11. | pending |
| 2026-12-13 | 59 | Portfolio section: eight Macro Tech Titan product CTA panels and an open-source link line; "Portfolio" nav link; verify check #7 | yes — confirmed 2026-12-25 (raw HTML: "Built by Macro Tech Titan", `id="portfolio"`) |
| 2026-11-30 | 59 | First incubator promotions: `maximus-agent-access-review` (Pillar 3 → 23), `maximus-mcp-stateless-migration` (Dev Workflow Pack → 2); NEW badges moved to those two; blog post #10 | homepage yes — confirmed 2026-12-25 (raw HTML); blog block no — `/blog` does not list post #10 |
| 2026-10-08 | 57 | Incubator note added below the packs (experimental, not counted, no cards); verify check #6 | yes — confirmed 2026-10-20 (raw HTML: "Incubator — experimental" note links packs/incubator, no incubator cards, counts 57) |
| 2026-09-30 | 57 | Five local-model skills (Pillar 3 → 22); Private Securities Pack counted (+1); AI SEO reframed as a pack (4 pillars, 4 packs); all descriptions trimmed; blog post #9 | yes — confirmed 2026-10-06 (raw HTML: headline 57, 57 skill cards, 9 posts) |
| 2026-09-22 | 51 | `maximus-slm-local-stack` + `maximus-local-research-assistant` (Pillar 3 → 17), blog post #8 | yes — confirmed 2026-09-30 (headline miscounted as 55) |
| 2026-09-20 | 49 | Film Pack (5 skills, opt-in), blog post #7 | yes — confirmed 2026-09-30 |
| 2026-09-15 | 44 | `mtt-claude-cursor` (Dev Workflow Pack), blog post #6 | yes — confirmed 2026-09-30 |
| 2026-08-13 | 43 | `maximus-transaction-analyst` (Pillar 4 → 10), blog post #5 | yes — confirmed 2026-09-30 |
| 2026-08-12 | 42 | CoVe + investigative-research + literature-review | yes |
| 2026-07-29 | 39 | Two Kimi K3 skills | yes |
| 2026-07-23 | 37 | `maximus-contact-intelligence` | yes |
| 2026-07-20 | 36 | Launch | yes |

**Site state as of 2026-12-25 (raw HTML):** headline, title, and OG read 59; the two 59-release cards carry the only NEW badges; the Portfolio section and incubator note are live. Still missing: `/blog/first-incubator-promotions` is not listed on `/blog`, and "Read the latest post" still links to `/blog/local-model-skills`. Block 2 needs pasting.

**Site state as of 2026-10-06 (raw HTML):** headline "57 skills. 4 pillars. 4 packs. One workhorse.", title/OG at 57, all 57 skill names present including the five local-model skills, `/blog` lists all nine posts, post routes return 200. NEW badges could not be confirmed from raw HTML; check visually.

**Site state as of 2026-09-30 (raw HTML):** all 51 skills from the 2026-09-22
release, the correct two NEW badges, all four packs, and all eight posts. One
error: the headline read "55 skills. 4 pillars. 4 packs." The page showed 52
skills, because Lovable added the Private Securities Pack, which the repo had
never counted. Lovable's 4-pillars/4-packs framing matches the repo layout and
is kept. The 55 is corrected by the 57 release above. Check the site rather
than trusting this table.

---

## When you next update this file

1. Update the totals and last-updated date in the header.
2. Edit the **current-state** blocks: add or remove cards, update the counts in
   the headline, pillar headings, and SEO strings. Do not append delta
   instructions.
3. Replace the NEW-badge list with the exhaustive list for the new release.
4. Add the release blog post to the Block 2 list and renumber.
5. Add a changelog row, with `pending` in the pasted column.
6. Update the README skill catalog and badge to match.
7. If the skill lives in a pack, update that pack's README under `## Skills`
   with the one-line `ln -sfn` enable command.
8. Add the post to `blog/` and to the README blog index.
9. Paste both blocks into Lovable, verify against the seven checks above, then set
   the changelog row to the paste date.
