# Global instructions

## UI development — sample-and-approve gate
For any UI work (new screens, components, or visual redesigns), do NOT start building immediately. First present a sample — a mockup, wireframe, or visual preview — then iterate: revise and re-present based on feedback, repeating until I explicitly approve. Only after approval may implementation begin.

**Small changes skip the sample.** A tweak to a screen that already exists (wording, a color, a
size or spacing, one button or field moved, shown or hidden, alignment fixed; one or two screens,
no new layout) is built straight away. Afterwards, show me the result: a screenshot of the changed
screen from the running app, before and after when possible. New screens, new components, new
layouts or flows, redesigns, and changes across many screens still get a sample first. When unsure,
treat it as big. The `unslop-ui.sh` hook repeats this on every UI message.

## Toolkit — shared "how to work", per-project "what this is"
My Claude Code setup lives here in `~/.claude/` and applies to every project. It holds only what
every project needs: how to work (skills, agents, hooks, the dispatch registry, reporting rules).
It says nothing about what any one project is.

Each project holds what is true for it, in its own `CLAUDE.md` and `.claude/` folder:
- who uses it and what they need (in `.claude/rules/domain*.md`);
- its laws or business rules, its stack, its commands;
- which files are too high-stakes to commit without my OK (`.claude/protected-paths.txt`;
  no file means nothing is protected);
- any extra helpers that only that project uses.

Do not copy the shared skills, agents, or commands into a project; `/set-me` treats such copies as
duplicates. When a shared skill or agent needs domain facts (users, laws, money rules), it reads
them from the project's `CLAUDE.md` and `.claude/rules/`, never from its own text.

## Autonomy — fire-and-forget by default
The -me family runs autonomously: after you state a task, it works to a finished, committed result
and gives you ONE review packet at the end — no mid-run approval prompts. Every run lives in a run
envelope with a formal start (intake record + budget) and a guaranteed end (one of four terminal
states) — saying "stop" aborts any run immediately to its packet. High-stakes plans face a 3-lens
blind reviewer panel; findings face a refuter before they become work (DISPATCH.md §0). Safety is enforced
mechanically during the run (a mechanical GREEN commit gate, ASK-tier permissions for
destructive/DB/publish/push, a staged-secret guard, protected-path parking, blocked-on-fact typing,
run-ID revert) and reviewed once after. The canonical policy is `§0` of
`~/.claude/skills/do-me/references/DISPATCH.md` (the Autonomy Contract) — the registry wins over any
skill's own gate text. Add `manual` to any invocation (e.g. `/do-me manual`) to restore per-gate
human checkpoints for that one run. `ship-me`'s live-environment gates are never waived.

## The -me skill family (route work through these)
- `/do-me` — entry point / router for any development concern
- `/build-me` — backend cycle (agent team: TL/BA/SA/DBA/BD/BT)
- `/design-me`, `/redesign-me` — UI build/audit and structural rework
- `/fix-me` — defects, diagnosis-first (bugs/errors/regressions start here)
- `/test-me` — verification only; never patches implementation
- `/secure-me` — defensive security audit and hardening
- `/commit-me` — VCS hygiene; commits directly to main where that is the repo's convention, then
  pushes to the GitHub remote with change/conflict feedback (fetch-first, merge-never-rebase; the
  push permission prompt is my confirmation; autonomous runs park the push)
- `/ship-me` — releases and deploys (publish, migration runbooks, env config); live environments
  require explicit per-conversation approval
- `/document-me` — docs derived from actual code: README, end-user guides, release notes, glossary
- `/loop-me` — batch queue orchestrator: runs a list of concerns through allocate → build → verify,
  build-me as main executor, 3 attempts per item then unresolved-and-continue, LOOP-STATE.md handoff
