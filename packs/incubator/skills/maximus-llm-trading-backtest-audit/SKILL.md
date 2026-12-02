---
name: maximus-llm-trading-backtest-audit
description: "Audit a backtest of an LLM trading agent before trusting its returns: point-in-time inputs and memory, measured model knowledge boundary, blind and named runs, factor alpha versus beta, simple-rule and random-pick baselines, several seeds, costs, regimes. Triggers: 'backtest my LLM trading agent', 'look-ahead bias', 'is this alpha'."
metadata: '{"openclaw": {"pillar": "research", "source": "maximus-scout"}}'
---

# Maximus LLM Trading Backtest Audit

## Purpose

LLM trading agents are easy to backtest and hard to backtest honestly. The model may remember
the test period, retrieval or memory can leak later information, and one good run looks like
skill when it is market exposure or seed luck. This skill is a checklist and a small script for
deciding whether a reported result supports a skill claim. It is not investment advice and does
not approve live trading. Numbers and sources: `references/llm-trading-backtest-2026-12.md`.

## Scope boundary

| Need | Use |
|---|---|
| Weekly macro and markets write-up | `maximus-markets-analysis` |
| Comparing coding agents on your own tasks | `maximus-coding-agent-bakeoff` |
| General eval and test design | `maximus-eval-and-test` |
| Reproducible research pipelines | `maximus-python-scientific` |
| Validity of an LLM trading-agent backtest (this skill) | `maximus-llm-trading-backtest-audit` |

## Core workflow

1. **Write the protocol first.** Universe, mandate, capital, horizon, benchmark, primary score,
   and what may be tuned, dated before the final test window is run.
2. **Gate every input by availability time.** News by publication time, financials as first
   released, memory by write time. Event dates are not availability dates. Orders fill after the
   signal under a stated convention. Run `examples/backtest_audit.py leaks` on the input log.
3. **Check leaks on decision days.** Truncation or replay checks at fixed calendar points can miss
   one-day leaks; cut on the days the agent actually decides.
4. **Measure the model's knowledge boundary.** Vendor cutoffs, the model saying "I don't know",
   and "answer as of date X" prompts are not safeguards. Probe recall of dated facts in the
   domain, prefer test windows after the measured boundary, and run blind (masked names, dates,
   rebased prices) and named versions.
5. **Fix the universe without hindsight.** No "today's large caps" or "stocks with news all
   period" filters; use historical membership or a pre-window fixed set and say so.
6. **Decompose returns.** Report alpha with t-stat, beta, and R-squared against market (and
   style factors if available) next to every return. Run `examples/backtest_audit.py returns`.
7. **Compare to dumb baselines.** Buy-and-hold index, equal weight, a trend rule, and random
   picks from the same sector on the same day.
8. **Run several seeds and regimes.** At least three complete runs per configuration and at
   least two market regimes, reported separately. Do not rank models on one seed.
9. **Log the search.** Every prompt, memory setting, and model tried. Selecting the best
   configuration on the test window needs a holdout or a selection-adjusted statistic.
10. **Price the trades.** Commission plus spread, impact, or financing; compute cost too.

## Anti-patterns

- Backtesting inside the model's training window and calling the result out-of-sample.
- Trusting a "pretend it is 2022" instruction to hide what the model knows.
- Headline cumulative return with no beta, no baseline, one seed.
- Retrieval keyed on event date, or memory summaries written after the trade.
- Adding a "sell on bad news" rule because it sounds protective, without testing it.
- Moving from backtest to live money without a paper-trading period and an explicit approval.

## Output

An audit note: protocol and deviations, input-availability and leak-check results, measured
knowledge boundary per model, blind versus named results, per-run alpha/beta/R-squared,
baseline and random-pick comparisons, seed and regime dispersion, cost assumptions, and a
one-line verdict: skill claim supported, not supported, or not testable with this data.
