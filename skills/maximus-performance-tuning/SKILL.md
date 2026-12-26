---
name: maximus-performance-tuning
description: "Make slow code, scripts, builds, or endpoints faster and prove it: set a target, measure a baseline, profile to find the real bottleneck, change one thing, compare with statistics, keep or revert. Use for 'this is slow', 'speed this up', 'profile this', 'benchmark', 'why does this take so long', 'optimize performance'."
metadata: '{"openclaw": {"pillar": "build", "source": "maximus"}}'
---

# Maximus — Performance Tuning

You say what is too slow and what would be fast enough. This skill finds where the time goes, changes one thing, and shows whether it helped.

Left alone, an agent reads the code, spots something that looks inefficient, rewrites it, and reports a speedup nobody measured. The usual result is more complicated code at the same speed.

## When to use

- A script, build, test suite, query, or endpoint is too slow.
- Someone claims a change made something faster and you want proof.
- Not for something broken or timing out in production right now. Use maximus-debug-incident first.

## Scope boundary

| Need | Use |
|---|---|
| Outage or a sudden slowdown after a deploy | maximus-debug-incident |
| Page speed for search ranking | maximus-technical-seo |
| Slow or expensive model calls | maximus-ai-cost-control, maximus-llm-model-selection |
| Known-good code that needs to run faster | this skill |

## Procedure

1. **Set the target.** Write the exact command or request, the real input size, the time today, and the time that would be good enough. With no target there is no point at which to stop.
2. **Lock the behavior.** Save the current output or confirm the tests cover it. A fast wrong answer is a bug.
3. **Measure the baseline.** At least 10 runs on a quiet machine, with input the size of production. Record the median and the spread. For services, record p50 and p95 under realistic load, not one request.
4. **Ask whether it is working or waiting.** Compare CPU time with elapsed time. Close together means computing. A large gap means waiting on a disk, network, lock, or database, and rewriting loops will not help.
5. **Profile before reading for suspects.** Use a profiler for computing, and query plans, traces, or an idle-inclusive profile for waiting. Name the one place where most of the time goes.
6. **Work out the ceiling.** If a part takes 10% of the time, removing it entirely saves 10%. If that misses the target, leave it alone.
7. **Pick the cheapest kind of fix that reaches the target**, in this order: do not do the work, do it once, do it in a batch, use a better data structure or index, do it in parallel, rewrite it in something faster.
8. **Change one thing.** Then rerun the same benchmark and the tests from step 2.
9. **Judge it with numbers.** Run `examples/compare_runs.py` on the export. If it does not say FASTER, revert. Do not keep it because it looks cleaner; that is a separate change with its own reason.
10. **Repeat from step 5, or stop.** The bottleneck moves after each fix. Stop at the target.

## Report

The command, input size, and machine. Before and after medians with the interval. What was changed and why that place. What was tried and reverted. Memory use, if the fix trades memory for time.

## Gotchas

- **Profilers hide waiting by default.** py-spy skips idle threads unless you add `--idle`. A program that mostly sleeps looks like its small busy part is the problem.
- **Small input hides the real problem.** Code that slows with the square of its input looks fine at 100 rows. Measure two sizes: if input doubles and time quadruples, you found the shape.
- **The first run is different.** Cold caches and compilation skew it. Decide whether you care about cold or warm, then measure that one on purpose.
- **Profilers slow the program.** Use them to find where, and use the benchmark to say how much.
- **A cache is a correctness decision.** Say what makes it stale and who clears it before adding one.
- **Averages hide the pain.** A good mean with a bad p95 still means one request in twenty is slow.
- **Do not load test systems you do not own**, or production, without the owner's yes.

Tools, versions, and test results: `references/performance-tools-2026-12.md`.
