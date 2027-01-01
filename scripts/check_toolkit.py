#!/usr/bin/env python3
"""Validate toolkit registries in config/toolkit/*.json.

Offline checks (default, run in CI):
  - required fields present, ids unique, repo is owner/name,
  - commit is a full 40-char SHA, kind and status are known values.

  python3 scripts/check_toolkit.py

Drift check (needs network and git; run by hand before a review):
  - reports entries whose upstream HEAD moved past the pinned commit.

  python3 scripts/check_toolkit.py --drift
"""
import glob
import json
import re
import subprocess
import sys

REQUIRED = ["id", "name", "repo", "commit", "license", "kind", "stage", "what",
            "install", "needs", "single_line_frontmatter", "status", "notes"]
KINDS = {"skill", "mcp", "app", "catalog"}
STATUSES = {"listed", "in-use", "retired"}
SHA = re.compile(r"^[0-9a-f]{40}$")
REPO = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")


def check(path):
    errors = []
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    seen = set()
    for i, e in enumerate(data.get("entries", [])):
        where = f"{path} entry {i} ({e.get('id', '?')})"
        for key in REQUIRED:
            if key not in e:
                errors.append(f"{where}: missing '{key}'")
        if e.get("id") in seen:
            errors.append(f"{where}: duplicate id")
        seen.add(e.get("id"))
        if "repo" in e and not REPO.match(e["repo"]):
            errors.append(f"{where}: repo must be owner/name")
        if "commit" in e and not SHA.match(e["commit"]):
            errors.append(f"{where}: commit must be a full 40-char SHA")
        if e.get("kind") not in KINDS:
            errors.append(f"{where}: kind must be one of {sorted(KINDS)}")
        if e.get("status") not in STATUSES:
            errors.append(f"{where}: status must be one of {sorted(STATUSES)}")
        if not isinstance(e.get("install"), dict) or not e.get("install"):
            errors.append(f"{where}: install must be a non-empty object")
    if not data.get("entries"):
        errors.append(f"{path}: no entries")
    return data, errors


def drift(data):
    moved = 0
    for e in data["entries"]:
        url = f"https://github.com/{e['repo']}"
        try:
            out = subprocess.run(["git", "ls-remote", url, "HEAD"], capture_output=True,
                                 text=True, timeout=30, check=True).stdout.split()
        except (subprocess.SubprocessError, OSError) as exc:
            print(f"  {e['id']}: could not reach {url} ({exc})")
            continue
        head = out[0] if out else ""
        if head != e["commit"]:
            moved += 1
            print(f"  {e['id']}: upstream moved {e['commit'][:7]} -> {head[:7]}; review before bumping")
    return moved


def main():
    files = sorted(glob.glob("config/toolkit/*.json"))
    if not files:
        print("no toolkit files")
        return 0
    failed = False
    for path in files:
        data, errors = check(path)
        print(f"{path}: {len(data.get('entries', []))} entries, {len(errors)} problems")
        for err in errors:
            print(f"  {err}")
        failed = failed or bool(errors)
        if "--drift" in sys.argv and not errors:
            drift(data)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
