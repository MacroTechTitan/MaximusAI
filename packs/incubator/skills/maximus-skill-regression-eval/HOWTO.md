# HOWTO — maximus-skill-regression-eval

## Recipe 1: Before you edit a skill

1. Snapshot it: `cp -r skills/my-skill /tmp/my-skill-v1`.
2. Run the case set against the snapshot. That is the baseline arm.
3. Edit, run the same cases against the new version (candidate arm), same model, files, and permissions.
4. Export one JSONL row per run and run `python3 examples/compare_skill_runs.py runs.jsonl`.

## Recipe 2: A new model or harness ships

1. Keep the skill fixed. Run the suite on the current model (baseline) and the new one (candidate), labelling each row with its `model`.
2. Where the new model fails, change the skill, then re-run both models until they agree.
3. Do not switch production until every supported model passes the gate.

## Recipe 3: Writing a case set from scratch

- Three or more should-trigger prompts, three near misses that belong to a sibling skill, one ambiguous prompt.
- Ten to twenty quality prompts from real sessions, with realistic paths and files, plus one malformed input.
- Per case: one outcome check and one process check (tool called, tool not called, tool order, argument match, clean state).
- Expected values come from fixtures or a script, never from a model run.

## Recipe 4: Claude Code plugins

For a skill shipped in a Claude Code plugin, `claude plugin eval` runs each case in an isolated session with and without the plugin, supports `regex`, `tool_used`, `tool_order`, `file_exists`, `llm`, and `baseline` graders, repeats runs (three by default), and exits non-zero below a threshold so CI can gate on it. Check the docs linked in `references/` before relying on flag names. Each run is a real model call that is billed.

## Recipe 5: Codex, Cursor, and other harnesses

Store cases as `evals/evals.json` (Agent Skills format: `id`, `prompt`, `expected_output`, `files`, `assertions`). Run each case in a fresh session per arm. Promptfoo's skill guide shows a `skill-used` assertion for checking routing. Record runs in the JSONL format the example script reads.

## Testing note

`examples/compare_skill_runs.py` was run on 2026-12-16 against `examples/sample_runs.jsonl` and two edge inputs; results are in the references file. The harness commands in recipes 4 and 5 are illustrative and were not run here.
