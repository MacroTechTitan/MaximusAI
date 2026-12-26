#!/usr/bin/env python3
"""Check every SKILL.md frontmatter. Exit 1 on any failure.

  python3 scripts/check_skills.py            check all skills
  python3 scripts/check_skills.py PATH...    check only these skill folders

A SKILL.md fails when its frontmatter:
  - is missing or does not parse as YAML
  - lacks a non-empty `name` or `description`
  - spreads a key over more than one line (OpenClaw's parser needs single-line keys)
  - has a `name` that differs from its folder name
"""
import glob
import os
import re
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = re.compile(r"^[A-Za-z0-9_-]+:")


def all_skills():
    files = glob.glob(os.path.join(ROOT, "skills/*/SKILL.md"))
    files += glob.glob(os.path.join(ROOT, "packs/**/SKILL.md"), recursive=True)
    return sorted(f for f in files if not os.path.basename(os.path.dirname(f)).startswith("_"))


def check(path):
    rel = os.path.relpath(path, ROOT)
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---\n"):
        return [f"{rel}: no frontmatter (file must start with ---)"]
    end = text.find("\n---", 4)
    if end == -1:
        return [f"{rel}: frontmatter is not closed with ---"]
    block = text[4:end]
    errs = []
    for n, line in enumerate(block.splitlines(), start=2):
        if line.strip() and not KEY.match(line):
            errs.append(f"{rel}:{n}: multi-line key (continuation line): {line.strip()[:60]}")
    try:
        data = yaml.safe_load(block)
    except yaml.YAMLError as e:
        return errs + [f"{rel}: frontmatter is not valid YAML: {str(e).splitlines()[0]}"]
    if not isinstance(data, dict):
        return errs + [f"{rel}: frontmatter is not a key: value mapping"]
    for key in ("name", "description"):
        v = data.get(key)
        if not isinstance(v, str) or not v.strip():
            errs.append(f"{rel}: missing or empty `{key}`")
    folder = os.path.basename(os.path.dirname(path))
    if isinstance(data.get("name"), str) and data["name"].strip() != folder:
        errs.append(f"{rel}: name `{data['name']}` differs from folder `{folder}`")
    return errs


def main():
    args = sys.argv[1:]
    paths = [os.path.join(os.path.abspath(a), "SKILL.md") for a in args] if args else all_skills()
    errs = []
    for p in paths:
        if not os.path.isfile(p):
            errs.append(f"{os.path.relpath(p, ROOT)}: not found")
            continue
        errs += check(p)
    for e in errs:
        print(e)
    if errs:
        sys.exit(f"{len(errs)} problem(s) in {len(paths)} SKILL.md file(s)")
    print(f"ok: {len(paths)} SKILL.md file(s)")


if __name__ == "__main__":
    main()
