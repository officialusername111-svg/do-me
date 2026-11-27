#!/bin/bash
# UserPromptSubmit: when the user's message is about UI, remind Claude to use the
# unslop skill (~/.claude/skills/unslop). Silent for every other message.
#
# WHY THIS IS A HOOK
# ---------------------------------------------------------------------------
# A skill is only used when Claude remembers it. In a long session that slips.
# This fires fresh on each prompt, but only when the prompt names UI work, so
# non-UI turns stay quiet. Modelled on plain-words.sh. Added 27 Nov 2026.
#
# SMALL CHANGES SKIP THE SAMPLE (added 27 Nov 2026, Ronard: "minor modification
# does not need a mockup ... directly implemented and show the result after").
# The note below tells Claude to sort each UI ask into small or big. Small is
# built straight away and shown afterwards with a screenshot. Big still gets a
# sample and waits for the OK. When unsure, it counts as big.
#
# How it matches: it reads only the "prompt" field of the hook input (not the
# folder path or session id, which can hold words like "design"), lowercases
# it, and looks for whole UI words. No jq on this machine, so grep and sed.

input=$(cat)

# Pull the prompt text out of the hook JSON. The input is one line of JSON.
prompt=$(printf '%s' "$input" | tr '\r\n' '  ' \
  | sed -nE 's/.*"prompt"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)".*/\1/p')
[ -z "$prompt" ] && exit 0

# Turn escaped newlines and tabs into spaces so word edges still work.
prompt=$(printf '%s' "$prompt" | sed -E 's/\\[nrt]/ /g')

ui_words='ui|ux|screens?|pages?|buttons?|layouts?|designs?|designed|designing|redesigns?|redesigning|mock-?ups?|wireframes?|samples?|css|styles?|stylesheets?|colou?rs?|palettes?|fonts?|typography|themes?|dark mode|light mode|spacing|padding|margins?|icons?|menus?|navbar|nav bar|sidebar|top bar|modals?|dialogs?|forms?|headers?|footers?|cards?|banners?|hero|landing|dashboards?|visuals?|look and feel|looks? (bad|off|ugly|generic|cheap|plain|wrong)|pixels?|responsive|mobile view|html|razor|cshtml|tailwind|bootstrap|gradients?|animations?|front-?end|polish|unslop|slop'

if printf '%s' "$prompt" | grep -Eiq "(^|[^a-z0-9_-])(${ui_words})([^a-z0-9_-]|$)"; then
  cat <<'JSON'
{"suppressOutput": true, "hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": "UI REMINDER - USE THE UNSLOP SKILL.\n\nThis message looks like UI work. For any sample, build, review or redesign of a screen, use the unslop skill (~/.claude/skills/unslop/SKILL.md): list the signs of AI-looking design and wording, write its short direction, then fix in its passes (spacing, color, icons, copy, type, layout, details, visuals, motion) and run its checklist.\n\nSMALL OR BIG? Decide this first.\n- SMALL change: build it straight away, with no sample. Then show the result: a screenshot of the changed screen from the running app (before and after when you can), plus one line on what changed. Small means a tweak to a screen that already exists: wording, a color, a size or spacing, one button or field moved, shown or hidden, or alignment fixed. It touches one or two screens and adds no new layout. For a small change, skip unslop's 'set the direction and stop' step, but still run its checklist on what you touched.\n- BIG change: show a sample first and wait for the owner's OK. Big means a new screen or component, a new layout or flow, a redesign, or changes across many screens.\n- Unsure? Treat it as big.\n\nThe project's own colors, fonts and brand always stay. If the message is not really about UI, ignore this note."}}
JSON
fi
exit 0
