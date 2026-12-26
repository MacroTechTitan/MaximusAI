# Maximus grows to 64 — a procedure for problems nobody has solved yet

*2026-12-25 · Macro Tech Titan*

Give an agent a problem with a known route and it does well. Give it one where the cause is unknown and it tends to fail in the same few ways. It answers questions that are missing a fact. It looks for evidence that agrees with its first idea. It acts early. Then it re-reads its own reasoning and calls that a check.

`maximus-problem-solving` is a procedure for that second kind of problem. You set the problem and make the call. The skill does the legwork between: lay out the rivals, find the cheapest test that separates them, and bring back evidence.

## What the research says goes wrong

- **Confirming instead of testing.** In one study, all 11 language models favored tests that would confirm their guess. Prompts that pushed them toward disproof raised average rule discovery from 42% to 56% ([arXiv 2604.02485](https://arxiv.org/html/2604.02485)).
- **Acting early.** Across 656 cases, agents acted before they had the deciding evidence 37 to 67% of the time, depending on the setup ([arXiv 2610.07753](https://arxiv.org/pdf/2610.07753)).
- **Solving the unsolvable.** With a needed fact removed from a math problem, one reasoning model declined to answer only 16.5% of the time ([arXiv 2504.06514](https://arxiv.org/html/2504.06514)).
- **Checking its own work.** Asked to review its answers with no outside feedback, GPT-4 went from 95.5 to 89.0 on a math benchmark over two rounds ([arXiv 2310.01798](https://arxiv.org/pdf/2310.01798)).

Each step in the skill blocks one of these. The full table, with the limits of each study, is in the skill's reference file.

## Try it

It ships with a small script that ranks your next test. You give it rival explanations and what each one predicts. It tells you which test separates them best for the cost.

```bash
npx skills add MacroTechTitan/MaximusAI --skill maximus-problem-solving
python3 skills/maximus-problem-solving/examples/next_test.py \
  skills/maximus-problem-solving/examples/checkout_drop.json
```

The second command runs from a clone of the repo. In the sample, sales fell after a new checkout page. The obvious check, asking whether users complain about the page, ranks last, because every explanation predicts complaints. The best test is whether visitors still on the old page dropped too.

## What we have not shown

The script is tested. The procedure is assembled from published studies, and we have not yet run it against a no-skill baseline. If you try it on a real problem and it gets in the way, [open an issue](https://github.com/MacroTechTitan/MaximusAI/issues).

This release also adds `mtt-build-right`, our own build quality gate, to the opt-in Dev Workflow Pack. Suite total: 64, with 48 in core.
