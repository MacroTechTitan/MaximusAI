---
name: maximus-agent-cache-aware-context
description: "Manage agent-loop context under provider prefix caching: measure cache-hit rate per turn, keep history append-only, compact or prune only past break-even, trim tool output before it enters context, find silent cache breakers. Triggers: 'agent token bill', 'cache hit rate', 'context compaction', 'prompt caching broke', 'agent cost per run'."
metadata: '{"openclaw": {"pillar": "ai-engineering", "source": "maximus-scout"}}'
---

# Maximus Agent Cache-Aware Context

## Purpose

In a multi-turn agent loop almost every input token is a cache read, so the usual cost
advice (shorter prompts, prune old observations) can raise the bill. Editing the middle of a
warm prefix invalidates everything after the edit, and a shorter context can make the agent
take more turns. This skill makes context decisions with cache accounting instead of raw
token counts. Numbers and sources are in `references/cache-aware-context-2026-12.md`.

## Scope boundary

| Need | Use |
|---|---|
| Cost architecture, budgets, model routing, caching for a product feature | `maximus-ai-cost-control` |
| Context and cache decisions inside an agent loop (this skill) | `maximus-agent-cache-aware-context` |
| Comparing coding agents on your own tasks | `maximus-coding-agent-bakeoff` |
| Loop control, memory architecture, tool design | `maximus-agent-design` |
| Picking the model | `maximus-llm-model-selection` |

## Core workflow

1. **Measure before changing anything.** Log per turn: uncached input, cache-write, cache-read,
   and output tokens, plus turn count per task. Price each at the provider's actual rates.
   Flat per-token pricing misstates loop cost several-fold.
2. **Treat turn count as the main cost driver.** Studied traces show turn count explaining far
   more cost variation than observation size. A change that shortens context but adds turns can lose.
3. **Keep history append-only.** New content goes at the end. Do not rewrite, reorder, or
   summarize the middle of a warm prefix unless step 4 says it pays.
4. **Compact only past break-even.** A mid-context edit re-bills everything after it as uncached
   once, then saves the removed tokens at the cached rate on each later turn. Run
   `examples/cache_check.py breakeven` with real prices and expected remaining turns. If you
   do remove content, mark the removal and give the agent a way to retrieve it.
5. **Trim tool output before it enters context.** Compacting at ingest does not invalidate the
   cache. Agents use a minority of tool-output tokens later.
6. **Batch independent tool calls** to cut turns, then confirm the cost change, not just the step change.
7. **Keep the cached span byte-stable.** No timestamps, UUIDs, or per-request values in the
   system prompt or tools block; deterministic JSON serialization; fixed tool order. Run
   `examples/cache_check.py prefix` on consecutive logged requests.
8. **Audit the cache plumbing.** Gate caching on a capability lookup, not a model-name pattern;
   guard cache-marker placement; verify usage counters read cached tokens correctly.
9. **Evaluate end to end.** Compare cost and resolution rate per task with real cache prices,
   against a simple deterministic truncation baseline. Do not run concurrent experiments that
   share cached prefixes; they distort each other's numbers.

## Anti-patterns

- Judging a context change by token count with no cache discount applied.
- Pruning old observations every turn in a long loop.
- Putting the current time or a request ID at the top of the system prompt.
- Model-name regexes deciding whether caching is on.
- Trusting a dashboard cache-hit number without checking how the counter is computed.
- Declaring a win from fewer steps without checking total cost.

## Output

A short context-policy note per agent: measured cache-read share and cost per task, the
break-even result for any compaction rule, prefix-stability findings with file and offset,
cache-plumbing fixes, and an end-to-end before/after comparison with prices and dates stated.
