#!/usr/bin/env python3
"""Record every side-effecting tool call before it runs, and never replay one
whose outcome is unknown.

States: IN_FLIGHT -> COMPLETED | NOT_EXECUTED. A call found IN_FLIGHT after a
crash, stop, or timeout is "unknown", not "failed".

Single host, SQLite. This does not make a remote service idempotent: pass
op_id to it as its idempotency key when it accepts one.

  python3 call_ledger.py pending ledger.db     # exit 1 if anything is unresolved
"""
import hashlib, json, sqlite3, sys, time


class OutcomeUnknown(Exception):
    """The call started and nobody knows how it ended. Reconcile, do not retry."""


class NotExecuted(Exception):
    """Raise from a tool only when the call certainly had no effect."""


class OpConflict(Exception):
    """Same op_id, different tool or arguments."""


def digest(tool, args):
    body = json.dumps([tool, args], sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(body.encode()).hexdigest()


class Ledger:
    def __init__(self, path):
        self.db = sqlite3.connect(path, isolation_level=None, timeout=10)
        self.db.execute("PRAGMA synchronous=FULL")
        self.db.execute("""CREATE TABLE IF NOT EXISTS calls(
            op_id TEXT PRIMARY KEY, tool TEXT, args TEXT, digest TEXT,
            state TEXT, result TEXT, note TEXT, started REAL, ended REAL)""")

    def row(self, op_id):
        cur = self.db.execute("SELECT * FROM calls WHERE op_id=?", (op_id,))
        r = cur.fetchone()
        return dict(zip([c[0] for c in cur.description], r)) if r else None

    def _claim(self, op_id, tool, args):
        """Return a stored result, or None once this caller owns the dispatch."""
        self.db.execute("BEGIN IMMEDIATE")
        try:
            r = self.row(op_id)
            if r and r["digest"] != digest(tool, args):
                raise OpConflict(f"{op_id} was already used for a different call")
            if r and r["state"] == "COMPLETED":
                return r
            if r and r["state"] == "IN_FLIGHT":
                raise OutcomeUnknown(self.account(op_id))
            self.db.execute("INSERT OR REPLACE INTO calls VALUES(?,?,?,?,?,?,?,?,?)",
                            (op_id, tool, json.dumps(args), digest(tool, args),
                             "IN_FLIGHT", None, None, time.time(), None))
            return None
        finally:
            self.db.execute("COMMIT")

    def _close(self, op_id, state, result=None, note=None):
        self.db.execute("UPDATE calls SET state=?,result=?,note=?,ended=? WHERE op_id=?",
                        (state, json.dumps(result), note, time.time(), op_id))

    def run(self, op_id, tool, args, fn):
        """op_id comes from the runtime (run id + step), never from the model."""
        done = self._claim(op_id, tool, args)
        if done:
            return {"replayed": True, "result": json.loads(done["result"])}
        try:
            result = fn(op_id, **args)
        except NotExecuted as e:
            self._close(op_id, "NOT_EXECUTED", note=str(e))
            raise
        except BaseException as e:            # timeout, Ctrl-C, lost connection
            self.db.execute("UPDATE calls SET note=? WHERE op_id=?",
                            (type(e).__name__, op_id))
            raise OutcomeUnknown(self.account(op_id)) from e
        self._close(op_id, "COMPLETED", result)
        return {"replayed": False, "result": result}

    def reconcile(self, op_id, lookup, settle_s):
        """lookup(op_id) -> ("effect", result) | ("no_effect", None) | ("unknown", None)

        "No effect" is trusted only after settle_s, because a request that is
        still running remotely looks the same as one that never arrived.
        """
        r = self.row(op_id)
        if r is None or r["state"] != "IN_FLIGHT":
            return r["state"] if r else "NEVER_STARTED"
        verdict, result = lookup(op_id)
        if verdict == "effect":
            self._close(op_id, "COMPLETED", result, "reconciled")
        elif verdict == "no_effect" and time.time() - r["started"] >= settle_s:
            self._close(op_id, "NOT_EXECUTED", note="reconciled")
        return self.row(op_id)["state"]

    def account(self, op_id):
        """What to put in the tool result the model reads."""
        r = self.row(op_id)
        if r is None:
            return "This call did not run."
        if r["state"] == "COMPLETED":
            return f"Completed. Result: {r['result']}"
        if r["state"] == "NOT_EXECUTED":
            return "This call had no effect. It is safe to run it again."
        return (f"Outcome unknown: {r['tool']} ({op_id}) started, but its result was "
                "not recorded. It may have taken effect in full, in part, or not at "
                "all, and may still be running. Check whether it took effect before "
                "running it again. If it may still be running, wait for it or stop it.")

    def pending(self):
        return [r[0] for r in self.db.execute(
            "SELECT op_id FROM calls WHERE state='IN_FLIGHT' ORDER BY started")]


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] != "pending":
        sys.exit(__doc__)
    led = Ledger(sys.argv[2])
    ids = led.pending()
    for i in ids:
        print(led.account(i))
    print(f"{len(ids)} unresolved")
    sys.exit(1 if ids else 0)
