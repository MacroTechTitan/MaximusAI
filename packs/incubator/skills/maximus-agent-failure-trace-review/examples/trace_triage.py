#!/usr/bin/env python3
"""Triage one agent trace in JSONL form.

Reports: final-answer author, first failed step and relative position,
repeated identical failing calls, and failure residue (share of characters in
failed results/errors). Does not attribute the origin step; a reviewer does.
Exit 0 always unless the file is unreadable (exit 2).
"""
import argparse, json, sys
from collections import Counter


def load(path):
    with open(path) as f:
        return [json.loads(l) for l in f if l.strip()]


def triage(ev):
    steps = sorted({e["step"] for e in ev})
    n = len(steps) or 1
    finals = [e for e in ev if e.get("kind") == "final"]
    final_by = finals[-1].get("actor") if finals else None
    failed = [e for e in ev if e.get("kind") == "error" or (e.get("kind") == "result" and e.get("ok") is False)]
    first_fail = min((e["step"] for e in failed), default=None)
    calls = {e["step"]: e.get("text", "") for e in ev if e.get("kind") == "call"}
    repeats = Counter(calls.get(e["step"]) for e in failed if calls.get(e["step"]))
    total = sum(len(e.get("text", "")) for e in ev) or 1
    residue = sum(len(e.get("text", "")) for e in failed) / total
    harness_errors = [e["step"] for e in ev if e.get("actor") == "harness" and e.get("kind") == "error"]
    flags = []
    if final_by and final_by != "agent":
        flags.append(f"final answer produced by {final_by}, not an agent: check the harness first")
    if harness_errors and finals and finals[-1]["step"] >= harness_errors[-1]:
        flags.append("final answer follows a harness error")
    for call, c in repeats.items():
        if c >= 3:
            flags.append(f"same failing call repeated {c}x: {call[:60]}")
    if residue >= 0.4:
        flags.append(f"failure residue {residue:.0%} of context: consider pruning failed attempts")
    return {
        "steps": len(steps),
        "final_by": final_by,
        "first_failed_step": first_fail,
        "first_failed_position": round((steps.index(first_fail) + 1) / n, 2) if first_fail is not None else None,
        "failed_events": len(failed),
        "failure_residue": round(residue, 3),
        "flags": flags,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("trace")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    try:
        r = triage(load(a.trace))
    except (OSError, ValueError, KeyError) as e:
        print(f"cannot read trace: {e}", file=sys.stderr)
        return 2
    if a.json:
        print(json.dumps(r, indent=2))
    else:
        for k, v in r.items():
            if k != "flags":
                print(f"{k}: {v}")
        for f in r["flags"]:
            print(f"FLAG {f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
