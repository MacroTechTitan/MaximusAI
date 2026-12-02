#!/usr/bin/env python3
"""Two checks for agent loops that rely on provider prefix caching. Standard library only.

1) prefix: compare consecutive request payloads (JSON files, one per turn, in order) and report
   where each stops matching the previous one. Provider prefix caches match from the start, so an
   early divergence means most of the next request is billed as uncached input. Detects reordered
   blocks, volatile values (timestamps, UUIDs), and unsorted keys.
   Usage: python cache_check.py prefix turn1.json turn2.json ...

2) breakeven: simple model of deleting or summarizing a block in the middle of a cached context.
   Before the edit, later turns read L cached tokens per turn. After removing R tokens that start at
   position p, the next turn re-sends the L-p-R tokens after the edit as uncached input once, then
   every later turn reads L-R cached tokens. Break-even turns = (L-p-R) * (u - c) / (R * c), where
   u = uncached input price and c = cached-read price per token. Ignores cache-write premiums,
   TTL expiry, and changes in agent behavior, which the sources show can dominate.
   Usage: python cache_check.py breakeven --L 120000 --p 30000 --R 20000 --u 2.20 --c 0.11 [--remaining 25]
"""
import argparse, json, re, sys

VOLATILE = re.compile(r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", re.I)

def canonical(path):
    raw = open(path).read()
    obj = json.loads(raw)
    return raw, json.dumps(obj, sort_keys=True, separators=(",", ":"))

def common_prefix(a, b):
    n = min(len(a), len(b)); i = 0
    while i < n and a[i] == b[i]: i += 1
    return i

def prefix(files):
    prev = None; bad = 0
    for f in files:
        raw, canon = canonical(f)
        if prev:
            praw, pcanon = prev
            k = common_prefix(praw, raw); kc = common_prefix(pcanon, canon)
            share = k / max(1, len(praw))
            msg = f"{f}: matches previous request for {k} of {len(praw)} chars ({share:.0%})"
            if share < 0.9:
                bad += 1; msg += "  <- early divergence"
                if kc > k + 0.1 * len(praw): msg += "; canonical JSON matches further, so key order or whitespace changed: serialize deterministically"
                win = raw[max(0, k - 40):k + 60]
                if VOLATILE.search(win): msg += f"; volatile value near divergence: {VOLATILE.search(win).group(0)}"
                print(msg); print(f"    context: ...{win!r}...")
            else:
                print(msg)
        prev = (raw, canon)
    return 1 if bad else 0

def breakeven(L, p, R, u, c, remaining=None):
    if R <= 0 or c <= 0 or p + R > L: print("need 0 < R, c > 0, p + R <= L"); return 2
    penalty = (L - p - R) * (u - c); saving = R * c; turns = penalty / saving
    print(f"one-time penalty ${penalty / 1e6:.4f}; saving per later turn ${saving / 1e6:.4f}; break-even after {turns:.1f} turns")
    if remaining is not None:
        net = (saving * remaining - penalty) / 1e6
        print(f"with {remaining} turns left: net {'saving' if net > 0 else 'LOSS'} ${abs(net):.4f}")
        return 0 if net > 0 else 1
    return 0

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "prefix": sys.exit(prefix(sys.argv[2:]))
    ap = argparse.ArgumentParser(); ap.add_argument("mode", choices=["breakeven"])
    for k in ("L", "p", "R"): ap.add_argument(f"--{k}", type=int, required=True)
    ap.add_argument("--u", type=float, required=True, help="uncached input $ per 1M tokens")
    ap.add_argument("--c", type=float, required=True, help="cached read $ per 1M tokens")
    ap.add_argument("--remaining", type=int)
    a = ap.parse_args(); sys.exit(breakeven(a.L, a.p, a.R, a.u, a.c, a.remaining))
