---
name: maximus-problem-solving
description: "Structured problem solving for hard, ambiguous, or stuck problems: check the premise, classify, decompose, keep rival hypotheses, run the test that separates them, verify outside the model, stop on a rule. Use for 'solve this problem', 'I'm stuck', 'root cause', 'why does this keep happening', 'work through this'."
metadata: '{"openclaw": {"pillar": "meta", "source": "maximus"}}'
---

# Maximus — Problem Solving

You set the problem and make the call. This skill does the legwork between the two: it lays out the possible answers, finds the cheapest test that tells them apart, and brings back evidence instead of a confident guess.

It exists because agents fail at problems in repeatable ways. They answer questions that are missing a fact, look for evidence that agrees with their first idea, act before the deciding evidence is in, or keep searching after it is. Each step below blocks one of those. The studies behind them are in `references/problem-solving-2026-12.md`.

## When to use

- The cause or the answer is unknown and more than one explanation fits.
- Earlier attempts failed, or the same problem keeps coming back.
- The problem is vague, large, or crosses domains.
- Not for lookups, routine edits, or tasks where the approach is already agreed.

## Scope boundary

| Need | Use |
|---|---|
| General operating loop for any task | maximus-brain |
| A failing test, bug, or live outage | maximus-debug-incident |
| Testing a claim against published sources | maximus-deep-research-pro |
| Checking the facts in a finished draft | maximus-chain-of-verification |
| Turning a chosen solution into file edits | maximus-plan-implementation |
| Unknown cause, unknown approach, or stuck | this skill |

## Procedure

1. **State it, then check the premise.** Write the problem in one sentence, what "solved" looks like as something checkable, and the constraints. Then ask: is every fact needed to solve this present, and do the given facts agree? If a needed fact is missing, stop and ask for it, or say the problem cannot be settled without it. Do not fill the gap and carry on.
2. **Name the type.** This picks the next step.

   | Type | Sign | Start with |
   |---|---|---|
   | Diagnosis | Something is wrong, cause unknown | Step 4 |
   | Construction | Known goal, unknown route | Step 3, simplest version first |
   | Decision | Options known, choice unclear | Criteria first, then what would flip the choice |
   | Optimization | It works, not well enough | Measure, find the one constraint |
   | Contradiction | Two requirements conflict | Test whether both are real |

3. **Make it smaller.** Split it into subproblems and solve the simplest first, feeding each answer into the next. If it will not split, step back and ask what general principle governs it, then return to the specifics. If neither works, solve a special case by hand.
4. **Write at least three rival explanations before testing any.** Include one that would embarrass the favorite and one "the measurement or the premise is wrong". Give each a rough likelihood. For each, write what you would see if it were true and what you would see if it were false.
5. **Pick the test that separates them.** Prefer the test whose result differs most between rivals for the least cost. A test every rival passes tells you nothing. At least one planned test must be able to sink the favorite. For more than a few rivals, run `examples/next_test.py`.
6. **Run one test, record it, update.** Log the test, the raw result, and what moved. Change one thing at a time. Write down evidence that hurts the favorite first.
7. **Do not act early.** Before any action that is costly or hard to undo, name the piece of evidence that decides it and confirm you have it in hand. If you cannot get it, report that and leave the action to the person who owns the decision.
8. **Verify outside your own head.** Re-reading your reasoning is not a check. Use something that can say no: run the code, recompute another way, query the source, measure the result, plug the answer back into the original problem.
9. **Stop on a rule set in advance.** Stop when one explanation leads clearly and has survived a test that could have sunk it, or when no remaining test would change the action, or when the budget is spent. At 70% of the budget, stop opening new lines and write up what the evidence supports, marked with its confidence.
10. **Look back.** Would the fix have prevented the problem? Does it explain every symptom, including the odd one? Record the lesson where the next attempt will find it.

## If stuck

After two failed attempts with the same approach, change the approach, not the wording. In order: re-check the premise, invert the question (how would I cause this?), drop a constraint and see what opens, work backward from the solved state, find a solved problem with the same shape, then ask a person one specific question.

## Gotchas

- **Three hypotheses that are one hypothesis.** "Slow database", "slow query", "missing index" fall together. Rivals must predict different results.
- **Likelihood numbers are estimates.** Use them to rank tests, not as findings. Do not report them as measured.
- **Asking the model to double-check itself.** Without outside feedback this can turn right answers wrong.
- **A fix that works is not proof of the cause.** Undo it and see whether the problem returns, when that is safe.
- **Decomposition hides interactions.** Test the assembled answer, not just the parts.
- **Ceremony on small problems.** If one cheap test settles it, run it and skip the ledger.

## Output

The problem and its "solved" test, the ledger (rivals, tests, results), the answer with its confidence, the outside check that confirmed it, what remains unknown, and the decision left for the person.
