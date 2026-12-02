# maximus-llm-trading-backtest-audit (incubating)

Checklist and script for judging whether an LLM trading-agent backtest supports a skill claim:
point-in-time inputs, measured model memory, blind and named runs, alpha versus beta, baselines,
seeds, regimes, costs. Not investment advice.

Triggers: backtest my LLM trading agent, look-ahead bias, is this alpha, AI trading bot results.

Files: `SKILL.md`, `HOWTO.md`, `examples/backtest_audit.py` (one-factor alpha/beta/R-squared,
seed spread, input-availability leak check; standard library; tested on synthetic data),
`references/llm-trading-backtest-2026-12.md` (pulled 2026-12-02).

Siblings: `maximus-markets-analysis`, `maximus-coding-agent-bakeoff`, `maximus-eval-and-test`,
`maximus-python-scientific`.
