#!/usr/bin/env bash
# Run packs/incubator/validate.py on every incubator skill folder.
set -euo pipefail
shopt -s nullglob
dirs=(packs/incubator/skills/*/)
if [ "${#dirs[@]}" -eq 0 ]; then
  echo "no incubator skills"
  exit 0
fi
echo "validating ${#dirs[@]} incubator skill(s)"
python3 packs/incubator/validate.py "${dirs[@]}"
