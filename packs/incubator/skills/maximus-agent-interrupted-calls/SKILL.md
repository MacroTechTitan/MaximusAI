---
name: maximus-agent-interrupted-calls
description: "Stop agents from repeating a tool call that was cut off by a timeout, crash, or user stop. Log each call before it runs, report unknown outcomes as unknown, check the real state before any retry, and test with injected faults. Use for 'agent ran it twice', 'duplicate tool call', 'retry after timeout', 'resume after crash'."
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Agent Interrupted Calls

A tool call that was cut off is not a failed call. The email may have gone out, the row may be written, the process may still be running. If the agent is told "failed" or "rejected", or told nothing, it tends to run the call again. A December 2026 study of 15 coding harnesses found this misreporting in most of the positions it scored, and found that better wording plus a way to check state removed most repeats.

## Purpose

Make an interrupted side effect a tracked, visible state that is resolved by looking at the target, never by replaying. Figures and sources are in `references/interrupted-calls-2026-12.md`.

## Scope boundary

| Need | Use |
|---|---|
| A call started and its outcome is unknown | this skill |
| The write may land on the wrong record | maximus-agent-safe-write-tools (incubator) |
| General tool definitions, loop limits, fallbacks | maximus-agent-design (core) |
| Payment idempotency keys and webhooks | maximus-fintech-payments (core) |
| Finding why a past run failed | maximus-agent-failure-trace-review (incubator) |
| Limiting damage from a retry that does happen | maximus-agent-access-review (core) |

## Core workflow

1. **List side-effecting tools.** For each, write down: does the target accept an idempotency key, can you look up one operation by ID, can the call outlive the client, and can the effect be undone.
2. **Record before dispatch.** The runtime saves an operation ID, the tool, and the arguments as in flight, then makes the call. Never remove that record on a stop, crash, or compaction.
3. **Own the ID in the runtime.** Derive it from the run and step, and send it as the idempotency key on the first attempt. A key added only on the retry protects nothing. Do not use a hash of the content alone: two identical writes can both be intended.
4. **Classify the ending.** Finished: give the result. Never started: say so. Still running: say so, and give a handle to wait for or stop it. Anything else is unknown. Only mark a call "no effect" when that is certain, such as a refused connection.
5. **Tell the model the truth.** Say the call started, may have taken effect in full or in part, may still be running, and must be checked before it is run again. Keep any partial output.
6. **Reconcile against the target.** Look up the specific operation, not a total or a count. The answer is effect found, no effect, or still unknown. Trust "no effect" only after the call can no longer be running. If still unknown, stop and ask a person.
7. **Limit recovery.** Recovery may finish or read; it should not delete or overwrite to "clean up" without approval.
8. **Verify with faults.** Inject a timeout after the effect, a process kill after the effect, a loss before the effect, and two workers with one ID. Count effects at the target, not success messages. Pass means one effect, or an open "unknown", in every case.

## Anti-patterns

- **Reporting a stop or timeout as "failed" or "rejected".**
- **Dropping the interrupted call from history on resume.**
- **Automatic retry on every timeout in the HTTP client or framework.** Check for these below the agent loop.
- **Letting the model invent or optionally supply the idempotency key.**
- **Relying on a rule in the instructions file alone.** It reduced repeats in testing but did not end them.
- **Checking an aggregate, such as a balance or row count, after the fact.**
- **Trusting the agent's final "done".** Most runs that duplicated a write still reported success.

## Output

A tool table (key support, lookup, can outlive client, reversible), the ledger and the result text shown to the model, a reconciliation lookup per tool, and a fault-test report giving the number of effects at the target for each case.
