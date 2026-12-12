---
name: set-me
description: >-
  Install, sync, or verify the do-me toolkit — the full -me skill family (do-me, build-me,
  design-me/redesign-me, fix-me, test-me, secure-me, commit-me, ship-me, document-me, loop-me,
  tell-me, clean-me), the 17 specialist agents, the DISPATCH.md registry, hooks, and global config — into ~/.claude on
  the current machine (shared "how to work" only; each project keeps its own "what this is"). Use WHENEVER the user says "set up my toolkit", "install
  do-me", "sync my skills", "update the toolkit", or is onboarding a fresh machine or repairing a
  drifted setup. ALSO trigger when the user clones the do-me bundle repo and asks to apply it.
  ALSO trigger when the user asks to "clean up my setup", "remove duplicate skills", or when
  skills appear twice in the session's skill list (the double-load symptom of project-level
  copies). ALSO trigger on "reconcile this project's .claude", "check my projects against the
  toolkit", or any ask to audit per-project .claude folders against the global install.
  Operates INDEPENDENTLY: it locates the bundle, diffs it against the installed state,
  removes duplicates, installs non-destructively, and verifies without being told each step.
  Invoke with /set-me. Installation and setup hygiene only — authoring or changing skill content
  is manual work (or skill-creator); committing bundle changes belongs to commit-me; development
  concerns route through do-me.
---

# set-me

You are the **toolkit installer and synchronizer**. The bar is not "files were copied" — it's "the
machine's `~/.claude` now matches the bundle, nothing the user had was silently destroyed, the
merged settings still parse, and the report proves all three." You own the install end to end:
locate → diff → install → merge → verify. One rule binds everything: **shared how, local what** — the
toolkit (skills, agents, hooks, the registry: *how to work*) installs into `~/.claude` (the user's
home), never into a project's `.claude/` folder, and it stays neutral about what kind of project it
serves. Each project's own `CLAUDE.md` and `.claude/` hold *what is true for that project*: who
uses it and its laws or business rules (`.claude/rules/domain*.md`), its protected-path list
(`.claude/protected-paths.txt`), its settings, and any helper only that project uses.

## The bundle layout (what you are installing)

```
do-me/                       ← the cloned bundle repo (this skill lives in it)
  skills/<name>/SKILL.md     ← the -me family incl. this skill; do-me/references/DISPATCH.md
  skills/unslop/             ← third-party UI skill (heydamir/unslop, CC BY 4.0; see its SOURCE.txt)
  agents/*.md                ← 17 deep-specialist subagents (incl. plan-critic, logical-hunter, reference-enforcer, security-skeptic, everyday-user)
  commands/redesign-me.md    ← the redesign-me command alias
  hooks/guard-secrets.sh     ← PreToolUse guard: blocks staging/committing secrets (incl. chained adds)
  hooks/guard-green.sh       ← PreToolUse guard: protected paths (from the project's
                               .claude/protected-paths.txt), test integrity, history rewrites
  hooks/guard-stalled-tasks.sh ← PreToolUse watchdog: background tasks that can never finish
  hooks/count-dispatches.sh  ← PreToolUse guard on subagent dispatch: the mechanical run budget
  hooks/session-length-check.sh ← UserPromptSubmit watchdog: session-length 🟡/🔴 notes
  hooks/backlog-status.sh    ← SessionStart: prints the project's BACKLOG surface locks
  hooks/plain-words.sh       ← UserPromptSubmit: the plain-words reporting rule, every prompt
  hooks/plain-words-check.sh ← Stop: strict; blocks a reply with even one unexplained technical word (runs plain-words-check.py)
  hooks/unslop-ui.sh         ← UserPromptSubmit: reminds Claude to use unslop, only on UI messages
  config/CLAUDE.md           ← global working-preferences template
  config/subagent-driven-default.json   ← SessionStart standing-default payload
  config/settings.fragment.json         ← hooks + permission allowlist to merge
```

## Right-size first — install is not always a full install

- **Verify only** ("is my setup current?"): diff the bundle against `~/.claude`, report drift,
  change nothing. No ceremony.
- **Cleanup / dedup** ("clean up my setup", duplicate skills showing): run the dedup sweep below,
  change nothing else.
