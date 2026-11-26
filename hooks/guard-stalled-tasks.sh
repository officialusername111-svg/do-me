#!/bin/bash
# PreToolUse hook (Bash|PowerShell): background-task watchdog.
#
# A backgrounded command that can never satisfy its exit condition looks exactly
# like one that is working. On 2026-08-10 a wait loop was launched with relative
# paths while the shell's working directory had drifted, so it slept for 45
# minutes against files that did not exist there while Unity had actually
# finished in three. Nothing surfaced it, because a silent task and a busy task
# are indistinguishable from the outside.
#
# So: on every command, look for a background task that has produced NO output
# and has been quiet for 10 minutes, and say so once. Empty-and-quiet is the
# signature of both real failure modes worth catching -- a loop that will never
# exit, and a job that is genuinely wedged. A task that has written anything at
# all is left alone, which is why this stays quiet in normal use.
#
# Fires at most once per task id (marker files in /tmp), so it reports and then
# gets out of the way.

STALL_MINUTES=10

input=$(cat)

sid=$(printf '%s' "$input" | grep -o '"session_id"[[:space:]]*:[[:space:]]*"[^"]*"' | head -n1 | sed -E 's/^"session_id"[[:space:]]*:[[:space:]]*"//; s/"$//')
[ -z "$sid" ] && exit 0

# The tasks directory sits beside the session's scratchpad under the temp root.
# Try the usual roots rather than assuming one, and normalise Windows paths.
tasks=""
for root in "$TMP" "$TEMP" "$LOCALAPPDATA/Temp" "/tmp"; do
  [ -z "$root" ] && continue
  root=$(printf '%s' "$root" | sed 's/\\/\//g; s/^\([A-Za-z]\):/\/\L\1/')
  for candidate in "$root"/claude/*/"$sid"/tasks; do
    if [ -d "$candidate" ]; then
      tasks="$candidate"
      break 2
    fi
  done
done
[ -z "$tasks" ] && exit 0

stalled=""
for out in "$tasks"/*.output; do
  [ -f "$out" ] || continue
  [ -s "$out" ] && continue                       # wrote something; not our case

  # Quiet for long enough to be worth a look.
  if [ -z "$(find "$out" -mmin -${STALL_MINUTES} 2>/dev/null)" ]; then
    id=$(basename "$out" .output)
    marker="/tmp/.task-stall-warned-${sid}-${id}"
    [ -f "$marker" ] && continue
    touch "$marker" 2>/dev/null
    stalled="${stalled}${id} "
  fi
done

[ -z "$stalled" ] && exit 0

cat <<EOF
<system-reminder>
Background-task watchdog: task(s) [ ${stalled}] have produced no output for over
${STALL_MINUTES} minutes.

That is the signature of a job that is wedged or whose exit condition can never
be met -- not proof of it, but it has stopped being safe to assume the task is
progressing. Check it now rather than waiting: read its output file under the
session tasks directory, and verify independently that the work it is waiting on
is actually still running (process list, output file, lock file). If the task is
dead weight, stop it with TaskStop and say so plainly.

Do not report a pending task's result as though it had completed, and do not
guess at its progress.
</system-reminder>
EOF

exit 0
