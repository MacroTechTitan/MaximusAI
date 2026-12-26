#!/usr/bin/env python3
"""Decide whether a speed change is real, from a hyperfine JSON export.

Usage: python3 compare_runs.py results.json [--min-change 5]
The first command is the baseline. Reads hyperfine 1.x and 2.x files. Standard library only.
Exit: 0 every candidate is faster, 1 at least one is not, 2 unusable input.
"""
import argparse, json, random, statistics, sys

MIN_RUNS = 10


def times(result):
    if "times" in result:  # hyperfine 1.x
        return result["times"]
    return [m["time_wall_clock"]["value"] for m in result["measurements"]]  # 2.x


def compare(base, cand, min_change=5.0, rounds=4000, seed=0):
    """Percent change in median time with a 95% bootstrap interval. Negative is faster."""
    rng, med = random.Random(seed), statistics.median
    change = lambda b, c: (med(c) / med(b) - 1) * 100
    boot = sorted(change(rng.choices(base, k=len(base)), rng.choices(cand, k=len(cand)))
                  for _ in range(rounds))
    lo, hi = boot[int(rounds * 0.025)], boot[int(rounds * 0.975) - 1]
    if min(len(base), len(cand)) < MIN_RUNS:
        verdict = f"TOO FEW RUNS (need {MIN_RUNS})"
    elif hi < -min_change:
        verdict = "FASTER"
    elif lo > min_change:
        verdict = "SLOWER"
    elif lo > -min_change and hi < min_change:
        verdict = "NO MEANINGFUL CHANGE"
    else:
        verdict = "UNCLEAR: more runs or a quieter machine"
    return change(base, cand), lo, hi, verdict


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("file")
    ap.add_argument("--min-change", type=float, default=5.0, help="percent that matters (default 5)")
    a = ap.parse_args()
    try:
        with open(a.file) as f:
            results = json.load(f)["results"]
        runs = [(r["command"], times(r)) for r in results]
        if len(runs) < 2 or any(not t or min(t) <= 0 for _, t in runs):
            raise ValueError("need a baseline and at least one candidate with timings")
    except (OSError, ValueError, KeyError, TypeError) as e:
        print(f"cannot use {a.file}: {e}", file=sys.stderr)
        return 2
    name, base = runs[0]
    print(f"baseline: {name}  median {statistics.median(base) * 1000:.1f} ms, {len(base)} runs")
    ok = True
    for name, cand in runs[1:]:
        pct, lo, hi, verdict = compare(base, cand, a.min_change)
        ok &= verdict == "FASTER"
        print(f"{verdict}: {name}  {pct:+.1f}% (95% interval {lo:+.1f}% to {hi:+.1f}%)")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
