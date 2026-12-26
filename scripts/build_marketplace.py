#!/usr/bin/env python3
"""Build .claude-plugin/marketplace.json from the skill folders on disk.

  python3 scripts/build_marketplace.py           write the file
  python3 scripts/build_marketplace.py --check   exit 1 if the file is out of date

Run it whenever a skill is added, moved, or removed. The incubator entry points at
its folder, so weekly incubator skills need no rebuild.
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, ".claude-plugin", "marketplace.json")


def dirs(pattern):
    found = sorted(os.path.dirname(p) for p in glob.glob(os.path.join(ROOT, pattern, "SKILL.md")))
    return ["./" + os.path.relpath(d, ROOT).replace(os.sep, "/") for d in found
            if not os.path.basename(d).startswith("_")]


def entry(name, description, skills):
    assert skills, f"no skills found for {name}"
    return {"name": name, "source": "./", "strict": False, "description": description,
            "license": "MIT", "homepage": "https://maximus.macrotechtitan.com", "skills": skills}


DATA = {
    "name": "maximus-ai",
    "owner": {"name": "Macro Tech Titan", "url": "https://github.com/MacroTechTitan"},
    "description": "Free, MIT-licensed agent skills: build, AI engineering, research, SEO, and film.",
    "plugins": [
        entry("maximus", "Core skills: problem solving, build and ship, AI engineering, local models, research.", dirs("skills/*")),
        entry("maximus-ai-seo", "Opt-in pack: technical, content, and AI-answer SEO.", dirs("packs/ai-seo/*")),
        entry("maximus-dev-workflow", "Opt-in pack: Claude Code and Cursor workflow, build quality gate, MCP migration.", dirs("packs/devops/skills/*")),
        entry("maximus-film", "Opt-in pack: screenplay, schedule, budget, post, and delivery for feature films.", dirs("packs/film/*")),
        entry("maximus-private-securities", "Opt-in pack: find shareholders of private companies from public data.", dirs("packs/privsec/skills/*")),
        entry("maximus-incubator", "Experimental: machine-drafted skills that have not passed human promotion review.", ["./packs/incubator/skills"]),
    ],
}
text = json.dumps(DATA, indent=2) + "\n"
if "--check" in sys.argv:
    current = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
    if current != text:
        sys.exit("marketplace.json is out of date; run python3 scripts/build_marketplace.py")
    print("ok")
else:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(text)
    print("wrote", os.path.relpath(OUT, ROOT))
