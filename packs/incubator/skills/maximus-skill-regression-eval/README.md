# maximus-skill-regression-eval (incubator)

Regression tests for agent skills: trigger and near-miss cases, with-skill vs baseline arms, process checks on tool choice and order alongside outcome checks, repeated runs across every model and harness you support, and a promote/fix/roll-back gate.

**Triggers:** "test my skill", "skill evals", "did the model update break my skill", "eval SKILL.md".

**Files:** `SKILL.md` (workflow), `HOWTO.md` (5 recipes), `references/skill-evals-2026-12.md` (sources), `examples/compare_skill_runs.py` (baseline vs candidate gate), `examples/sample_runs.jsonl` (test input).

**Siblings:** maximus-eval-and-test, maximus-coding-agent-bakeoff, maximus-slm-eval, maximus-agent-instruction-audit, maximus-agent-failure-trace-review, maximus-agent-test-verification.

Drafted by the skill scout on 2026-12-16. Unreviewed until promoted.
