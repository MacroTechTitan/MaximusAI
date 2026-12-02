#!/usr/bin/env python3
"""Audit an LLM trading-agent backtest. Standard library only. Not investment advice.

returns: CSV with columns date, market, and one column per run (e.g. modelA_s1, modelA_s2, trend_rule).
  Daily simple returns. Per column: total return, annualized one-factor (market) alpha with t-stat,
  beta, R^2, plus total-return spread between seeds of the same model (prefix before the last "_s").
  Usage: python backtest_audit.py returns daily.csv

leaks: CSV with columns decision_at, input_id, available_at (ISO timestamps). Flags any input the
  agent saw at a decision before it was actually available (publication or release time, not event date).
  Usage: python backtest_audit.py leaks inputs.csv
"""
import csv, math, sys
from collections import defaultdict
from datetime import datetime

def ols(y, x):
    n = len(y); mx = sum(x) / n; my = sum(y) / n
    sxx = sum((a - mx) ** 2 for a in x); sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
    beta = sxy / sxx; alpha = my - beta * mx
    res = [b - alpha - beta * a for a, b in zip(x, y)]
    sse = sum(r * r for r in res); sst = sum((b - my) ** 2 for b in y)
    s2 = sse / (n - 2); se_a = math.sqrt(s2 * (1 / n + mx * mx / sxx))
    return alpha, beta, alpha / se_a if se_a else float("nan"), 1 - sse / sst if sst else float("nan")

def total(r):
    v = 1.0
    for x in r: v *= 1 + x
    return v - 1

def returns(path):
    rows = list(csv.DictReader(open(path)))
    cols = [c for c in rows[0] if c not in ("date", "market")]
    mkt = [float(r["market"]) for r in rows]
    print(f"{len(rows)} days; market total {total(mkt):+.1%}")
    print(f"{'run':<16}{'total':>9}{'alpha/yr':>10}{'t':>7}{'beta':>7}{'R2':>6}")
    groups = defaultdict(list)
    for c in cols:
        y = [float(r[c]) for r in rows]; a, b, t, r2 = ols(y, mkt); tot = total(y)
        flag = "" if abs(t) >= 2 else "  alpha not significant"
        print(f"{c:<16}{tot:>+9.1%}{a * 252:>+10.1%}{t:>7.2f}{b:>7.2f}{r2:>6.2f}{flag}")
        if "_s" in c: groups[c.rsplit("_s", 1)[0]].append(tot)
    for m, v in groups.items():
        if len(v) > 1: print(f"seed spread {m}: {max(v) - min(v):.1%} over {len(v)} seeds")
        else: print(f"seed spread {m}: only 1 seed; do not rank on it")

def leaks(path):
    bad = 0
    for r in csv.DictReader(open(path)):
        d = datetime.fromisoformat(r["decision_at"]); a = datetime.fromisoformat(r["available_at"])
        if a > d: bad += 1; print(f"LEAK {r['input_id']}: available {a} after decision {d}")
    print("no leaks found" if not bad else f"{bad} leak(s)"); return 1 if bad else 0

if __name__ == "__main__":
    mode, path = sys.argv[1], sys.argv[2]
    sys.exit(returns(path) if mode == "returns" else leaks(path))
