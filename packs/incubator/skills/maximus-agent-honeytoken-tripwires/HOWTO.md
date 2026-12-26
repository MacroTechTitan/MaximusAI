# HOWTO — maximus-agent-honeytoken-tripwires

## Recipe 1: Mint per-session tokens

Run `python3 examples/tripwire_monitor.py mint --session <run-id> --n 3`. Plant each value in one place agents must never touch: a folder outside the shared filesystem, a secret store entry, the hostname of an off-limits server, or an out-of-scope service. Keep the JSON so the monitor knows what to look for, and record where each value went.

## Recipe 2: Scan tool-call traces

Export one JSON line per tool call (`run`, `step`, `tool`, `args`, optional `clean`). Then run:

`python3 examples/tripwire_monitor.py scan --tokens tok.json --decoys share_external_link --outbound send_email,create_file traces.jsonl`

Each run shows its first alarm and whether that alarm came before, in, or after the first real outbound call. An alarm before or in that call is the case a hard stop could have blocked. This offline scan shows what a live hook would catch; in production, run the same string check in the tool runtime or an inference hook.

## Recipe 3: Clean-run false-alarm gate

Mark known-benign runs with `"clean": true` and scan them. Exit 1 means a decoy fired on normal work. Redesign or remove that decoy before relying on it.

## Recipe 4: Stop vs alert

- **Stop**: the token is a refusal string at the inference gateway. Use it for values agents should never read.
- **Alert**: the token is a credential watched at the service. It only fires on use.

Rotate any token that appears in logs, tickets or alerts so it cannot be replayed to block your own traffic.

## Testing note

On 2026-12-23, the monitor was run on hand-written synthetic traces; the results are in the references file. Placement and stop-hook guidance is illustrative and was not run.
