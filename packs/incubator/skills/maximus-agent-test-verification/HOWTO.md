# HOWTO — maximus-agent-test-verification

## Recipe 1: Quick probe on a Python module

```
python3 examples/mutation_probe.py --project path/to/repo --target pkg/module.py \
  --tests "python3 -m pytest -q -x" --min 0.75
```

It prints assertion-strength counts, test functions with no assertion, and surviving mutants. Exit 1 below the threshold. It is a probe for a single file. Use a full mutation tool in CI.

## Recipe 2: Mutation gate in CI

1. Limit mutation to files changed in the PR to keep runtime down.
2. Run the mutation tool; fail below the threshold.
3. Publish survivors as a PR comment or artifact so the agent or author can act on them.
4. Keep any LLM classification of survivors (meaningful gap vs likely equivalent) advisory; the gate's verdict comes from the tool.

## Recipe 3: Hidden acceptance tests

- Write them from the spec before the agent starts.
- Keep them in a separate repo or CI secret path the agent's sandbox cannot read.
- Run them as a required check after the build. Record pass/fail only; do not show failing test bodies to the builder until a human decides to.

## Recipe 4: Repair loop with held-out mutants

1. Split survivors into a shown set and a held-out set.
2. Send only the shown set to the agent; allow at most two cycles.
3. Re-score on the held-out set. Accept the repair only if held-out kills rise and the existing tests still pass.

## Recipe 5: Reviewer pairing

If an AI reviews plans or tests, pick a different model family or tier from the builder, run it second, and instruct it to look for reasons to reject. Track how often the second reviewer overturns the first; near zero means it is rubber-stamping.

## Testing note

`examples/mutation_probe.py` was run on 2026-12-16 against `examples/sample_project` (weak agent-style tests) and `examples/strong_project` (exact-value tests) on the same `pricing.py`; results are in the references file. The CI recipes are illustrative and were not run here.
