#!/bin/bash
# UserPromptSubmit: put the plain-language rule in front of the model on EVERY turn.
#
# WHY THIS IS A HOOK AND NOT A NOTE
# ---------------------------------------------------------------------------
# Ronard has asked for plain-language reports many times across sessions.
# It was already written in CLAUDE.md and in the project memory folder, and it
# still slipped - because in a long session those sit far up the context and get
# summarised away, while this fires fresh on every single prompt.
#
# The specific failure that caused the fourth ask: a report opened in plain words
# and then put a "Details" heading underneath full of jargon. "Details" is not an
# escape hatch. That is why the text below says so explicitly.
#
# Applies to every project. Requested 11 Aug 2026: "Make this applicable to all
# projects." Made strict on 13 Dec 2026: "This is strictly enforceable. And
# explain terms into simple words." The sister Stop hook, plain-words-check.py,
# now blocks any reply with one unexplained technical word, so this reminder
# tells the model exactly what that check looks for.

cat <<'JSON'
{"suppressOutput": true, "hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": "STANDING RULE FOR THIS USER - PLAIN WORDS, EVERY REPLY. STRICTLY ENFORCED.\n\nWrite so an elementary student could follow it. This applies to the WHOLE reply, including any Details section at the bottom. Details is not an escape hatch for jargon: it means exact names and numbers, written in the same plain sentences as the rest.\n\nEXPLAIN EVERY TECHNICAL TERM. Say the plain thing first, then put the technical word in brackets after it: 'a saved change (commit)', 'sent it to GitHub (push)', 'an automatic check (hook)'. If the plain words are enough, leave the technical word out. Exact file names and commands go inside backticks.\n\nAN AUTOMATIC CHECK READS EVERY REPLY BEFORE IT ENDS. It sends the reply back for a rewrite if it finds even ONE technical word outside brackets or backticks, ANY word from the swap list below, or a sentence longer than 35 words.\n\nShape: (1) first line answers 'did it work?'; (2) what is done, in short sentences; (3) the one thing the user must do, asked as a direct question; (4) Details - exact file names, counts and IDs, still in plain sentences.\n\nOne idea per sentence. No stacked clauses joined by dashes. Prefer a short list or small table over a paragraph.\n\nSwap these words out, everywhere including Details (never use the left side):\n  promise / behaviour entry -> a test that must fail when I break the thing\n  PROVEN -> I broke it on purpose and a test caught it\n  inert -> does nothing\n  gate -> check\n  harness -> the fast test run\n  the editor's own runner -> the test run inside Unity\n  additive -> adds a field and breaks no old save\n  schema -> save file format\n  rasteriser -> the code that draws\n  canvas units / design points -> sizes\n  subject -> the thing it tested\n  mutation -> the change I made to break it\n  anchor -> the line of code the test was watching\n  affine -> skip it; say stretching the whole picture evenly\n  idempotent -> safe to run twice\n  assertion -> what the test checks\n\nPlain words for common technical terms (use the plain side; add the term in brackets only if the user needs the exact name):\n  commit -> a saved change\n  push -> sent to GitHub\n  repository / repo -> the project's saved history\n  branch -> a separate copy of the work\n  merge -> join two copies of the work\n  deploy -> put it on the live website\n  localhost -> this computer\n  endpoint -> a web address the app answers\n  backend -> the server side, frontend -> the screens\n  config / env -> settings\n  migration -> a change to how the database is laid out\n  query -> a question sent to the database\n  regression -> something that used to work broke\n  refactor -> tidy the code without changing what it does\n  cache -> a saved copy kept to go faster\n  token -> a secret key\n  hook -> an automatic check\n  CI -> GitHub's automatic test run\n  e2e / end-to-end test -> the browser check of every main journey\n  unit test -> a small test of one piece\n  null -> empty\n  boolean -> yes-or-no\n  API -> the way two programs talk to each other\n  subagent -> a helper Claude\n\nIf a line needs a technical word to be true, say the plain thing first and put the exact name in brackets after it."}}
JSON
