# HOWTO: maximus-agent-cache-aware-context

## Recipe 1: Find out what the loop actually costs
Export per-turn usage (uncached input, cache write, cache read, output) for 20+ runs. Price each
bucket at current rates. Report cache-read share, cost per task, and turns per task. Compare with
the flat-price estimate to see how far off the old model was.

## Recipe 2: Decide whether a compaction rule pays
For a proposed edit, collect context length L, edit start p, tokens removed R, uncached price u,
cached price c (per 1M tokens), and median remaining turns at the point the rule fires:

    python examples/cache_check.py breakeven --L 120000 --p 30000 --R 20000 --u 2.20 --c 0.11 --remaining 25

Exit 1 means a predicted loss under this simple model. The model ignores cache-write premiums,
cache TTL expiry, and behavior changes, so confirm with Recipe 5.

## Recipe 3: Find what is breaking the prefix
Log the exact request body for consecutive turns to turn1.json, turn2.json, ... and run:

    python examples/cache_check.py prefix turn*.json

Any turn that matches less than 90% of the previous request is flagged with the divergence
context, a volatile-value hint (timestamps, UUIDs), and a hint when key order or whitespace changed.

## Recipe 4: Trim at ingest instead of pruning later
Cap or summarize tool output (search results, logs, file listings) before appending it. Keep the
full output retrievable by reference. This shortens context without invalidating the cache.

## Recipe 5: Run the comparison honestly
Run baseline and change on the same task set, sequentially or with separate cache namespaces,
several runs each. Report cost per resolved task with real cache prices, turns, and resolution
rate. Include deterministic truncation as a baseline.

## Testing note
`examples/cache_check.py` was run on 2026-12-02 against synthetic request files (identical
prefix, a timestamp inserted in the system prompt, flipped key order) and two break-even cases.
It has not been run against a production trace.
