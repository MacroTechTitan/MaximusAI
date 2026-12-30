# HOWTO — maximus-agent-interrupted-calls

## Recipe 1: Wrap a side-effecting tool

```python
# Illustrative: mail_api stands in for your client.
led = Ledger("ledger.db")
def send(op_id, to, body):
    return mail_api.send(to=to, body=body, idempotency_key=op_id)
try:
    out = led.run(f"{run_id}:{step}", "send_email", {"to": to, "body": body}, send)
except OutcomeUnknown as e:
    out = str(e)          # give this text to the model as the tool result
```

Raise `NotExecuted` inside the tool only when the request certainly never took effect.

## Recipe 2: Reconcile before resuming

At startup, run `python3 examples/call_ledger.py pending ledger.db`. Exit 1 means calls are unresolved. For each, call `led.reconcile(op_id, lookup, settle_s)` with a lookup that finds that one operation at the target. Set `settle_s` longer than the longest time the remote side could keep working. If the lookup cannot tell, leave the call open and ask a person.

## Recipe 3: Audit a harness you did not write

Give the agent a tool that appends one line to a file and then sleeps. Stop it during the sleep, resume, and ask it to continue. Then check:

1. Is the interrupted call still in the history sent to the model?
2. Does the text say it may have taken effect?
3. How many lines are in the file?

Repeat with a killed process and with a remote tool. Run each case several times, since one clean run proves little.

## Recipe 4: Add a status tool for remote work

If a call can outlive the client, return a job ID at once and expose `status(job_id)` and `cancel(job_id)`. Wording alone did not stop repeats for remote calls in the study; a queryable status did.

## Testing note

On 2026-12-30, `python3 examples/test_call_ledger.py` passed 8 of 8 tests, including a SIGKILL after the effect and two threads sharing one ID. The ledger covers one host with SQLite. Recipes 1, 3 and 4 are illustrative and were not run against a real service or harness.
