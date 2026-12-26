#!/usr/bin/env python3
"""Rank the next test for a hypothesis ledger, and update it with results.

Usage: next_test.py ledger.json [--json]

Ledger:
{
  "hypotheses": {"name": prior_weight, ...},          # rough estimates, normalized here
  "tests": {"name": {"cost": 1, "p_yes": {"hypothesis": 0.0-1.0, ...}}, ...},
  "results": [["test name", "yes"|"no"], ...],        # tests already run, in order
  "stop_at": 0.9                                      # optional, default 0.9
}

Score = expected information gain in bits / cost. The inputs are your estimates, so
the output ranks tests; it does not measure truth. Assumes tests are independent given
the hypothesis. Standard library only. Exit 0 = ok, 2 = bad ledger.
"""
import json
import math
import sys

EPS = 0.01  # no estimate is allowed to be fully certain


def die(msg):
    print(f"error: {msg}", file=sys.stderr)
    sys.exit(2)


def num(v, what):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        die(f"{what} must be a number")
    return float(v)


def entropy(p):
    return -sum(x * math.log2(x) for x in p.values() if x > 0)


def update(belief, p_yes, answer):
    post = {h: b * (p_yes[h] if answer == "yes" else 1 - p_yes[h]) for h, b in belief.items()}
    total = sum(post.values())
    return {h: v / total for h, v in post.items()}, total


def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
    except (OSError, ValueError) as e:
        die(e)
    if not isinstance(d, dict) or not isinstance(d.get("hypotheses"), dict) or not isinstance(d.get("tests"), dict):
        die("need 'hypotheses' and 'tests' objects")
    hyp = {h: num(w, f"weight of '{h}'") for h, w in d["hypotheses"].items()}
    if len(hyp) < 2:
        die("need at least two rival hypotheses")
    if min(hyp.values()) <= 0:
        die("weights must be above 0; drop a hypothesis instead of zeroing it")
    total = sum(hyp.values())
    tests = {}
    for name, t in d["tests"].items():
        py = t.get("p_yes", {}) if isinstance(t, dict) else {}
        if set(py) != set(hyp):
            die(f"test '{name}' needs p_yes for exactly these hypotheses: {sorted(hyp)}")
        vals = {h: num(v, f"p_yes in '{name}'") for h, v in py.items()}
        if any(not 0 <= v <= 1 for v in vals.values()):
            die(f"p_yes in '{name}' must be between 0 and 1")
        cost = num(t.get("cost", 1), f"cost of '{name}'")
        if cost <= 0:
            die(f"cost of '{name}' must be above 0")
        tests[name] = {"cost": cost, "p_yes": {h: min(1 - EPS, max(EPS, v)) for h, v in vals.items()}}
    stop = num(d.get("stop_at", 0.9), "stop_at")
    return {h: w / total for h, w in hyp.items()}, tests, d.get("results", []), stop


def analyze(path):
    belief, tests, results, stop = load(path)
    done, challenged = set(), set()
    for r in results:
        if not (isinstance(r, list) and len(r) == 2 and r[0] in tests and r[1] in ("yes", "no")):
            die(f"bad result entry: {r}")
        name, answer = r
        if name in done:
            die(f"'{name}' is recorded twice; repeats are not independent evidence")
        py = tests[name]["p_yes"]
        for h in belief:  # did this test have a real chance of sinking h, and did h survive?
            other = "no" if answer == "yes" else "yes"
            alt, _ = update(belief, py, other)
            if alt[h] <= belief[h] / 2:
                challenged.add(h)
        belief, _ = update(belief, py, answer)
        done.add(name)
    lead = max(belief, key=belief.get)
    ranked = []
    for name, t in tests.items():
        if name in done:
            continue
        gain, sinks = entropy(belief), False
        for answer in ("yes", "no"):
            post, p = update(belief, t["p_yes"], answer)
            gain -= p * entropy(post)
            sinks = sinks or post[lead] <= belief[lead] / 2
        gain = max(0.0, gain)
        ranked.append({"test": name, "bits": round(gain, 3), "cost": t["cost"],
                       "score": round(gain / t["cost"], 3), "can_sink_leader": sinks})
    ranked.sort(key=lambda r: (-r["score"], r["test"]))
    warn = []
    if belief[lead] < stop and ranked and not any(r["can_sink_leader"] for r in ranked):
        warn.append(f"no remaining test could sink the leader '{lead}'; add one")
    if belief[lead] >= stop and lead not in challenged:
        warn.append(f"'{lead}' passed the threshold without surviving a test that could sink it; keep testing")
    for r in ranked:
        if r["bits"] < 0.02:
            warn.append(f"'{r['test']}' barely separates the rivals; skip it")
    if belief[lead] < stop and not ranked:
        warn.append("no tests left and nothing is settled; add a test or report it as open")
    return {"belief": {h: round(b, 3) for h, b in sorted(belief.items(), key=lambda x: -x[1])},
            "leader": lead, "stop": belief[lead] >= stop and lead in challenged,
            "next": ranked, "warnings": warn}


def main():
    args = [a for a in sys.argv[1:] if a != "--json"]
    if len(args) != 1 or args[0] in ("-h", "--help"):
        print(__doc__)
        sys.exit(0 if args and args[0] in ("-h", "--help") else 2)
    out = analyze(args[0])
    if "--json" in sys.argv:
        print(json.dumps(out, indent=2))
        return
    print("Belief (from your estimates):")
    for h, b in out["belief"].items():
        print(f"  {b:6.1%}  {h}")
    if out["next"] and not out["stop"]:
        print("Next test, best first (bits per unit cost):")
        for r in out["next"]:
            print(f"  {r['score']:.3f}  {r['test']}  (gain {r['bits']}, cost {r['cost']:g}"
                  + (", could sink the leader)" if r["can_sink_leader"] else ")"))
    for w in out["warnings"]:
        print(f"WARN {w}")
    print("STOP: leader is clear and survived a test that could sink it" if out["stop"] else "CONTINUE")


if __name__ == "__main__":
    main()
