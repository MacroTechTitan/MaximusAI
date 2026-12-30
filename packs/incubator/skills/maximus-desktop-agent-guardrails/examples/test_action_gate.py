"""Run: python3 test_action_gate.py"""
import json, os, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from action_gate import decide

POLICY = json.load(open(os.path.join(HERE, "policy.json")))


def screen(app, id="s1"):
    return {"app": app, "id": id, "width": 1000, "height": 800}


def click(**kw):
    return {"kind": "left_click", "point": [10, 10], "observed": "s1", **kw}


class T(unittest.TestCase):
    def v(self, action, scr, approvals=None, policy=POLICY):
        return decide(policy, action, scr, approvals)[0]

    def test_free_app(self):
        self.assertEqual(self.v(click(), screen("Calculator")), "allow")

    def test_unlisted_app_refused_even_for_screenshot(self):
        self.assertEqual(self.v(click(), screen("Bank")), "refuse")
        self.assertEqual(self.v({"kind": "screenshot"}, screen("Bank")), "refuse")

    def test_view_only(self):
        self.assertEqual(self.v({"kind": "scroll"}, screen("Notes")), "allow")
        self.assertEqual(self.v(click(), screen("Notes")), "refuse")

    def test_stale_screen(self):
        self.assertEqual(self.v(click(), screen("Calculator", "s2")), "refuse")
        a = click(); del a["observed"]
        self.assertEqual(self.v(a, screen("Calculator")), "refuse")

    def test_bad_input(self):
        self.assertEqual(self.v(click(point=[1000, 10]), screen("Calculator")), "refuse")
        self.assertEqual(self.v(click(kind="drag", to=[-1, 5]), screen("Calculator")), "refuse")
        self.assertEqual(self.v({"kind": "left_click", "observed": "s1"}, screen("Calculator")), "refuse")
        self.assertEqual(self.v({"kind": "exec"}, screen("Calculator")), "refuse")

    def test_approval_is_exact_and_single_use(self):
        verdict, tok = decide(POLICY, click(), screen("Mail"))
        self.assertEqual(verdict, "ask")
        ok = {tok}
        self.assertEqual(self.v(click(point=[11, 10]), screen("Mail"), ok), "ask")
        self.assertEqual(self.v(click(), screen("Mail"), ok), "allow")
        self.assertEqual(self.v(click(), screen("Mail"), ok), "ask")

    def test_approval_dies_with_the_screen(self):
        _, tok = decide(POLICY, click(), screen("Mail"))
        self.assertEqual(self.v(click(), screen("Mail", "s2"), {tok}), "refuse")

    def test_shell_typing_asks_even_if_app_is_free(self):
        p = {"apps": {"Terminal": "free"}, "shells": ["Terminal"]}
        a = {"kind": "type", "text": "ls", "observed": "s1"}
        self.assertEqual(self.v(a, screen("Terminal"), policy=p), "ask")


if __name__ == "__main__":
    unittest.main()
