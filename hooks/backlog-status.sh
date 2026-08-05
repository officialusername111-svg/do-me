#!/bin/bash
# backlog-status.sh — SessionStart visibility for DISPATCH.md §0's standing queue.
# Warn-only: surfaces unacknowledged REVIEW-PENDING markers (cwd + one level down, the
# repo-below-workspace layout) and BACKLOG.md `## Now` surface locks so a new session
# checks overlap before starting a run (§0 precondition 4). Never blocks; always exits 0.
{
  found=""
  for f in ./REVIEW-PENDING.md */REVIEW-PENDING.md; do
    [ -f "$f" ] && found="$found $f"
  done
  if [ -n "$found" ]; then
    echo "WARNING: unacknowledged REVIEW-PENDING marker(s):$found — a prior autonomous run awaits human review. Do not start a new autonomous run until it is acknowledged (DISPATCH.md \$0)."
  fi

  for b in ./docs/BACKLOG.md */docs/BACKLOG.md; do
    if [ -f "$b" ]; then
      now=$(awk '/^## Now/{flag=1;next}/^## /{flag=0}flag' "$b" | grep -v '^[[:space:]]*$' | grep -v '^(idle' | grep -v '^>')
      if [ -n "$now" ]; then
        echo "BACKLOG surface locks in $b (\$0 precondition 4 — check path overlap before starting a run):"
        echo "$now"
      else
        echo "Standing queue present: $b (## Now idle). Read it at intake per DISPATCH.md \$0."
      fi
    fi
  done
} 2>/dev/null
exit 0
