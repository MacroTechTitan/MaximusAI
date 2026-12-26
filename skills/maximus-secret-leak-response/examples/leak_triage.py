#!/usr/bin/env python3
"""Scan a git repo's history and files for secrets; report without printing any value.

Usage: python3 leak_triage.py [REPO] [--scanner PATH]
Needs git and gitleaks or betterleaks. Standard library only. Makes no changes.
Exit: 0 nothing found, 1 findings, 2 the scan could not be trusted.
"""
import argparse, json, os, shutil, subprocess, sys


class ScanError(Exception):
    pass


def run(cmd, cwd):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, errors="replace")


def git(repo, *args):
    p = run(["git", *args], repo)
    return p.stdout.strip() if p.returncode == 0 else None


def scan(scanner, repo, mode):
    """Return [(rule, secret, path, commit)]. Reports stay in memory."""
    if "betterleaks" in os.path.basename(scanner):
        cmd = [scanner, "git", "."] if mode == "history" else [scanner, "."]
        cmd += ["-s", "--exit-code=0", "-o", "-"]
    else:
        cmd = [scanner, "git" if mode == "history" else "dir", ".",
               "--no-banner", "--exit-code", "0", "-f", "json", "-r", "-"]
    p = run(cmd, repo)
    if p.returncode != 0:
        raise ScanError(f"{mode} scan failed with exit {p.returncode}")
    try:
        data = json.loads(p.stdout or "null")
    except ValueError:
        raise ScanError(f"{mode} scan returned no readable report")
    if data is None:
        raise ScanError(f"{mode} scan returned an empty report")
    if isinstance(data, dict):
        rows = [(f["rule_id"], f["match"]["value"], f["location"]["path"],
                 f["attributes"].get("git.sha", "")) for f in data.get("findings") or []]
    else:
        rows = [(f["RuleID"], f["Secret"], f["File"], f.get("Commit", "")) for f in data]
    out = []
    for rule, secret, path, commit in rows:
        path = os.path.normpath(path)
        if path.split(os.sep)[0] != ".git":
            out.append((rule, secret, path, commit))
    return out


def triage(repo, scanner):
    root = git(repo, "rev-parse", "--show-toplevel")
    if not root:
        raise ScanError("not a git repository")
    if git(root, "rev-parse", "--is-shallow-repository") == "true":
        raise ScanError("shallow clone: run 'git fetch --unshallow' first")
    commits = int(git(root, "rev-list", "--all", "--count") or 0)
    if not commits:
        raise ScanError("no commits to scan")
    found = {}
    for mode in ("history", "files"):
        for rule, secret, path, commit in scan(scanner, root, mode):
            f = found.setdefault(secret, {"rule": rule, "history": set(), "files": set()})
            f["history" if mode == "history" else "files"].add((path, commit))
    results = []
    for f in found.values():
        shas = {c for _, c in f["history"] if c}
        pushed = any(git(root, "branch", "-r", "--contains", c) for c in shas)
        ignored = [p for p, _ in f["files"] if git(root, "check-ignore", p)]
        if pushed:
            action = "PUSHED: read the line; if the value is real, treat it as stolen and revoke now"
        elif shas:
            action = "COMMITTED, not on a known remote branch: remove before pushing, revoke if in doubt"
        elif len(ignored) == len(f["files"]):
            action = "LOCAL ONLY, ignored by git: not a leak, keep it ignored"
        else:
            action = "UNCOMMITTED and not ignored: move it out before the next commit"
        results.append({"rule": f["rule"], "action": action,
                        "history": sorted((p, c[:8]) for p, c in f["history"]),
                        "files": sorted(p for p, _ in f["files"])})
    order = ["PUSHED", "COMMITTED", "UNCOMMITTED", "LOCAL"]
    results.sort(key=lambda r: [r["action"].startswith(o) for o in order].index(True))
    return commits, results


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("repo", nargs="?", default=".")
    ap.add_argument("--scanner", help="path to gitleaks or betterleaks")
    a = ap.parse_args()
    scanner = shutil.which(a.scanner) if a.scanner else shutil.which("gitleaks") or shutil.which("betterleaks")
    try:
        if not scanner:
            raise ScanError("no scanner found: install gitleaks or betterleaks")
        commits, results = triage(a.repo, os.path.abspath(scanner))
    except (ScanError, OSError) as e:
        print(f"SCAN NOT VALID: {e}", file=sys.stderr)
        return 2
    print(f"Scanned {commits} commits plus files on disk with {os.path.basename(scanner)}.")
    print(f"{len(results)} distinct finding(s). Values are never shown.\n")
    for i, r in enumerate(results, 1):
        print(f"{i}. {r['rule']} - {r['action']}")
        for p, c in r["history"]:
            print(f"   history: {p} @ {c}")
        for p in r["files"]:
            print(f"   on disk: {p}")
    print("\nPattern matching only. Test values and placeholders get flagged too. Passwords and connection strings are often missed; search for those by hand.")
    print("'Pushed' uses the remote branches this clone knows about. Run 'git fetch --all' first.")
    return 1 if results else 0


if __name__ == "__main__":
    sys.exit(main())
