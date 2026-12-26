#!/usr/bin/env python3
"""Run every bundled test_*.py under a skill's examples/ folder with pytest.

  python3 scripts/run_skill_examples.py

Each test file runs from its own folder. "No tests collected" (pytest exit 5)
counts as a pass: some examples are deliberately weak sample projects.
"""
import glob
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sorted(
    glob.glob(os.path.join(ROOT, "skills/*/examples/**/test_*.py"), recursive=True)
    + glob.glob(os.path.join(ROOT, "packs/**/examples/**/test_*.py"), recursive=True)
)
failed = []
for f in files:
    rel = os.path.relpath(f, ROOT)
    print(f"== {rel}", flush=True)
    r = subprocess.run([sys.executable, "-m", "pytest", "-q", os.path.basename(f)], cwd=os.path.dirname(f))
    if r.returncode not in (0, 5):
        failed.append(rel)
if failed:
    sys.exit(f"{len(failed)} example test file(s) failed: {', '.join(failed)}")
print(f"ok: {len(files)} example test file(s)")
