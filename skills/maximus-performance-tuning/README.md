# maximus-performance-tuning

Finds where the time goes, changes one thing, and shows whether it helped. The person sets the target and accepts the trade-offs.

**Triggers:** "this is slow", "speed this up", "profile this", "benchmark", "why does this take so long", "optimize performance".

**Files:** `SKILL.md` (procedure), `HOWTO.md` (5 recipes), `examples/compare_runs.py` (reads a hyperfine export and says faster, slower, no change, or unclear), `examples/slow_dedupe.py` (practice target), `examples/test_compare_runs.py` (self-test), `references/performance-tools-2026-12.md` (versions, results, sources).

**Needs:** Python 3.9+ and [hyperfine](https://github.com/sharkdp/hyperfine) (MIT or Apache-2.0). [py-spy](https://github.com/benfred/py-spy) (MIT) for Python profiling. Neither is bundled.

**Siblings:** maximus-debug-incident, maximus-technical-seo, maximus-ai-cost-control.

**Status:** the scripts are tested. The procedure has not been run against a no-skill baseline.
