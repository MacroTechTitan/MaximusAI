#!/usr/bin/env python3
"""Self-test for next_test.py. Run: python3 test_next_test.py"""
import copy
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = json.load(open(os.path.join(HERE, "checkout_drop.json"), encoding="utf-8"))
OLD = "drop is present on visitors still served the old page"
RATE = "decline rate rose in the provider dashboard"
CHAT = "users complain about the new page"


def run(d):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(d, f)
    try:
        r = subprocess.run([sys.executable, os.path.join(HERE, "next_test.py"), f.name, "--json"],
                           capture_output=True, text=True)
    finally:
        os.unlink(f.name)
    return r.returncode, json.loads(r.stdout) if r.returncode == 0 else r.stderr


def with_(**kw):
    d = copy.deepcopy(BASE)
    d.update(kw)
    return d


rc, o = run(BASE)
assert rc == 0 and o["leader"].startswith("new checkout page") and not o["stop"]
assert o["next"][0]["test"] == OLD and o["next"][0]["can_sink_leader"]
assert o["next"][-1]["test"] == CHAT and any(CHAT in w for w in o["warnings"])

rc, o = run(with_(results=[[OLD, "yes"], [RATE, "yes"]]))
assert o["leader"].startswith("payment provider"), o  # the favorite was overturned
rc, o = run(with_(results=[[OLD, "no"]]))
assert o["stop"] and o["leader"].startswith("new checkout page"), o

weak = with_(tests={CHAT: BASE["tests"][CHAT]}, stop_at=0.5)
rc, o = run(weak)
assert not o["stop"] and any("without surviving" in w for w in o["warnings"]), o
weak["stop_at"] = 0.9
rc, o = run(weak)
assert any("could sink the leader" in w for w in o["warnings"]), o

for bad in (with_(results=[[OLD, "yes"], [OLD, "yes"]]), with_(results=[["nope", "yes"]]),
            with_(hypotheses={"only one": 1}), with_(tests={"t": {"p_yes": {"x": 1}}})):
    assert run(bad)[0] == 2, bad
print("ok")
