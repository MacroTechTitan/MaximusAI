# maximus-desktop-agent-guardrails (incubator)

Set limits for AI agents that control a screen, mouse, and keyboard. Covers where they run, which apps they may use, fresh-screen checks, one-time approvals, proof of completion, and tests.

**Triggers:** "computer use agent", "agent controls my desktop", "Skydive safety", "agent clicked the wrong thing", "is computer use safe".

**Files:**
- `SKILL.md`: workflow.
- `HOWTO.md`: 4 recipes.
- `references/desktop-agents-2026-12.md`: sources.
- `examples/action_gate.py`, `examples/policy.json`: per-action check.
- `examples/test_action_gate.py`: tests.

**Siblings:** maximus-coding-agent-sandbox, maximus-agent-access-review, maximus-agent-interrupted-calls, maximus-ai-safety-governance, maximus-agent-incident-response.

Drafted by the skill scout on 2026-12-30. Unreviewed until promoted.
