"""Fault injection for call_ledger.py. Run: python3 test_call_ledger.py"""
import os, signal, subprocess, sys, tempfile, textwrap, threading, time, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from call_ledger import Ledger, NotExecuted, OpConflict, OutcomeUnknown

ARGS = {"to": "a@example.com"}


class T(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.d.name, "l.db")
        self.led = Ledger(self.path)
        self.sent = []

    def tearDown(self):
        self.led.db.close()
        self.d.cleanup()

    def send(self, op_id, to):
        self.sent.append(op_id)
        return "ok"

    def send_then_timeout(self, op_id, to):
        self.sent.append(op_id)
        raise TimeoutError

    def test_repeat_returns_stored_result(self):
        self.led.run("r1:1", "send", ARGS, self.send)
        again = self.led.run("r1:1", "send", ARGS, self.send)
        self.assertTrue(again["replayed"])
        self.assertEqual(len(self.sent), 1)

    def test_timeout_after_effect_is_not_replayed(self):
        for _ in range(3):
            with self.assertRaises(OutcomeUnknown):
                self.led.run("r1:1", "send", ARGS, self.send_then_timeout)
        self.assertEqual(len(self.sent), 1)
        self.assertIn("Outcome unknown", self.led.account("r1:1"))

    def test_reconcile_finds_effect(self):
        with self.assertRaises(OutcomeUnknown):
            self.led.run("r1:1", "send", ARGS, self.send_then_timeout)
        look = lambda op: ("effect", "ok") if op in self.sent else ("no_effect", None)
        self.assertEqual(self.led.reconcile("r1:1", look, 0), "COMPLETED")
        self.assertTrue(self.led.run("r1:1", "send", ARGS, self.send)["replayed"])
        self.assertEqual(len(self.sent), 1)

    def test_early_no_effect_is_not_trusted(self):
        def lost(op_id, to):
            raise TimeoutError
        with self.assertRaises(OutcomeUnknown):
            self.led.run("r1:1", "send", ARGS, lost)
        no = lambda op: ("no_effect", None)
        self.assertEqual(self.led.reconcile("r1:1", no, 60), "IN_FLIGHT")
        self.assertEqual(self.led.reconcile("r1:1", no, 0), "NOT_EXECUTED")
        self.assertFalse(self.led.run("r1:1", "send", ARGS, self.send)["replayed"])

    def test_known_failure_may_be_retried(self):
        def refused(op_id, to):
            raise NotExecuted("connection refused")
        with self.assertRaises(NotExecuted):
            self.led.run("r1:1", "send", ARGS, refused)
        self.led.run("r1:1", "send", ARGS, self.send)
        self.assertEqual(len(self.sent), 1)

    def test_op_id_reuse_with_new_args_is_refused(self):
        self.led.run("r1:1", "send", ARGS, self.send)
        with self.assertRaises(OpConflict):
            self.led.run("r1:1", "send", {"to": "b@example.com"}, self.send)

    def test_two_workers_dispatch_once(self):
        gate, hits = threading.Barrier(2), []
        def work():
            led = Ledger(self.path)
            gate.wait()
            try:
                led.run("r1:9", "send", ARGS, lambda op, to: (hits.append(op), time.sleep(.2))[0])
            except OutcomeUnknown:
                pass
            led.db.close()
        ts = [threading.Thread(target=work) for _ in range(2)]
        [t.start() for t in ts]; [t.join() for t in ts]
        self.assertEqual(len(hits), 1)

    @unittest.skipUnless(hasattr(signal, "SIGKILL"), "needs SIGKILL")
    def test_sigkill_after_effect(self):
        effect = os.path.join(self.d.name, "effect")
        code = textwrap.dedent(f"""
            import os, signal, sys
            sys.path.insert(0, {HERE!r})
            from call_ledger import Ledger
            def f(op, to):
                open({effect!r}, "a").write("x")
                os.kill(os.getpid(), signal.SIGKILL)
            Ledger({self.path!r}).run("r1:1", "send", {ARGS!r}, f)""")
        p = subprocess.run([sys.executable, "-c", code])
        self.assertEqual(p.returncode, -signal.SIGKILL)
        self.assertEqual(self.led.pending(), ["r1:1"])
        with self.assertRaises(OutcomeUnknown):
            self.led.run("r1:1", "send", ARGS, self.send)
        self.assertEqual(open(effect).read(), "x")
        self.assertEqual(self.sent, [])


if __name__ == "__main__":
    unittest.main()