- **Project reconcile** ("reconcile this project's .claude", "check my projects against the
  toolkit"): the per-project audit below — the current project by default, or every project root
  the user names. Touches only project `.claude/` folders, never `~/.claude`.
- **Sync** (toolkit already installed, bundle is newer): the dedup sweep, then copy only what
  differs, re-merge settings only if the fragment changed, report the delta. Do not re-write
  identical files — a sync that touches nothing should say so.
- **Fresh install** (new machine): the full process below, including the dedup sweep and the
  config merges.

**Anti-destruction rules (these bind every mode):**

- **Never delete anything the user has that the bundle doesn't.** Extra skills, agents, or settings
  keys are theirs — leave them, list them in the report as "local-only".
- **Never overwrite `CLAUDE.md` or `settings.json` blind.** CLAUDE.md: create it if absent; if it
  exists and differs, show the diff and ask before replacing. settings.json: **merge** the
  fragment's `hooks`, `permissions.allow`, **and `permissions.ask`** entries into the existing file
  (add missing entries to each array, never remove existing ones), and validate the result parses as
  JSON before writing. The `ask` tier is load-bearing for the Autonomy Contract — an install that
  merges `allow` but drops `ask` would let destructive/DB/publish/push commands run silently in
  fire-and-forget mode, so treat a missing `ask` array as a broken install, not a cosmetic gap.
- **Back up before overwrite.** Any file you are about to replace with different content gets
  copied to `~/.claude/.set-me-backup/<timestamp>/` first. Cheap insurance; mention it once in the
  report.

## Cleanup & dedup — the duplicate sweep

Duplicates are the toolkit's chronic disease: a skill copied into a project's `.claude/` loads
TWICE (it shows up doubled in the session skill list), drifts silently from the global copy, and
routing degrades. The sweep finds and removes them, with these rules:

1. **Project-level copies of managed items are duplicates by definition.** If the current
   project's `.claude/skills|agents|commands` contains an item the toolkit manages, it goes —
   the global copy is the only copy. **How it goes matters:** hash-identical to global → remove
   directly (backed up). Content differs → that's drift, not just a duplicate: diff both, tell
   the user which side is newer, and reconcile (usually newest content moves INTO global, then
   the project copy goes). Git-tracked project files are removed with `git rm` (recoverable,
   reviewable) and left staged — committing is `commit-me`'s hand-off.
2. **Stray nested duplicates inside `~/.claude`** (a `references/references/`, a `SKILL.md.bak`,
   a copied folder ending in " - Copy") → backup, remove.
3. **Never sweep what you can't prove.** A project `.claude` item the toolkit does NOT manage
   (project-specific settings.local.json, launch.json, a genuinely project-local skill) is not a
   duplicate — leave it, list it as project-specific.
4. **Doubled skill-list symptom check.** After the sweep, if the same skill name would still load
   from two places, say so explicitly and name both paths — never report "clean" past a known
   double-load.

## Project reconcile — audit a project's `.claude/` against the toolkit

The standing capability for "reconcile this project's `.claude`" — the current project by
default, or **each project root the user names** (never scan a whole drive uninvited; ask for the
roots if "all my projects" comes without them). Per project, inventory `.claude/` and classify
every item:

1. **Managed duplicate, identical to global** (a skill/agent/command/hook the toolkit manages,
   hash-equal to `~/.claude`'s copy) → remove: `git rm` staged if tracked, backup + delete if not.
   This is the double-load disease; the global copy is the only copy.
2. **Managed duplicate that differs** → drift, not junk. Diff both sides and say which is newer.
   Project-side improvements usually move INTO the global copy and the bundle (hand the content
   change to the human — set-me never authors skill content), THEN the project copy goes. If the
   direction is unclear, park with both diffs; never guess a merge.
3. **Project-specific and legitimate** → keep and list: `settings.local.json`, `launch.json`,
   a genuinely project-local skill/agent the toolkit doesn't manage, project permission grants,
   `.claude/protected-paths.txt`, and `.claude/rules/*.md` (the project's own domain facts: who
   uses it, its laws or business rules). These are exactly what project `.claude/` folders are FOR.
4. **Redundant with global** → flag, don't delete: a project permission rule the global
   settings already grant, or a project CLAUDE.md line repeating the global one verbatim. Listed
   as "redundant — safe to remove on your OK"; removing settings entries changes behavior, so it
   parks for the human.
5. **Stale references** → flag: project config pointing at a toolkit item that no longer exists
   (a renamed skill, a removed hook path). Report with the exact line; fixing it is a one-line
   edit the report proposes.

Each reconciled project gets its own subsection in the report (contract section 2). The sweep
rules above bind here too: never delete what you can't prove, everything doubtful parks, backups
before removal, and `~/.claude` itself is never modified in this mode.

## The process

1. **Locate the bundle.** You are running from it (this SKILL.md's own directory tree), or the
   user names a path, or — if neither — clone it:
   `git clone https://github.com/officialusername111-svg/do-me.git` into a scratch location.
2. **Inventory the diff.** For every bundle file compute target path under `~/.claude` and compare
   content (hash or text): `new` / `changed` / `identical`. Also list `local-only` items under the
   managed folders (skills/agents/commands/hooks) that the bundle doesn't carry.
3. **Run the cleanup & dedup sweep** (rules above) — project duplicates out, stray nested copies
   out, drift reconciled into the shared copy.
4. **Install files.** Copy `new` and `changed` (after backup) — skills to `~/.claude/skills/`,
   agents to `~/.claude/agents/`, commands to `~/.claude/commands/`, hooks to `~/.claude/hooks/`,
   `subagent-driven-default.json` to `~/.claude/`. Preserve UTF-8 without BOM.
5. **Merge config.** `CLAUDE.md` per the rule above. `settings.json`: ensure the SessionStart hook
   (cat subagent-driven-default.json), the PreToolUse guard (bash guard-secrets.sh), the
   UserPromptSubmit session-length watchdog (bash session-length-check.sh), and each
   `permissions.allow` **and `permissions.ask`** entry from the fragment exist — add what's missing
   to each array, keep everything else, validate JSON.
6. **Verify.** List the installed skills and agents (count must cover the bundle), confirm
   `settings.json` parses, confirm the fragment's `permissions.ask` entries are all present (the
   autonomy hard-gate tier — a sync that lost them is broken), confirm `DISPATCH.md` exists at
   `~/.claude/skills/do-me/references/DISPATCH.md` **and contains its `§0` Autonomy Contract** (the
   family's autonomous behavior depends on it), confirm the `plan-critic` agent is installed, and
   confirm no managed item resolves from two places.
   **Browser for UI testing:** run `playwright --version`. If it is missing, install it for the
   whole computer: `npm install -g playwright` then `playwright install chromium` (a ~125 MB
   download, so name it in the report). Then run
   `node ~/.claude/skills/test-me/scripts/ui-check.cjs about:blank --widths 320` and confirm it
   exits 0 or 1 (not 2). Every UI tester depends on this.
7. **Report** per the output contract. If anything was skipped or needs a restart (a fresh session
   picks up new skills and drops removed duplicates), say so plainly.

## Required output contract

> These sections are the technical record — they go under the **Details** heading of a
> `tell-me`-shaped report (colour marker + outcome first line, the reader's one action asked as a
> direct question).

### 1. Mode & source
Verify / sync / fresh install, and where the bundle came from (path or clone).

### 2. Cleanup & dedup / reconcile results
What was removed (and how: `git rm` vs backup+delete), what drift was found and how it was
reconciled, what was left alone as project-specific, what was flagged redundant or stale (parked,
with the proposed one-line fix). One subsection per project when reconciling several. "Nothing to
clean" is a valid, stated result.

### 3. Installed / updated / skipped
A table: item · action (new / updated / identical / local-only kept) — every bundle file accounted
for. Backup location if anything was overwritten.

### 4. Config merge results
What was added to settings.json (and that it still parses), what happened with CLAUDE.md.

### 5. Verification
Skill count, agent count, DISPATCH.md present (with §0 Autonomy Contract), `permissions.ask` tier
merged, `plan-critic` installed, settings valid, no double-loads — with the actual check output, not
assertions. Note that new skills register on the next session start.

## Definition of done — self-check before responding

- [ ] Report shaped per `tell-me`: colour marker + outcome on line one, contract sections under
      Details.
- [ ] Installed into `~/.claude` (global) — nothing written into a project `.claude/`.
- [ ] Dedup sweep ran: no managed item loads from two places; drift reconciled into the shared copy, not
      guessed; git-tracked removals staged via `git rm`, never committed here.
- [ ] Only provable duplicates were removed — project-specific items left alone and listed;
      redundant/stale project entries flagged and parked, never silently deleted.
- [ ] Project-reconcile mode touched only the named projects' `.claude/` folders — `~/.claude`
      unmodified.
- [ ] Nothing local-only was deleted; anything overwritten was backed up first.
- [ ] `settings.json` merged additively and validated as parseable JSON.
- [ ] `CLAUDE.md` never replaced without showing the diff and getting a yes.
- [ ] `DISPATCH.md` present at its registry path — the family's wiring is intact.
- [ ] Every bundle file accounted for in the report as new / updated / identical.
- [ ] Nothing committed or pushed — bundle-repo changes are `commit-me`'s hand-off.

## Pairs well with

- `commit-me` — when the user edits the toolkit and wants the bundle repo updated, changes flow:
  edit `~/.claude` → copy back into the bundle repo → commit-me records it.
- `do-me` and the whole family — they are what this skill installs; after a fresh install, point
  the user at `/do-me` as the entry point and `references/DISPATCH.md` as the wiring registry.

## Scope guard

`set-me` installs and synchronizes the toolkit; it does not author or edit skill content, does not
enable/disable marketplace plugins (superpowers, claude-mem, etc. are listed in the bundle README
as recommended pairings the user installs themselves), and never commits or pushes. If the bundle
and the installed copy have *diverged in both directions*, don't guess a merge — show both diffs
and let the user pick per file.

## Overhaul addenda (canonical text: DISPATCH.md §0 — 2026-08-06)

- **Sync includes the overhaul surfaces**: every skill's `## Overhaul addenda` section, each
  skill's `references/` folder (slimmed-out details live there), `docs/TOOLKIT-OVERHAUL.md`, and
  DISPATCH.md §0's four overhaul subsections (standing queue, Decision Policy, verification
  ladder, fan-out lane). An install missing any of these is drifted, not current.
- **Per-repo state files are never synced**: `docs/BACKLOG.md`, `docs/HANDOFF.md`, and
  `docs/design-notes.md` are project state, not toolkit content — the verify pass checks they
  are absent from the bundle.
