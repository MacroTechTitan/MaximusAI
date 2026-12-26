---
name: maximus-skill-regression-eval
description: "Regression-test agent skills (SKILL.md) when the skill, model, harness, or a tool API changes: trigger and near-miss cases, with-skill vs baseline runs, process checks on tool choice, arguments, and order, repeated runs, and a pass gate to promote. Triggers: 'test my skill', 'skill evals', 'did the model update break my skill', 'eval SKILL.md'"
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus — Skill Regression Eval

An IBM workshop paper (NeurIPS 2026, 6 Dec) ran 240 trials of two enterprise skills across two spec formats, Claude Code and Codex, and three models. 175 runs got the final numbers right, but 162 of those (92.6%) still failed at least one workflow check on tool choice, arguments, ordering, or database state. In the same weeks Claude Code shipped `claude plugin eval` with a with/without-plugin baseline, the Agent Skills spec documented `evals/evals.json`, and Uber reported grading 80% of its skill eval cases on trajectory. Figures and URLs are in `references/skill-evals-2026-12.md`.

## Purpose

Decide, with evidence, whether a skill change or an environment change (new model, new harness, changed tool API) kept the skill working. The output is a promote, fix, or roll back verdict per skill and per model.

## Scope boundary

| Need | Use |
|---|---|
| Regression-testing a skill or plugin across skill, model, harness, or tool changes | this skill |
| Test and eval strategy for an application or AI feature | maximus-eval-and-test (core) |
| Choosing between coding agents on your own tasks | maximus-coding-agent-bakeoff (incubator) |
| Comparing local models and quantizations | maximus-slm-eval (core) |
| Auditing instruction files for unsafe or drifted content | maximus-agent-instruction-audit (incubator) |
| Diagnosing why individual agent runs failed | maximus-agent-failure-trace-review (incubator) |
| Checking that agent-written tests actually verify behavior | maximus-agent-test-verification (incubator) |

## Core workflow

1. **List what can change.** The skill text, the description that triggers it, the model, the harness, and every tool or API the skill names. Each is a re-run trigger. Also re-run on a calendar.
2. **Write trigger cases.** At least three should-trigger, three should-not-trigger (near misses that belong to a sibling skill), and one ambiguous case. Seeing a skill load tells you it was found, not that it worked.
3. **Write quality cases from real use.** Start with 10 to 20 realistic prompts with files and paths, including one malformed or boundary input. Prefer prompts pulled from past sessions over invented ones. Store them next to the skill (`evals/`) so they move with it.
4. **Grade the process as well as the outcome.** For each case, add at least one outcome check (final message, file, or value) and one process check (the right tool called, forbidden tool not called, tool A before tool B, arguments match, state left clean). Use deterministic checks first; keep any LLM judge narrow, for fields where exact matching would be brittle.
5. **Compute ground truth independently.** Do not take the expected answer from a model run. Derive it from fixtures or a script, per run if inputs vary.
6. **Run a baseline arm.** The same cases without the skill, or with the previous version snapshotted before the edit. Hold model, files, and permissions fixed; change one thing.
7. **Repeat runs and run the matrix.** At least three runs per case per arm, on every model and harness your users run. Results differ by model and harness, so one green row does not cover the others.
8. **Gate the change.** Promote only if the full suite passes the threshold on every supported model, no case regresses beyond the noise of identical runs, and the outcome-pass-but-process-fail count does not rise. Pin the version in production and keep the last good one as a fallback.
9. **Feed failures back.** Turn each new production failure into a case before fixing the skill.

## Anti-patterns

- **Grading only the final answer.** Most correct-looking runs in the IBM study broke the workflow.
- **One run per case.** You cannot tell a regression from noise without repeats.
- **No baseline.** A passing suite may pass just as well without the skill.
- **Testing on one model.** Skill effectiveness varies by model and harness.
- **Expected outputs copied from the agent.** That tests consistency, not correctness.
- **Treating a passing suite as a security review.** Evals say nothing about whether the skill's scripts are safe.

## Output

Per skill: change under test, case counts (trigger, near-miss, quality), arms and models, runs per case, outcome and process pass rates with intervals per model, regressions with case IDs, hidden process failures, and a verdict of promote, fix, or roll back.
