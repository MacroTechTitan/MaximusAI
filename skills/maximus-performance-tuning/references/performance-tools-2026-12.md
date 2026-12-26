# Performance tools — dated notes, 2026-12-25

Recheck versions and defaults before relying on them.

| Tool | Version tested | Know this |
|---|---|---|
| [hyperfine](https://github.com/sharkdp/hyperfine) | 2.0.0 | 2.x runs commands without a shell by default, and rejects `&&` and other bare shell operators until you choose `-S` or `-N`. The JSON export changed: 1.x has `times`, 2.x has `measurements`. `compare_runs.py` reads both. |
| [py-spy](https://github.com/benfred/py-spy) | 0.4.4 | Attaches without code changes. Leaves out idle threads unless given `--idle`. macOS always needs root. |
| `cProfile` | Python 3.14.3 | Built in. Adds overhead to every function call. |

## What we saw

`slow_dedupe.py` with 40,000 items, 20 runs each, on a 2-core Linux sandbox:

| Version | Change in median | Verdict |
|---|---|---|
| Baseline | 866.8 ms | |
| `distract` | +0.4% (95% interval -4.0% to +1.2%) | No meaningful change |
| `fix` | -97.8% (95% interval -97.9% to -97.7%) | Faster |

A script that sleeps for 2 seconds and then computes briefly, sampled 100 times a second:

| py-spy | Samples in the sleep | Samples in the computing |
|---|---|---|
| Default | 5 | 10 |
| `--idle` | 192 | 17 |

The default view points at the wrong place.

## Limits of compare_runs.py

It resamples the timings to get a 95% interval for the change in median, with a 5% threshold by default. It cannot detect a machine that got busier halfway through, since hyperfine runs one command's batch after another. For close calls, swap the order and run again.
