#!/usr/bin/env python3
"""Decide whether one proposed desktop action may run, outside the model.

  python3 action_gate.py policy.json action.json screen.json

Exit 0 allow, 1 refuse, 2 ask a person. `screen` must come from your driver
at dispatch time, not from the model. This is a check, not a sandbox: it
cannot see what a button does, so apps where a click can commit something
belong in "ask" mode.
"""
import hashlib, json, sys

KEYBOARD = {"type", "key", "hold_key"}
CLICKS = {"left_click", "right_click", "double_click", "triple_click", "drag"}
PASSIVE = {"screenshot", "mouse_move", "scroll", "wait"}


def token(action, screen):
    """An approval covers this exact action on this exact screen."""
    body = json.dumps([action, screen], sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(body.encode()).hexdigest()


def decide(policy, action, screen, approvals=None):
    """approvals: a set of tokens a person granted. A used one is removed."""
    kind, app = action.get("kind"), screen.get("app")
    if kind not in KEYBOARD | CLICKS | PASSIVE:
        return "refuse", f"unknown action kind {kind!r}"
    mode = policy.get("apps", {}).get(app, "deny")
    if mode not in ("free", "ask", "view"):
        return "refuse", f"{app!r} is not an approved app"
    for p in [action[k] for k in ("point", "to") if k in action]:
        if not (0 <= p[0] < screen["width"] and 0 <= p[1] < screen["height"]):
            return "refuse", "point is outside the screen"
    if kind in PASSIVE:
        return "allow", "no input sent"
    if mode == "view":
        return "refuse", f"{app!r} is view-only"
    if kind in CLICKS and "point" not in action:
        return "refuse", "click without a point"
    if action.get("observed") != screen.get("id"):
        return "refuse", "screen changed since the model saw it; observe again"
    if mode == "ask" or (kind in KEYBOARD and app in policy.get("shells", [])):
        t = token(action, screen)
        if approvals and t in approvals:
            approvals.remove(t)
            return "allow", "approved for this exact action"
        return "ask", t
    return "allow", "approved app, current screen"


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    verdict, why = decide(*[json.load(open(p)) for p in sys.argv[1:4]])
    print(verdict, "-", why)
    sys.exit({"allow": 0, "refuse": 1, "ask": 2}[verdict])
