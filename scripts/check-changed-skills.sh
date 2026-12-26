#!/usr/bin/env bash
# Check frontmatter of the SKILL.md files a PR adds or modifies.
# Usage: scripts/check-changed-skills.sh <base-sha>
set -euo pipefail
base="${1:?base sha required}"
mapfile -t files < <(git diff --name-only --diff-filter=AM "$base"...HEAD -- 'skills/*/SKILL.md' 'packs/**/SKILL.md' | grep -v '/_template/' || true)
if [ "${#files[@]}" -eq 0 ]; then
  echo "no SKILL.md added or changed"
  exit 0
fi
dirs=()
for f in "${files[@]}"; do dirs+=("$(dirname "$f")"); done
echo "checking: ${dirs[*]}"
python3 scripts/check_skills.py "${dirs[@]}"
