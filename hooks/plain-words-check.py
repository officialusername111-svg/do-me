"""Stop hook: read the reply Claude just gave and count the jargon in it.

WHY THIS EXISTS
---------------------------------------------------------------------------
The sister hook (plain-words.sh) puts the rule in front of the model on every
prompt. A reminder is not enforcement: the model can read the rule and still
write "45 promises PROVEN, 0 inert" because the words feel precise from the
inside. This one reads the finished reply and, if the jargon is thick enough,
exits 2 so the model is woken and made to rewrite before the user has to ask a
fifth time.

LOOP SAFETY
---------------------------------------------------------------------------
It fires on the CONTENT of the last reply, not on the event. A second identical
reply is never flagged twice: the flagged text's fingerprint is remembered, and
an unchanged reply is skipped. A genuinely rewritten reply that is STILL jargony
is flagged again, which is correct.

FAILING OPEN
---------------------------------------------------------------------------
Every unexpected condition - no transcript, unreadable file, odd shape - exits
0 and says nothing. A hook that guesses wrong and nags is worse than no hook.
"""

import hashlib
import json
import os
import re
import sys

# Words that are never the clearest way to say a thing to this user. Kept
# deliberately short: every entry has a plain replacement in the sister hook's
# word list, and a list that grows to catch everything would start catching
# ordinary answers to technical questions.
JARGON = [
    "promise", "promises", "proven", "inert", "harness", "rasteriser",
    "additive", "schema", "mutation", "affine", "idempotent", "monotonic",
    "canvas units", "design points", "codepoint", "codepoints", "anchor",
    "the gate", "gates", "asserts", "assertion", "assertions",
]

# Below this it is one technical word in an otherwise clear reply, which is
# usually fine and sometimes unavoidable. At four DISTINCT jargon words the
# reply has stopped being written for this reader.
THRESHOLD = 4

STATE = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".plain-words-last")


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


def main():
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

    # Fenced code and inline code are not prose and are not being judged.
    prose = re.sub(r"```.*?```", " ", reply, flags=re.S)
    prose = re.sub(r"`[^`]*`", " ", prose)
    lowered = prose.lower()

    found = sorted({w for w in JARGON if re.search(r"\b" + re.escape(w) + r"\b", lowered)})
    if len(found) < THRESHOLD:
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

    sys.stderr.write(
        "That reply used "
        + str(len(found))
        + " jargon words: "
        + ", ".join(found)
        + ". This user has asked four times for plain words, and the rule covers "
        + "the Details section too. Rewrite the reply in short plain sentences "
        + "before it reaches them. Keep the exact names and numbers, just say "
        + "them plainly.\n"
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
