# HOWTO: maximus-llm-trading-backtest-audit

## Recipe 1: Check a result someone sent you
Ask for: model and snapshot, test window, universe rule, per-day returns per run, input log with
availability times. Run both script modes. If any of these is missing, the verdict is
"not testable", not "probably fine".

## Recipe 2: Decompose returns
Build daily.csv with columns date, market, and one column per run named `<model>_s<seed>`:

    python examples/backtest_audit.py returns daily.csv

Look at alpha t-stats, beta, R-squared, and seed spread before total return.

## Recipe 3: Check input timing
Log every input the agent saw with its decision time and true availability time:

    python examples/backtest_audit.py leaks inputs.csv

Exit 1 means at least one input was used before it existed.

## Recipe 4: Probe model memory
Without data, ask the model for direction and size of moves for your universe over 20-day windows
in the test period. Score against actuals (rank correlation, direction hit rate versus the base
rate). Repeat for a period after the model's measured boundary. A clear gap means the test window
is contaminated for that model.

## Recipe 5: Blind versus named
Run each period twice: real tickers and dates, then aliases, day numbers, and prices rebased to 100,
with names masked in headlines. Report both.

## Testing note
`examples/backtest_audit.py` was run on 2026-12-02 against synthetic data (250 days, three agent
runs built as market beta plus noise, one trend-like column with built-in drift, and a
three-row input log with one planted leak). It flagged the agents' alpha as not significant,
reported seed spread, and caught the leak. Not run on a real backtest.
