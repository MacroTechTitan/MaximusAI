# maximus-agent-skill-vetting (incubator)

Vet third-party agent skills before install and on every change. It checks the source and the instructions that tell the agent to run bundled scripts. It also looks for vendored or unpinned dependencies, encoded payloads, remote instruction reloads and self-edits. A pinned bundle hash forces re-approval when anything changes.

**Triggers:** "is this skill safe", "install skill from skills.sh", "vet agent skill".

**Files:**
- `SKILL.md`: workflow.
- `HOWTO.md`: 4 recipes.
- `references/skill-vetting-2026-12.md`: sources.
- `examples/skill_intake_scan.py`: static scan and bundle hash.
- `examples/build_fixtures.py`: generates inert test bundles.

**Siblings:** maximus-agent-instruction-audit, maximus-agent-dependency-vetting, maximus-coding-agent-sandbox, maximus-agent-access-review, maximus-skill-regression-eval, maximus-agent-incident-response.

Drafted by the skill scout on 2026-12-23. Unreviewed until promoted.
