#!/bin/bash
# UserPromptSubmit: put the plain-language rule in front of the model on EVERY turn.
#
# WHY THIS IS A HOOK AND NOT A NOTE
# ---------------------------------------------------------------------------
# Ronard has asked for plain-language reports four times across three sessions.
# It was already written in CLAUDE.md and in the project memory folder, and it
# still slipped - because in a long session those sit far up the context and get
# summarised away, while this fires fresh on every single prompt.
#
# The specific failure that caused the fourth ask: a report opened in plain words
# and then put a "Details" heading underneath full of jargon. "Details" is not an
# escape hatch. That is why the text below says so explicitly.
#
# Applies to every project. Requested 11 Aug 2026: "Make this applicable to all
# projects."

cat <<'JSON'
{"suppressOutput": true, "hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": "STANDING RULE FOR THIS USER - PLAIN WORDS, EVERY REPLY.\n\nWrite so an elementary student could follow it. This applies to the WHOLE reply, including any Details section at the bottom. Details is not an escape hatch for jargon: it means exact names and numbers, written in the same plain sentences as the rest.\n\nShape: (1) first line answers 'did it work?'; (2) what is done, in short sentences; (3) the one thing the user must do, asked as a direct question; (4) Details - exact file names, counts and IDs, still in plain sentences.\n\nOne idea per sentence. No stacked clauses joined by dashes. Prefer a short list or small table over a paragraph.\n\nSwap these words out, everywhere including Details:\n  promise / behaviour entry -> a test that must fail when I break the thing\n  PROVEN -> I broke it on purpose and a test caught it\n  inert -> does nothing\n  gate -> check\n  harness -> the fast test run\n  the editor's own runner -> the test run inside Unity\n  additive -> adds a field and breaks no old save\n  schema -> save file format\n  rasteriser -> the code that draws\n  canvas units / design points -> sizes\n  subject -> the thing it tested\n  mutation -> the change I made to break it\n  anchor -> the line of code the test was watching\n  affine -> skip it; say stretching the whole picture evenly\n\nIf a line needs a technical word to be true, say the plain thing first and put the exact name in brackets after it."}}
JSON
