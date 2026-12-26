"""Self-test with synthetic timings and both hyperfine file formats."""
import json, os, random, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from compare_runs import compare, times

r = random.Random(7)
noisy = lambda mean, sd, n=30: [max(0.001, r.gauss(mean, sd)) for _ in range(n)]
base = noisy(1.0, 0.02)
assert compare(base, noisy(0.5, 0.02))[3] == "FASTER"
assert compare(base, noisy(1.5, 0.02))[3] == "SLOWER"
assert compare(base, noisy(1.0, 0.02))[3] == "NO MEANINGFUL CHANGE"
assert compare(noisy(1.0, 0.4, 12), noisy(0.95, 0.4, 12))[3].startswith("UNCLEAR")
assert compare(base[:3], base[:3])[3].startswith("TOO FEW")
assert times({"times": [1.0]}) == times({"measurements": [{"time_wall_clock": {"value": 1.0}}]})


def run(payload):
    with tempfile.NamedTemporaryFile("w", suffix=".json") as f:
        f.write(payload); f.flush()
        return subprocess.run([sys.executable, os.path.join(HERE, "compare_runs.py"), f.name],
                              capture_output=True).returncode


doc = lambda *t: json.dumps({"results": [{"command": str(i), "times": x} for i, x in enumerate(t)]})
assert run(doc(base, noisy(0.5, 0.02))) == 0
assert run(doc(base, base)) == 1
assert run(doc(base)) == 2
assert run("not json") == 2
print("ok")
