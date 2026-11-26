#!/bin/bash
# Stop hook: catch a jargon-heavy reply before the user has to ask again.
# The work is in plain-words-check.py beside this file, which explains why.
#
# Fails open on every unexpected condition, including python being missing.
command -v python >/dev/null 2>&1 || exit 0
python "$HOME/.claude/hooks/plain-words-check.py"
