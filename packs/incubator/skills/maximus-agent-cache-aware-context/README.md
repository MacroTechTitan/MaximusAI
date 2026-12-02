# maximus-agent-cache-aware-context (incubating)

Context management for agent loops where nearly all input is cache reads. Measures real cost,
decides compaction by break-even, trims tool output at ingest, and finds silent cache breakers.

Triggers: agent token bill, cache hit rate, context compaction, prompt caching broke, agent cost per run.

Files: `SKILL.md` (workflow), `HOWTO.md` (recipes), `examples/cache_check.py` (prefix-stability
check and break-even calculator, standard library, tested on synthetic data),
`references/cache-aware-context-2026-12.md` (sourced numbers, pulled 2026-12-02).

Siblings: `maximus-ai-cost-control`, `maximus-coding-agent-bakeoff`, `maximus-agent-design`,
`maximus-llm-model-selection`.
