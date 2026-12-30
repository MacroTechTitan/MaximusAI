# Interrupted agent calls — facts and sources (pulled 2026-12-30)

| Fact | Source |
|---|---|
| HarnessCheck (29 Dec 2026): 15 coding harnesses (16 versions) misreported interrupted calls in 144 of 226 scored positions: 78 stated something unknown, 33 withheld something known, 33 left the effect unstated. By cause: user stops 56/61, crashes 29/30, remote MCP 26/28 | https://arxiv.org/html/2612.46686v1 |
| Same paper: corrected wording cut repeats from 203/315 to 11/314 across five harnesses. Runs that read state first repeated 0/92 times, against 56/58 for runs that did not. A CLAUDE.md rule alone cut repeats only from 15/15 to 6/15 | https://arxiv.org/html/2612.46686v1 |
| Same paper, remote calls still in flight: honest wording without a status tool still gave 21/29 repeats; with a queryable status tool, 0/15. Limits: simulated services, personal agents excluded, replication package not yet public | https://arxiv.org/html/2612.46686v1 |
| Retry-safety study (six configurations, 6,840 main runs, deterministic mock): unsafe fault runs were 0–7% with a record lookup and 10–70% with only an aggregate. In 110 of 111 idempotency-key misuses the key was added only on the retry, and all 111 duplicated. 422 of 442 runs that duplicated reported success. The authors recommend that the harness attach the key on the first call | https://arxiv.org/pdf/2612.22975 |
| "Idempotency is not recovery" (Nov 2026): reserve, mark in flight, dispatch, save evidence, complete; then reconcile to effect, non-effect, or unknown. Repeated effects were 0/200 with the full design against 117/200 for each simpler baseline. Throughput on Linux fell to 41.94 from 318.81 ops/s. Single host, SQLite target | https://arxiv.org/html/2611.23353v1 |
| Recovery harm: 30 of 143 confirmed partial executions led to harmful recovery; 10 of those 30 were deletions or wrong changes, not duplicates. Content-derived keys would match 96 of 113 duplicated writes, but also about 250 required writes | https://ar5iv.labs.arxiv.org/html/2611.31554 |
| Open OpenClaw issue (16 Dec 2026): a watchdog aborts a turn and retries about 8 s later; tools run twice while the old process keeps running | https://github.com/openclaw/openclaw/issues/225369 |
| Open smolagents issue (21 Dec 2026): when one parallel call raises, the calls that did run are lost from memory | https://github.com/huggingface/smolagents/issues/3566 |
| Scout run 2026-12-30: `test_call_ledger.py` passed 8 of 8 tests with Python's standard library | local run |

Volatile: harness versions, issue status, and all rates. The rates come from mocks and simulated services, so measure your own harness.
