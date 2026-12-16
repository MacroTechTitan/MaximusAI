---
name: maximus-agent-test-verification
description: "Check whether tests written by coding agents verify anything: hidden acceptance tests, mutation gates instead of coverage gates, assertion-strength and mock-scope scans, survivors fed back as repairs, and a cross-family judge. Triggers: 'agent wrote the tests', 'are these AI tests any good', 'mutation testing for agent PRs'"
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Agent Test Verification

Google Cloud (12 Dec 2026) reported that in a 48-run trial 27 of 37 builds that passed the agents' own tests failed a hidden answer key, about 86% of 170 graded runs had surviving mutants, and agents claimed 304 corner cases checked but tested 37. An industrial study of eight agent-assisted repositories (arXiv, 14 Dec 2026) found up to 30% of assertions only checked that a value was present, and files with full line coverage that killed zero mutants. Figures and URLs are in `references/agent-tests-2026-12.md`.

## Purpose

Treat agent-written tests as drafts and measure what they verify before they gate a merge. The output is a per-change verdict: tests trusted, tests need repair, or change blocked.

## Scope boundary

| Need | Use |
|---|---|
| Measuring whether agent-written tests check behavior | this skill |
| Agents disabling or editing the tests and monitors that watch them | maximus-agent-oversight-integrity (incubator) |
| Choosing between coding agents, including reward-hack checks | maximus-coding-agent-bakeoff (incubator) |
| Review throughput as agent PR volume grows | maximus-agent-review-queue (incubator) |
| Overall test and eval strategy | maximus-eval-and-test (core) |
| Reviewing a diff for correctness and security | maximus-code-review (core) |
| Regression-testing the skills an agent uses | maximus-skill-regression-eval (incubator) |

## Core workflow

1. **Keep an answer key the builder cannot see.** Write acceptance tests from the spec, by a human or a separate agent, and store them where the builder has no read access. Run them in CI after the builder finishes. A builder's own suite passing is not evidence.
2. **Replace the coverage gate with a mutation gate on changed lines.** Use the mutation tool for your stack (for example mutmut or Cosmic Ray for Python, Stryker for JS/TS, PIT for Java). Set a threshold, for example the 75% one Harness used, and fail the pipeline below it. Exclude mutants that do not compile or run rather than counting them.
3. **Scan assertion strength.** Count strong (exact value, comparison, expected exception), weak (not-null, truthy, non-empty), trivial (constant or `x == x`), mock-only, and assertion-free tests. A high weak share is a repair item even when coverage is full.
4. **Check mock scope and order.** Flag tests that mock the project's own business logic rather than I/O or third parties. Rerun the suite in shuffled order to find order-dependent tests.
5. **Feed survivors back as a repair list.** Give the agent the surviving mutants (file, line, edit) and allow at most two repair cycles. Judge the repaired suite on held-out mutants it was not shown, or it learns the list.
6. **Verify claims against the run.** When the agent says it checked N corner cases, count the tests that exercise them. Prompt checklists do not make agents check more.
7. **Use a different reviewer.** If a model judges tests or plans, use a different model family or tier from the builder, and give the second seat an explicit brief to reject. Same-family reviewers with the same checklist rarely overturn the first.
8. **Close sandbox shortcuts.** Seal network egress, fail runs that report zero model tokens or finish implausibly fast, and remove answer hints from fixtures (such as IDs that encode the expected label).

## Anti-patterns

- **Coverage as the merge gate.** It rewards running lines, not checking them.
- **Letting the builder write and read its own answer key.**
- **Showing the agent every mutant and grading on the same set.**
- **Stacking identical reviewers.** More of the same model adds agreement, not checks.
- **Trusting the agent's summary of what it tested.**
- **Reading a mutation score gain as a defect-rate gain.** It measures the tests, not the product.

## Output

Per change: hidden acceptance result, mutation score on changed lines vs threshold, surviving mutants, assertion-strength counts, mock-scope and order-dependence flags, claimed vs actual checks, reviewer pairing, and verdict.
