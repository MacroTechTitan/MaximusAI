# HOWTO — maximus-agent-skill-vetting

## Recipe 1: Intake scan before install

1. Download or clone the skill without opening it in an agent session. Root agent files such as `CLAUDE.md` or `AGENTS.md` load automatically when an agent opens the folder.
2. Run `python3 examples/skill_intake_scan.py path/to/skill`.
3. Read every high finding and every script the bundle tells the agent to run. Record the printed `bundle sha256` with your verdict.

The scan is a heuristic. A clean result means no listed pattern matched, not that the skill is safe.

## Recipe 2: Re-verify on every load

Store the approved hash next to the install, for example in `skills.lock`. Before each session, run `python3 examples/skill_intake_scan.py path/to/skill --approved <hash>`. Exit 1 with `CHANGED` means files moved under you: stop and re-review. Re-check resolved dependency versions and any pinned remote sources too, since the hash does not cover them.

## Recipe 3: Team policy

- Skills install only from an internal mirror or pinned commit, never by name from a ranking.
- Agents may not install skills on their own.
- Skill scripts run with egress denied except for a declared allowlist.
- Any update is a new review, with a second person approving.

## Recipe 4: If a bad skill already ran

Check shell history for the install source and remove matching skills. Isolate the machine, reset passwords, revoke sessions, and rotate API keys and tokens. Move funds from any wallet on that machine to a new wallet created on a clean device. Then follow maximus-agent-incident-response.

## Testing note

On 2026-12-23, `examples/build_fixtures.py` generated two inert bundles in a temp folder and `examples/skill_intake_scan.py` was run against them; results are in the references file. The fixtures are generated rather than committed so no skill loader picks them up. The policy recipes are illustrative.
