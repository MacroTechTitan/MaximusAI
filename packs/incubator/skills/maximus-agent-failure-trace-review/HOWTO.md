# HOWTO — agent failure trace review

## 1. Normalize a trace to JSONL

One object per event: `{"step": 3, "actor": "agent"|"tool"|"harness", "kind": "message"|"call"|"result"|"error"|"final", "text": "...", "ok": true}`. Most frameworks export something close; map fields once per framework.

## 2. Triage one run

```bash
python3 examples/trace_triage.py examples/sample_trace.jsonl
python3 examples/trace_triage.py run.jsonl --json > triage.json
```

The script reports: who produced the final answer, the first failed step and its relative position, repeated identical failing calls, and the share of context characters that are failed results (a stand-in for tokens). It does not find the origin step; a reviewer marks that.

## 3. Mark the three steps by hand

For each failed run, record origin, abandonment, and visibility step numbers and the contradicting evidence in a sheet. Ten runs is enough to see whether origins cluster early.

## 4. Try one control and re-run

Example: prune failed tool results older than the last two attempts before each model call, or add a belief re-check step that re-reads the file or state before acting. Re-run the same tasks and compare success. Illustrative; measure in your own setup. Pruning changes the prompt prefix, so check cache cost with maximus-agent-cache-aware-context.

## Testing note

`examples/trace_triage.py` was run on `examples/sample_trace.jsonl` on 2026-12-09; output is recorded in the reference file.
