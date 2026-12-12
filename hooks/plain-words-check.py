"""Stop hook: read the reply Claude just gave and block it if it is not plain.

WHY THIS EXISTS
---------------------------------------------------------------------------
The sister hook (plain-words.sh) puts the rule in front of the model on every
prompt. A reminder is not enforcement: the model can read the rule and still
write "45 promises PROVEN, 0 inert" because the words feel precise from the
inside. This one reads the finished reply and exits 2 so the model is woken and
made to rewrite before the user has to ask again.

STRICT MODE (13 Dec 2026)
---------------------------------------------------------------------------
Ronard asked for this to be "strictly enforceable", and for every technical
term to be explained in simple words. So the rule is now:

  * BANNED words (the old list) may not appear in prose at all. Each has a
    plain swap in plain-words.sh. Only code (backticks) may hold them.
  * TECHNICAL words may appear only when explained: inside brackets right
    after the plain words, like "a saved change (commit)", or inside backticks
    for exact file names and commands. A technical word anywhere else in the
    prose blocks the reply. ONE is enough.
  * A sentence longer than LONG_SENTENCE words blocks the reply too.

Brackets and backticks are the escape route on purpose: the rule is "say the
plain thing first and put the exact name in brackets after it", so a word in
brackets has been explained, and a word in backticks is an exact name.

LOOP SAFETY
---------------------------------------------------------------------------
It fires on the CONTENT of the last reply, not on the event.
  * An unchanged reply is never flagged twice (its fingerprint is remembered).
  * At most MAX_BLOCKS rewrites in a row per session. After that the reply goes
    through with a visible note to the user, so a word that truly has no plain
    swap cannot trap the session in a loop. The count resets when a reply passes.

FAILING OPEN
---------------------------------------------------------------------------
Every unexpected condition - no transcript, unreadable file, odd shape - exits
0 and says nothing. A hook that guesses wrong and nags is worse than no hook.

TESTING
---------------------------------------------------------------------------
  python plain-words-check.py --text FILE   prints what it would flag in FILE
                                            and exits 2 if it would block.
"""

import hashlib
import json
import os
import re
import sys

# Never the clearest way to say a thing to this user. Every entry has a plain
# swap in plain-words.sh. Banned in prose even inside brackets.
BANNED = [
    "promise", "promises", "proven", "inert", "harness", "rasteriser",
    "rasterizer", "additive", "schema", "mutation", "affine", "idempotent",
    "monotonic", "canvas units", "design points", "codepoint", "codepoints",
    "the gate", "gates", "asserts", "assertion", "assertions",
]

# Words a non-programmer does not know. Allowed only inside brackets (after
# the plain words) or inside backticks (exact names). Kept to words that are
# not also everyday English, so ordinary sentences are never caught.
TECHNICAL = [
    # saving and sharing code
    "commit", "commits", "committed", "repo", "repository", "repositories",
    "pull request", "rebase", "stash", "upstream", "diff", "diffs",
    "staged", "unstaged", "git", "hash",
    # putting it online
    "deploy", "deployed", "deployment", "prod", "localhost", "endpoint",
    "endpoints", "backend", "back end", "back-end", "frontend", "front end",
    "front-end", "middleware", "runtime", "env", "env var", "config",
    "dependency", "dependencies",
    # the code itself
    "refactor", "refactored", "regression", "regressions", "boilerplate",
    "scaffold", "deprecated", "async", "await", "boolean", "null", "nullable",
    "enum", "regex", "parse", "parser", "payload", "json", "stdin", "stdout",
    "stderr", "exit code", "viewmodel", "view model", "controller",
    "controllers", "partial view", "tag helper", "razor", "dapper", "orm",
    "dom", "css", "html", "javascript", "selector", "markup", "html-encode",
    "html-encoded", "encoded", "crud", "uuid", "guid", "api", "apis", "sdk",
    "cli", "npm", "nuget", "mvc",
    # the data
    "sql", "query", "queries", "migration", "migrations", "seed data",
    "foreign key", "primary key", "cache", "cached", "token", "tokens",
    "oauth", "auth",
    # testing
    "e2e", "end-to-end", "ci", "pipeline", "unit test", "unit tests",
    "integration test", "integration tests", "fixture", "fixtures", "mock",
    "mocks", "flaky", "lint", "linter",
    # how Claude works
    "subagent", "subagents", "hook", "hooks", "context window",
]

# One idea per sentence. A sentence past this many words is two sentences.
LONG_SENTENCE = 35

MAX_BLOCKS = 3

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.path.join(HERE, ".plain-words-last")
COUNTS = os.path.join(HERE, ".plain-words-count")


