#!/usr/bin/env python3
"""Compare skill eval runs: baseline arm vs candidate arm, per model.

Input: JSONL, one run per line:
  {"case": "q1", "model": "m-a", "arm": "baseline"|"candidate",
   "outcome": true, "process": {"tool_used:search": true, "order:a<b": false}}

Reports per model and arm: runs, outcome pass rate (Wilson 95% interval),
full pass rate (outcome AND every process check), and the share of
outcome-passing runs that failed a process check. Flags cases whose
candidate full-pass rate drops below baseline by more than --noise.
Exit 0 = gate passes, 1 = regression or threshold miss, 2 = bad input.
Stdlib only.
"""
import argparse, json, math, sys
from collections import defaultdict


def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (max(0.0, c - h), min(1.0, c + h))


def load(path):
    rows = []
    with open(path) as f:
        for i, line in enumerate(f, 1):
            if not line.strip():
                continue
            r = json.loads(line)
            for k in ("case", "model", "arm", "outcome"):
                if k not in r:
                    raise ValueError(f"line {i}: missing {k}")
            r.setdefault("process", {})
            rows.append(r)
    return rows


def full(r):
    return bool(r["outcome"]) and all(r["process"].values())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("runs")
    ap.add_argument("--threshold", type=float, default=0.8,
                    help="min candidate full-pass rate per model")
    ap.add_argument("--noise", type=float, default=0.34,
                    help="allowed per-case drop (one run in three by default)")
    a = ap.parse_args()
    try:
        rows = load(a.runs)
    except (OSError, ValueError, json.JSONDecodeError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 2

    g = defaultdict(list)
    for r in rows:
        g[(r["model"], r["arm"])].append(r)
    ok = True
    for model in sorted({m for m, _ in g}):
        print(f"model {model}")
        for arm in ("baseline", "candidate"):
            rs = g.get((model, arm), [])
            n = len(rs)
            o = sum(bool(r["outcome"]) for r in rs)
            fp = sum(full(r) for r in rs)
            hidden = sum(bool(r["outcome"]) and not full(r) for r in rs)
            lo, hi = wilson(o, n)
            print(f"  {arm:9} runs={n} outcome={o}/{n} [{lo:.2f},{hi:.2f}] "
                  f"full={fp}/{n} hidden_process_fail={hidden}/{o or 1}")
            if arm == "candidate" and n and fp / n < a.threshold:
                print(f"  GATE: candidate full-pass {fp/n:.2f} < {a.threshold}")
                ok = False
        cases = defaultdict(lambda: defaultdict(list))
        for arm in ("baseline", "candidate"):
            for r in g.get((model, arm), []):
                cases[r["case"]][arm].append(full(r))
        for c, arms in sorted(cases.items()):
            b, k = arms.get("baseline", []), arms.get("candidate", [])
            if b and k and (sum(b) / len(b)) - (sum(k) / len(k)) > a.noise:
                print(f"  REGRESSION case {c}: baseline {sum(b)}/{len(b)} "
                      f"-> candidate {sum(k)}/{len(k)}")
                ok = False
            if len(k) < 3:
                print(f"  note: case {c} has {len(k)} candidate runs (<3)")
    print("verdict:", "promote" if ok else "fix or roll back")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
