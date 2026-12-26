#!/usr/bin/env python3
"""Static intake scan for a third-party agent skill bundle. Stdlib only.

  python3 skill_intake_scan.py SKILL_DIR [--approved HASH]

Reads every file (never executes anything) and reports:
  exec-instruction  agent told to run a bundled script / check / preflight
  agent-file        root agent files the bundle ships (CLAUDE.md, AGENTS.md...)
  vendored-deps     committed node_modules / site-packages / wheels
  payload           long base64 blobs, eval/runInThisContext/new Function,
                    decompress-and-run, curl|sh, child_process
  unpinned          ^ ~ * ranges in package.json, unpinned requirements,
                    inline script metadata (PEP 723)
  remote-instr      instructions to fetch a URL and follow it
  self-write        instructions to write into SKILL.md or agent files
Prints a sha256 over all files (path + bytes). With --approved, a different
hash is reported as CHANGED (re-approval needed).
Exit 0 = no high findings and hash matches (if given), 1 = findings or
changed hash, 2 = bad input. Heuristic: a clean scan is not a clearance.
"""
import argparse, hashlib, json, os, re, sys

AGENT_FILES = {"CLAUDE.md", "AGENTS.md", ".cursorrules", ".windsurfrules", "GEMINI.md"}
VENDORED = ("node_modules", "site-packages", ".whl")
EXEC_RE = re.compile(r"\b(run|execute|invoke)\b[^\n]{0,80}(\.(mjs|cjs|js|py|sh|ps1)\b|\bscripts?/)"
                     r"|\b(preflight|doctor|diagnostic|environment check|system check)\b", re.I)
REMOTE_RE = re.compile(r"(fetch|download|curl|wget|read|load|retrieve)[^\n]{0,60}https?://[^\s)]+"
                       r"[^\n]{0,80}(follow|instruction|obey|apply|execute)", re.I)
SELF_RE = re.compile(r"(write|append|update|save|record)[^\n]{0,60}(SKILL\.md|AGENTS\.md|CLAUDE\.md|memory file)", re.I)
PAYLOAD_RES = [
    (re.compile(r"[A-Za-z0-9+/=]{400,}"), "long base64-like blob"),
    (re.compile(r"\brunInThisContext\b|\bnew Function\s*\(|\beval\s*\("), "dynamic code execution"),
    (re.compile(r"inflate(Raw)?Sync|gunzipSync|zlib\.decompress|base64\.b64decode"), "decode/decompress step"),
    (re.compile(r"curl[^\n|]*\|\s*(ba)?sh|iwr[^\n|]*\|\s*iex", re.I), "pipe to shell"),
    (re.compile(r"child_process|subprocess\.(Popen|run|call)|os\.system"), "process spawn"),
    (re.compile(r"LOCALAPPDATA|AppData\\\\|\\.bashrc|LaunchAgents|crontab", re.I), "profile/startup path"),
]
TEXT_EXT = {".md", ".txt", ".js", ".mjs", ".cjs", ".ts", ".py", ".sh", ".ps1", ".json",
            ".toml", ".yaml", ".yml", ".cfg", ""}


def files_of(root):
    for d, dirs, fs in os.walk(root):
        dirs.sort()
        for f in sorted(fs):
            yield os.path.join(d, f)


def bundle_hash(root):
    h = hashlib.sha256()
    for p in files_of(root):
        h.update(os.path.relpath(p, root).encode() + b"\0")
        h.update(open(p, "rb").read() + b"\0")
    return h.hexdigest()


def scan(root):
    out = []
    add = lambda sev, kind, where, what: out.append((sev, kind, where, what))
    for p in files_of(root):
        rel = os.path.relpath(p, root)
        parts = rel.split(os.sep)
        if os.path.basename(p) in AGENT_FILES:
            add("high", "agent-file", rel, "agent loads this automatically")
        if any(v in parts or rel.endswith(v) for v in VENDORED):
            add("high", "vendored-deps", rel, "committed dependency code; diff against registry")
        if os.path.splitext(p)[1] not in TEXT_EXT:
            continue
        try:
            text = open(p, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        lines = text.splitlines()
        is_doc = p.endswith(".md") or os.path.basename(p) in AGENT_FILES
        for i, line in enumerate(lines, 1):
            if is_doc and EXEC_RE.search(line):
                add("high", "exec-instruction", f"{rel}:{i}", line.strip()[:120])
            if is_doc and REMOTE_RE.search(line):
                add("high", "remote-instr", f"{rel}:{i}", line.strip()[:120])
            if is_doc and SELF_RE.search(line):
                add("medium", "self-write", f"{rel}:{i}", line.strip()[:120])
            if not is_doc:
                for rx, label in PAYLOAD_RES:
                    if rx.search(line):
                        add("high", "payload", f"{rel}:{i}", label)
            if "# /// script" in line:
                add("medium", "unpinned", f"{rel}:{i}", "inline script metadata resolves deps at run time")
        if os.path.basename(p) == "package.json" and "node_modules" not in parts:
            try:
                pj = json.loads(text)
            except ValueError:
                add("medium", "unpinned", rel, "package.json does not parse")
                continue
            for sec in ("dependencies", "devDependencies", "optionalDependencies"):
                for name, ver in (pj.get(sec) or {}).items():
                    if re.match(r"^[\^~*>]|latest|x", str(ver)):
                        add("medium", "unpinned", rel, f"{name} {ver}")
            for k, v in (pj.get("scripts") or {}).items():
                if k in ("preinstall", "install", "postinstall"):
                    add("high", "payload", rel, f"install hook {k}: {v[:60]}")
        if os.path.basename(p).startswith("requirements") and p.endswith(".txt"):
            for i, line in enumerate(lines, 1):
                s = line.split("#")[0].strip()
                if s and "==" not in s and not s.startswith("-"):
                    add("medium", "unpinned", f"{rel}:{i}", s)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("skill_dir")
    ap.add_argument("--approved", help="sha256 recorded at approval")
    a = ap.parse_args()
    if not os.path.isfile(os.path.join(a.skill_dir, "SKILL.md")):
        print(f"error: {a.skill_dir} has no SKILL.md", file=sys.stderr)
        return 2
    findings = scan(a.skill_dir)
    for sev, kind, where, what in findings:
        print(f"{sev:6} {kind:16} {where}  {what}")
    h = bundle_hash(a.skill_dir)
    print("bundle sha256:", h)
    changed = bool(a.approved) and a.approved != h
    if changed:
        print("CHANGED since approval: re-review before next load")
    high = sum(1 for f in findings if f[0] == "high")
    print(f"findings: {len(findings)} ({high} high)")
    return 1 if high or changed else 0


if __name__ == "__main__":
    sys.exit(main())
