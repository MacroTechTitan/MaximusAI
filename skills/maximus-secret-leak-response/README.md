# maximus-secret-leak-response

Finds leaked keys, tokens, and passwords in a repo's history and working files, then runs the response in the order that matters: revoke, check for use, replace, verify, prevent. The owner makes every revoke and every history decision.

**Triggers:** "I committed a key", "leaked secret", "is my repo safe to make public", "scan for secrets", "gitleaks", "rotate this token".

**Files:** `SKILL.md` (procedure), `HOWTO.md` (5 recipes), `examples/leak_triage.py` (runs both scans and prints a report with no secret values), `examples/test_leak_triage.py` (self-test with made-up keys), `references/secret-scanning-2026-12.md` (tool versions, results, sources).

**Needs:** git, Python 3.9+, and [Gitleaks](https://github.com/gitleaks/gitleaks) or [Betterleaks](https://github.com/betterleaks/betterleaks). Both are free and MIT-licensed. Neither is bundled.

**Siblings:** maximus-debug-incident, maximus-agent-access-review, maximus-platform-baseline.

**Status:** the script is tested with both scanners on Linux. The procedure has not been run against a no-skill baseline.
