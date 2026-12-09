---
name: maximus-agent-failure-trace-review
description: "Review failed agent runs from their traces: find where the error entered (often early), when it became visible, when the agent stopped correcting it, what evidence it ignored, and which control would have caught it. Triggers: 'why did the agent fail', 'agent trajectory analysis', 'failure attribution', 'review agent run logs', 'agent keeps failing'"
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Agent Failure Trace Review

Four papers from November and December 2026 point the same way. In 95 failed multi-agent runs, faults entered at a median 0.18 of the run, and 72% of runs already held evidence against the error that no agent acted on in 88% of those cases. In CLI coding-agent runs the decisive error came at a median step 7, and 85% of replayed failures were still solvable when the agent gave up correcting. Figures and URLs are in `references/failure-traces-2026-12.md`.

## Purpose

Turn a pile of failed runs into fixes: for each run, three step numbers (origin, abandonment, visibility), the evidence that was ignored, and the control that would have reached the fault. Aggregate across runs before changing prompts or tools.

## Scope boundary

| Need | Use |
|---|---|
| Diagnosing why agent runs failed from their traces | this skill |
| An agent that went out of bounds or caused harm | maximus-agent-incident-response (incubator) |
| A broken service, test, or build | maximus-debug-incident (core) |
| Comparing coding agents on a fixed task set | maximus-coding-agent-bakeoff (incubator) |
| Designing the agent loop and memory | maximus-agent-design (core) |
| Eval suites and regression gates | maximus-eval-and-test (core) |
| Context layout and cache cost | maximus-agent-cache-aware-context (incubator) |

## Core workflow

1. **Collect complete traces.** Every model message, tool call, tool result, and harness event, in order, with an outcome label. Sample failures across tasks; do not review only the most dramatic one.
2. **Check the harness first.** Confirm the final answer was produced by an agent. In one public corpus, 45% of hand-crafted failures ended in a provider content-filter crash after which the harness emitted an answer no agent wrote. Those are harness bugs, not agent errors.
3. **Mark three steps per run.** Origin: the first wrong decision or fabrication. Abandonment: the last step where the agent was still working on that error. Visibility: the first step where the error shows in an output or check. Expect origin well before the step a human would call decisive.
4. **List ignored evidence.** Note tool results or files that contradicted the agent's belief before failure. If the evidence was there, the fix is a check, not more context.
5. **Measure failure residue in context.** Compute the share of context tokens that are failed actions and errors. Higher shares went with lower success in one study, and inserting failure turns hurt more than neutral text of equal length.
6. **Map each run to a control.** Candidates: a task contract fixed at the start, re-checking beliefs against the environment, an independent judge reading unused evidence, restoring the agent's own state, and pruning or summarizing failed attempts. Prefer the control that reaches the origin step.
7. **Do not trust self-detection.** Internal signals predict failure early but did not steer outcomes when patched in; a detector is not a fix.
8. **Fix, then re-run the same tasks.** Change one control at a time and compare success on the same task set.

## Anti-patterns

- **Blaming the last step.** The visible failure is usually far from the origin.
- **Asking the same model "what went wrong" and accepting the answer.** Step-level attribution accuracy is still limited; verify against the trace.
- **Flagging deviations with no response.** Flags that do not remove the bad state change nothing.
- **Keeping every failed attempt in context by default.**
- **Generalizing from one trace.**

## Output

Per run: outcome, harness check, origin, abandonment, and visibility steps, ignored evidence, failure residue share, and chosen control. Across runs: counts by control, the proposed change, and the re-run plan.