def last_assistant_text(path):
    """The text of the final assistant message in a JSONL transcript."""
    text = None
    with open(path, encoding="utf-8", errors="replace") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except ValueError:
                continue

            message = row.get("message") or {}
            if row.get("type") != "assistant" and message.get("role") != "assistant":
                continue

            content = message.get("content")
            if isinstance(content, str):
                text = content
            elif isinstance(content, list):
                parts = [
                    block.get("text", "")
                    for block in content
                    if isinstance(block, dict) and block.get("type") == "text"
                ]
                joined = "\n".join(p for p in parts if p)
                if joined.strip():
                    text = joined
    return text


def strip_code(text):
    """Remove fenced code, inline code and web addresses: they are exact names."""
    text = re.sub(r"```.*?```", " ", text, flags=re.S)
    text = re.sub(r"`[^`\n]*`", " ", text)
    text = re.sub(r"https?://\S+", " ", text)
    return text


def strip_brackets(text):
    """Remove (...) and [...] text: an explained technical name lives there."""
    for _ in range(3):  # brackets inside brackets
        text = re.sub(r"\([^()]*\)", " ", text)
        text = re.sub(r"\[[^\[\]]*\]", " ", text)
    return text


def words_in(text, words):
    lowered = text.lower()
    return sorted({
        w for w in words
        if re.search(r"(?<![\w/.-])" + re.escape(w) + r"(?![\w/-])", lowered)
    })


def long_sentences(prose):
    found = []
    for line in prose.splitlines():
        line = line.strip()
        if not line or line.startswith("|"):  # table rows are not sentences
            continue
        line = re.sub(r"^([-*>#]+|\d+\.)\s*", "", line)
        for sentence in re.split(r"(?<=[.!?])\s+", line):
            count = len(re.findall(r"[A-Za-z0-9']+", sentence))
            if count > LONG_SENTENCE:
                found.append(" ".join(sentence.split()[:8]) + " ...")
    return found


def problems(reply):
    """Everything the reply would be blocked for, as plain lines."""
    prose = strip_code(reply)
    out = []

    banned = words_in(prose, BANNED)
    if banned:
        out.append("Words that have a plain swap and must not be used: "
                   + ", ".join(banned) + ".")

    technical = words_in(strip_brackets(prose), TECHNICAL)
    if technical:
        out.append("Technical words with no plain explanation: "
                   + ", ".join(technical)
                   + ". Say the plain thing first, then put the word in brackets "
                   + "after it, like 'a saved change (commit)'. Or leave it out.")

    long_ones = long_sentences(prose)
    if long_ones:
        out.append("Sentences longer than " + str(LONG_SENTENCE)
                   + " words, split each into short ones: "
                   + " | ".join(long_ones[:3]))
    return out


def read_counts():
    try:
        with open(COUNTS, encoding="utf-8") as handle:
            return json.load(handle)
    except Exception:
        return {}


def write_counts(counts):
    try:
        with open(COUNTS, "w", encoding="utf-8") as handle:
            json.dump(counts, handle)
    except Exception:
        pass


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "--text":
        with open(sys.argv[2], encoding="utf-8") as handle:
            found = problems(handle.read())
        print("\n".join(found) if found else "Plain: nothing to flag.")
        return 2 if found else 0

    try:
        payload = json.load(sys.stdin)
    except Exception:
        return 0

    path = payload.get("transcript_path")
    if not path or not os.path.isfile(path):
        return 0

    try:
        reply = last_assistant_text(path)
    except Exception:
        return 0

    if not reply or not reply.strip():
        return 0

    session = str(payload.get("session_id") or "default")
    counts = read_counts()
    found = problems(reply)

    if not found:
        if counts.pop(session, None) is not None:
            write_counts(counts)
        return 0

    fingerprint = hashlib.sha256(reply.encode("utf-8")).hexdigest()
    try:
        with open(STATE, encoding="utf-8") as handle:
            if handle.read().strip() == fingerprint:
                return 0
    except Exception:
        pass

    try:
        with open(STATE, "w", encoding="utf-8") as handle:
            handle.write(fingerprint)
    except Exception:
        pass

    blocks = int(counts.get(session, 0)) + 1
    if blocks > MAX_BLOCKS:
        counts.pop(session, None)
        write_counts(counts)
        print(json.dumps({
            "systemMessage": "Plain-words check: this reply was rewritten "
            + str(MAX_BLOCKS) + " times and still has: " + " ".join(found)
        }))
        return 0

    counts[session] = blocks
    write_counts(counts)

    sys.stderr.write(
        "PLAIN-WORDS CHECK FAILED (rewrite " + str(blocks) + " of "
        + str(MAX_BLOCKS) + "). Ronard asked for this to be strictly enforced. "
        + "Rewrite the WHOLE reply, the Details section too, and send it again.\n"
        + "\n".join("- " + line for line in found) + "\n"
        + "Keep the exact names and numbers. Exact file names and commands may "
        + "stay inside backticks.\n"
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
