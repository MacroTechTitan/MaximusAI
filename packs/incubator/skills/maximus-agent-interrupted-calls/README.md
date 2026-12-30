# maximus-agent-interrupted-calls (incubator)

Keep agents from repeating a tool call that was cut off partway. Covers logging before dispatch, honest unknown outcomes, runtime-owned IDs, checking state before retry, and fault tests.

**Triggers:** "agent ran it twice", "duplicate tool call", "retry after timeout", "resume after crash".

**Files:**
- `SKILL.md`: workflow.
- `HOWTO.md`: 4 recipes.
- `references/interrupted-calls-2026-12.md`: sources.
- `examples/call_ledger.py`: SQLite call ledger.
- `examples/test_call_ledger.py`: fault-injection tests.

**Siblings:** maximus-agent-safe-write-tools, maximus-agent-design, maximus-fintech-payments, maximus-agent-failure-trace-review, maximus-agent-access-review.

Drafted by the skill scout on 2026-12-30. Unreviewed until promoted.
