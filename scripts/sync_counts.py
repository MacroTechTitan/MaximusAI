#!/usr/bin/env python3
"""Rewrite every skill count in the README and the homepage prompt from the folders.

  python3 scripts/sync_counts.py           rewrite the files
  python3 scripts/sync_counts.py --check   exit 1 if any count is out of date

Counting rules:
  core   = skills/*/SKILL.md, minus folders starting with "_" (the template) and the
           three OpenClaw base tools (file-ops, memory-keeper, web-research)
  packs  = ai-seo, devops, film, privsec (folders with a SKILL.md)
  the incubator is never counted

Only the phrases listed in RULES are touched. Dated records (blog titles, "Suite now
at N skills" excerpts, changelog rows) and the per-pillar counts are left alone: the
pillars are an editorial grouping the folders don't record.
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_TOOLS = {"file-ops", "memory-keeper", "web-research"}
PACKS = {
    "ai-seo": "packs/ai-seo/*",
    "devops": "packs/devops/skills/*",
    "film": "packs/film/*",
    "privsec": "packs/privsec/skills/*",
}


def skill_dirs(pattern):
    return sorted(
        os.path.basename(os.path.dirname(p))
        for p in glob.glob(os.path.join(ROOT, pattern, "SKILL.md"))
        if not os.path.basename(os.path.dirname(p)).startswith("_")
    )


def counts():
    core = [d for d in skill_dirs("skills/*") if d not in BASE_TOOLS]
    c = {"core": len(core)}
    for name, pattern in PACKS.items():
        c[name] = len(skill_dirs(pattern))
    c["packs"] = sum(c[n] for n in PACKS)
    c["total"] = c["core"] + c["packs"]
    return c


def plural(n):
    return "skill" if n == 1 else "skills"


def rules(c):
    t = c["total"]
    readme = [
        (r"skills-\d+-orange", f"skills-{t}-orange"),
        (r"^### \d+ free agent skills", f"### {t} free agent skills"),
        (r"\*\*Total: \d+ skills\*\* — \d+ core, \d+ in opt-in packs\.",
         f"**Total: {t} skills** — {c['core']} core, {c['packs']} in opt-in packs."),
        (r"\*\*Dev workflow pack \(\d+, opt-in\)\*\*", f"**Dev workflow pack ({c['devops']}, opt-in)**"),
        (r"\*\*AI SEO pack \(\d+, opt-in\)\*\*", f"**AI SEO pack ({c['ai-seo']}, opt-in)**"),
        (r"\*\*Film pack \(\d+, opt-in\)\*\*", f"**Film pack ({c['film']}, opt-in)**"),
        (r"\*\*Private securities pack \(\d+, opt-in\)\*\*", f"**Private securities pack ({c['privsec']}, opt-in)**"),
    ]
    prompt = [
        (r"\*\*Total skills:\*\* \d+ across 4 pillars \+ 4 opt-in packs \(\d+ in `skills/`, \d+ in `packs/ai-seo/`, "
         r"\d+ in `packs/devops/`, \d+ in `packs/film/`, \d+ in `packs/privsec/`\)",
         f"**Total skills:** {t} across 4 pillars + 4 opt-in packs ({c['core']} in `skills/`, {c['ai-seo']} in "
         f"`packs/ai-seo/`, {c['devops']} in `packs/devops/`, {c['film']} in `packs/film/`, {c['privsec']} in "
         f"`packs/privsec/`)"),
        (r"full \d+-skill Maximus suite", f"full {t}-skill Maximus suite"),
        (r'Suite headline: "\d+ skills\. 4 pillars\. 4 packs\. One workhorse\."',
         f'Suite headline: "{t} skills. 4 pillars. 4 packs. One workhorse."'),
        (r"instance of the skill count to \d+\.", f"instance of the skill count to {t}."),
        (r"the correct number is \d+\.", f"the correct number is {t}."),
        (r'"MaximusAI — \d+ skills for', f'"MaximusAI — {t} skills for'),
        (r'"A suite of \d+ AI agent skills', f'"A suite of {t} AI agent skills'),
        (r"not counted in the \d+\.", f"not counted in the {t}."),
        (r"Headline reads \d+;", f"Headline reads {t};"),
        (r"every count still reads \d+\.", f"every count still reads {t}."),
        (r"^## AI SEO Pack \(\d+ skills?, opt-in\)$", f"## AI SEO Pack ({c['ai-seo']} {plural(c['ai-seo'])}, opt-in)"),
        (r"^## Dev Workflow Pack \(\d+ skills?, opt-in\)$", f"## Dev Workflow Pack ({c['devops']} {plural(c['devops'])}, opt-in)"),
        (r"^## Film Pack \(\d+ skills?, opt-in\)$", f"## Film Pack ({c['film']} {plural(c['film'])}, opt-in)"),
        (r"^## Private Securities Pack \(\d+ skills?, opt-in\)$",
         f"## Private Securities Pack ({c['privsec']} {plural(c['privsec'])}, opt-in)"),
    ]
    return {"README.md": readme, "docs/lovable-homepage-prompt.md": prompt}


def main():
    check = "--check" in sys.argv
    c = counts()
    stale = []
    for rel, subs in rules(c).items():
        path = os.path.join(ROOT, rel)
        text = open(path, encoding="utf-8").read()
        new = text
        for pattern, repl in subs:
            new, n = re.subn(pattern, repl, new, flags=re.M)
            if n == 0:
                sys.exit(f"{rel}: pattern not found, update scripts/sync_counts.py: {pattern}")
        if new != text:
            stale.append(rel)
            if not check:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(new)
    summary = (f"{c['total']} skills: {c['core']} core + {c['packs']} in packs "
               f"(ai-seo {c['ai-seo']}, devops {c['devops']}, film {c['film']}, privsec {c['privsec']})")
    if check:
        if stale:
            sys.exit(f"counts out of date in {', '.join(stale)} ({summary}); run python3 scripts/sync_counts.py")
        print("ok:", summary)
    else:
        print(("updated " + ", ".join(stale)) if stale else "already current", "-", summary)


if __name__ == "__main__":
    main()