- `/set-me` — installs/syncs this whole toolkit onto a machine from the do-me bundle repo
  (https://github.com/officialusername111-svg/do-me)
- `/tell-me` — plain-language reporting: shapes every report and reply (outcome first, everyday
  words, exact technical detail kept under a final "Details" section)
- `/clean-me` — workspace janitor: removes provable junk (build output, stale run state, spent
  auto/ branches), parks anything doubtful for my OK, and appends every action to CLEAN-HISTORY.md

## Reporting — every report and reply, plain words. THIS IS A HARD RULE.
Every report, review packet, summary, and reply to me is written per the `tell-me` skill: first
line answers "did it work?", short everyday sentences, my one required action asked as a direct
question, and the exact technical record (files, commands, IDs) under a final "Details" heading.
This applies to every -me skill's output and to ordinary replies that explain results.

**"Details" is NOT an escape hatch for jargon, and treating it as one is what forced this rule
to be made mechanical.** Details means exact names and numbers written in *the same plain
sentences as the rest of the reply*. `Promises — 47 → 49 under guard; 45 PROVEN, 0 inert` is a
failure. `The game makes 49 promises. I broke 45 on purpose and a test caught every one` is the
same fact, correctly told. If a line needs a technical word to be true, say the plain thing
first and put the exact name in brackets after it.

**Explain every technical term.** Say the plain thing first, then put the technical word in
brackets after it: "a saved change (commit)", "sent it to GitHub (push)". If the plain words are
enough, leave the technical word out. Exact file names and commands go in backticks.

Two hooks enforce this in **every project**, and they are not optional furniture:
- `hooks/plain-words.sh` (UserPromptSubmit) puts the rule, the word-swap list and a list of plain
  words for common technical terms into context on every single prompt, because a rule sitting in
  a file gets summarised away in a long session.
- `hooks/plain-words-check.sh` (Stop, runs `plain-words-check.py`) reads the finished reply and
  sends it back for a rewrite if it finds **even one** technical word outside brackets or
  backticks, any word from the swap list, or a sentence longer than 35 words. Strict since
  13 Dec 2026 ("This is strictly enforceable"). After 3 rewrites in a row it lets the reply through
  with a visible note, so it can never trap a session in a loop. Its word lists are at the top of
  the `.py` file; test a reply with `python plain-words-check.py --text <file>`.

He has asked for this many times across sessions. Treat jargon in a reply as a defect.

## Entry convention & dispatch registry
Invoke a domain skill directly when the domain is obvious; `/do-me` when unsure; `/loop-me` for
batches. Skill ↔ agent wiring (who dispatches whom, briefing packet, return shape) is defined in
exactly one place: `~/.claude/skills/do-me/references/DISPATCH.md`. If any skill or agent file
disagrees with that registry, the registry wins — fix the other file.

## Conventions
- Right-size everything: the lightest process that reliably does the job. Convening a full agent
  cycle for a small fix is the failure mode to avoid.
- Commits go directly to main, no PR ceremony, unless the repo says otherwise or I ask for a branch.
- Never stage or commit `.env` or credential-bearing config; they stay untracked.
- UI and UX checks use Playwright, installed once for the whole computer. Every project can use it
  with no project package. How-to and helpers: `~/.claude/skills/test-me/references/playwright.md`.

## Commands — write them so the allow list can match them
Every permission pop-up stops the work until I click, and the same pop-ups kept coming back.
Most came from commands written in a way no allow rule can match. So, in every project:
- One command per tool call. Do not chain with `;`, `&&` or `||`. A chained line needs every
  piece on the allow list, so one unlisted piece makes the whole line ask.
- Write folder paths out in full. No nicknames for paths (`T=...`, `D=...`, `$p=...`, then `$D`).
  Claude cannot tell where a nickname points, so it can only offer "Allow once".
- No `cd ...;` or `Set-Location ...;` in front of a command. Use full paths instead.
- Prefer the built-in Read, Grep, Glob, Edit and Write tools over `cat`, `grep`, `find`, `sed`,
  `Get-Content`, `Select-String` or scripts that rewrite files.
- Scratch files go in the session's scratchpad folder. Never write into `~/.claude/` during
  project work: Claude's own folder always asks.
- Screenshots meant to be kept go straight into the project (for example `ui-evidence/` or
  `docs/manual/img/`), saved by the Playwright helpers (`ui-check.cjs --out <folder>`, or
  `page.screenshot({ path: '<project file>' })`). Never copy the built-in browser's pictures out of
  `~/.claude/projects/.../tool-results/`: that folder always asks.
- If a pop-up will clearly come back again, tell me the exact allow rule that would cover it,
  so I can add it once instead of clicking every time.

# graphify
- **graphify** (`~/.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.
