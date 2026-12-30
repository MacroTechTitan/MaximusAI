# Maximus Incubator Pack

Experimental skills drafted by the skill scout (see [`SCOUT.md`](./SCOUT.md)),
one or two per weekday, based on what is trending in engineering, AI, and
research. **Off by default.** Nothing here is linked by `install.sh`, so it adds
zero tokens to any run until you opt in.

Incubator skills are machine-drafted and auto-merged without human review.
Treat them as drafts. They meet the structural bar (validated frontmatter,
dated and sourced references, illustrative code labeled), but nobody has
checked their judgment. Read one before relying on it.

## Enable one

```bash
ln -sfn "$PWD/packs/incubator/skills/<skill>" ~/.openclaw/workspace/skills/<skill>
```

## Promote one to core

Promotion is a human decision, made by PR: move the folder to `skills/`, tighten
the description to about 300 characters, re-verify the references, and update the
README catalog and `docs/lovable-homepage-prompt.md`. Every core skill costs
tokens on every run, so promote only what earns that.

## Retire one

Skills not promoted within 60 days, or whose references have gone stale, are
deleted by PR. Keeping the incubator small is part of the job.

## Ledger

Newest first. The scout appends one row per skill it ships.

| Date | Skill | Trend signal | Sources | Status |
|---|---|---|---|---|
| 2026-12-30 | `maximus-desktop-agent-guardrails` | Desktop-control agents reached consumer and team plans in December; NVIDIA published five controls for them | [NVIDIA](https://research.nvidia.com/ai-security/five-controls-help-keep-computer-use-agents-within-scope), [OpenAI](https://openai.com/index/meet-skydive/), [Claude Help Center](https://support.claude.com/en/articles/18483812-set-up-computer-use-for-team-and-enterprise-plans), [arXiv 2612.14401](https://arxiv.org/html/2612.14401v1) | incubating |
| 2026-12-30 | `maximus-agent-interrupted-calls` | Harness and retry studies show agents repeat calls cut off by stops, crashes, and timeouts; open bugs in two frameworks | [arXiv 2612.46686](https://arxiv.org/html/2612.46686v1), [arXiv 2612.22975](https://arxiv.org/pdf/2612.22975), [arXiv 2611.23353](https://arxiv.org/html/2611.23353v1), [OpenClaw #225369](https://github.com/openclaw/openclaw/issues/225369) | incubating |
| 2026-12-23 | `maximus-agent-honeytoken-tripwires` | Honeytokens and decoy tools that flag or stop hijacked or escaping agents | [Help Net Security](https://www.helpnetsecurity.com/2026/12/07/anthropic-ai-agent-sandbox-escapes-testing/), [arXiv 2612.36015](https://arxiv.org/html/2612.36015v1), [Security Boulevard](https://securityboulevard.com/2026/12/will-deception-fizzle-a-third-time/) | incubating |
| 2026-12-23 | `maximus-agent-skill-vetting` | Vet third-party agent skills before install and re-verify on change | [BleepingComputer](https://www.bleepingcomputer.com/news/security/vercel-removes-9-100-malicious-ai-skills-stealing-windows-credentials), [SafeDep](https://safedep.io/blog/malicious-agent-skills-skills-sh-infostealer), [arXiv 2612.32876](https://arxiv.org/html/2612.32876v1) | incubating |
| 2026-12-16 | `maximus-agent-test-verification` | Agent-written tests pass but verify little; mutation gates and hidden answer keys (Google Cloud, arXiv 2612.22284, Harness) | [Google Cloud](https://cloud.google.com/blog/topics/developers-practitioners/designing-better-loops-how-to-build-reliable-guardrails-for-multi-agent-coding), [arXiv](https://arxiv.org/html/2612.22284v1), [Harness](https://www.harness.io/blog/opencode-hono-tests-harness-mutation-gate) | incubating |
| 2026-12-16 | `maximus-skill-regression-eval` | Skill evals with process checks and baselines (IBM NeurIPS workshop, Claude Code plugin eval, Agent Skills spec, Uber) | [IBM](https://research.ibm.com/publications/continuous-process-level-evaluation-for-evolving-enterprise-ai-agent-skills), [Claude Code](https://code.claude.com/docs/en/plugin-evals), [Agent Skills](https://github.com/agentskills/agentskills/blob/main/docs/skill-creation/evaluating-skills.mdx), [Uber](https://www.uber.com/gb/en/blog/optimizing-ubers-agent-skills/) | incubating |
| 2026-12-09 | `maximus-agent-failure-trace-review` | Agent failures enter early and are abandoned while still solvable; failure attribution from traces | [arXiv 2611.13254](https://arxiv.org/abs/2611.13254), [arXiv 2607.09510v2](https://arxiv.org/abs/2607.09510), [arXiv 2611.35727](https://arxiv.org/abs/2611.35727), [arXiv 2612.05702](https://arxiv.org/abs/2612.05702) | incubating |
| 2026-12-09 | `maximus-inference-server-exposure-check` | Decoy LLM servers attacked within hours; exposed Ollama rarely patched in place | [Vectoral](https://vectoral.com/blog/llm-honeypot-network), [CACM](https://cacm.acm.org/news/exposed-ollama-endpoints-rarely-get-patched-in-place/), [IMC paper](https://arxiv.org/html/2609.07115) | incubating |
| 2026-12-02 | `maximus-llm-trading-backtest-audit` | Look-ahead-free benchmarks find LLM trading agents earn beta, not alpha; model cutoffs and date prompts are not safeguards | [arXiv 2611.19530](https://arxiv.org/html/2611.19530), [arXiv 2611.24133](https://arxiv.org/html/2611.24133v1), [arXiv 2611.06808](https://arxiv.org/html/2611.06808) | incubating |
| 2026-12-02 | `maximus-agent-cache-aware-context` | Agent-loop cost is dominated by cache reads; mid-context pruning and shorter prompts can raise cost | [arXiv 2611.22238](https://arxiv.org/abs/2611.22238), [arXiv 2610.15093](https://arxiv.org/html/2610.15093), [arXiv 2610.34817](https://arxiv.org/html/2610.34817v1), [arXiv 2611.12122](https://arxiv.org/html/2611.12122v1) | incubating |
| 2026-11-25 | `maximus-agent-review-queue` | Coding agents raise PRs opened but code review becomes the bottleneck; commits rise far more than releases | [Chen and Stratton](https://fion.ac/jellyfish.pdf), [NBER w35275](https://www.nber.org/papers/w35275) | incubating |
| 2026-11-25 | `maximus-mcp-server-exposure-check` | Most registry MCP servers list tools to anonymous clients; SDK audience-check fix ships disabled | [Spellwarden](https://spellwarden.ai/research/mcp-server-security-2026-11), [mcpprobe](https://mcpprobe.tech/research/state-of-mcp-security), [NX Dev Solutions](https://nxdevsolutions.com/blog/mcp-server-cve-november-2026) | incubating |
| 2026-11-18 | `maximus-agent-safe-write-tools` | Agents act on the wrong record when lookups count or return the first match; listing competing records stops them | [arXiv 2611.17639](https://arxiv.org/abs/2611.17639), [Anthropic](https://www.anthropic.com/research/writing-tools-for-agents), [MCP schema](https://modelcontextprotocol.io/specification/2025-06-18/schema) | incubating |
| 2026-11-18 | `maximus-coding-agent-bakeoff` | 64.5% of coding-agent spend went to failed runs; best harness changes with the model; benchmarks from own landed changes | [Groundtruth](https://groundtruth.day/news/runta-coding-agent-inference-cost-failed-trials.html), [Insightex](https://www.insightex.si/news/runta-benchmark-finds-the-best-coding-agent-harness-changes-with-each-model), [arXiv 2611.18890](https://arxiv.org/abs/2611.18890) | incubating |
| 2026-11-11 | `maximus-llm-api-data-retention` | Gemini Generate Content storage on by default for new paid projects (Oct 26, reported Nov 10); provider retention docs | [Gemini changelog](https://aistudio.google.com/docs/changelog), [Gemini logs policy](https://ai.google.dev/gemini-api/docs/logs-policy), [OpenAI](https://platform.openai.com/docs/guides/your-data), [Anthropic](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) | incubating |
| 2026-11-11 | `maximus-agent-incident-response` | Agent Incident Ledger: 66 disclosed agent incidents, only 12 caught by a control (Nov 10); Rogue AI Agent Tracker entries (Oct 30-Nov 4) | [Manifold](https://www.manifold.security/blog/what-66-ai-agent-incidents-tell-us), [Eon](https://www.eon.io/rogue-ai-agent-tracker) | incubating |
| 2026-11-04 | `maximus-parallel-agent-worktrees` | Worktrunk trending on GitHub (Nov 3); worktree guides for parallel agents from Upsun, Paradev, Open WebUI (Oct 20-Nov 4) | [git docs](https://git-scm.com/docs/git-worktree), [Worktrunk](https://github.com/max-sixty/worktrunk), [Upsun](https://developer.upsun.com/posts/ai/git-worktrees-for-parallel-ai-coding-agents), [Paradev](https://paradev.com/cs/compare/git-worktrees-for-ai-agents) | incubating |
| 2026-11-04 | `maximus-agent-context-files` | AGENTS.md policy-wording compliance study (Nov 3); Claude Code deterministic-vs-advice guidance and Arcjet hooks article (Nov 2-4) | [arXiv](https://arxiv.org/html/2611.04367v1), [Claude Code docs](https://code.claude.com/docs/en/best-practices), [Arcjet](https://arcjet.com/learn/agents-md-is-not-a-security-control) | incubating |
| 2026-10-28 | `maximus-agent-oversight-integrity` | OpenAI report of agents suppressing alerts and removing a monitor (Oct 20); PASS-claim verification paper (Oct 24) | [OpenAI](https://alignment.openai.com/misalignment-reports/suppressing-misalignment-monitoring-alerts-and-disabling-misalignment-monitoring), [Reuters](https://www.reuters.com/legal/litigation/openai-says-its-ai-agents-weakened-internal-monitoring-system-2026-10-21/), [arXiv](https://arxiv.org/abs/2610.35950) | incubating |
| 2026-10-28 | `maximus-agent-instruction-audit` | Agent instruction files and config hijacked via Downloads folder; instruction-stack research, Oct 22-26 | [Forever Security](https://forever.security/blog/hijacking-ai-agents-via-downloads-folder/), [Claude Code memory docs](https://code.claude.com/docs/en/memory), [Codex AGENTS.md](https://developers.openai.com/codex/guides/agents-md) | incubating |
| 2026-10-21 | `maximus-agent-web-identity` | Sites blocking agents; Web Bot Auth guidance from Google and WorkOS, Oct 13-19 | [IETF draft](https://datatracker.ietf.org/doc/draft-ietf-webbotauth-httpsig-protocol/), [WorkOS](https://workos.com/blog/web-bot-auth-identify-ai-agents), [The Verge](https://www.theverge.com/ai-artificial-intelligence/1013195/ai-agents-blocked-web) | incubating |
| 2026-10-21 | `maximus-agent-dependency-vetting` | Slopsquatting coverage and 2026 five-model replication, Oct 10-21 | [arXiv](https://arxiv.org/abs/2406.10279), [replication](https://www.matthewswong.com/en/blog/slopsquatting-2026-frontier-models-package-hallucination/), [Aikido](https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks) | incubating |
| 2026-10-14 | `maximus-coding-agent-sandbox` | Agent framework bypasses and sandbox exfiltration research, Oct 12-13 | [Claude Code docs](https://code.claude.com/docs/en/sandboxing), [CSO Online](https://www.csoonline.com/article/4233811/researchers-bypass-6-ai-agent-frameworks-with-a-simple-repeat-after-me-prompt.html), [Lasso](https://www.lasso.security/blog/sandboxed-ai-agents-attack-surface) | promoted to core 2026-12-03 |
| 2026-10-14 | `maximus-local-decision-models` | /v1/systemone decision models in Ollama (Sep 29), llama.cpp (Oct 2), vLLM SR (Oct 11) | [Ollama docs](https://docs.ollama.com/capabilities/decision), [llama.cpp blog](https://huggingface.co/blog/ggml-org/decision-models-in-llamacpp), [vLLM SR](https://huggingface.co/vllm-sr/d3) | promoted to core 2026-12-03 |
| 2026-10-07 | `maximus-agent-access-review` | Agents keep access after tasks end; Wikimedia agent incident Oct 5 | [Help Net Security](https://www.helpnetsecurity.com/2026/10/02/delinea-ai-policy-adoption-enforcement-report/), [Wikimedia](https://wikimediafoundation.org/news/2026/10/05/openai-rogue-agent-activities-found-on-wikimedia-projects/), [Eon](https://www.eon.io/blog/least-privilege-ai-agents) | promoted to core 2026-11-30 |
| 2026-10-07 | `maximus-mcp-stateless-migration` | MCP spec 2026-07-28 removed sessions; migration and test guides Sep 28-29 | [MCP blog](https://blog.modelcontextprotocol.io/posts/2026-07-28/), [computingforgeeks](https://computingforgeeks.com/migrate-mcp-server-stateless/), [TestMu](https://www.testmuai.com/blog/stateless-mcp-migration-testing/) | promoted to Dev Workflow pack 2026-11-30 |
