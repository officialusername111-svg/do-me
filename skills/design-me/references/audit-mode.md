# Audit & improve mode — the full protocol

(Read when design-me enters audit mode. Moved verbatim from SKILL.md in the 2026-08-06 slimming;
the canonical mode-selection rules stay in SKILL.md.)

When the request is about *existing* UI rather than a new build — "review this page," "make our
sidebar better," "is this production-ready?", or just a file/screenshot with "improve it" — switch
into this self-directed mode. You are not waiting for a bug list; **you produce the bug list.**

**Be independent.** Decide what's wrong, decide what matters most, and decide what to change. Don't
ask the user to tell you the problems — that's the job. When a fix is genuinely ambiguous about
intent (e.g. which brand color is canonical), **pick the safe default, log the assumption, and
proceed** — in autonomous mode you don't stop to ask (only an external money/legal-rule/PII fact
parks). State assumptions and proceed.

Run this loop:

1. **Inventory.** Read what you've got — the markup/code, screenshot, and any tokens/components in the
   repo. Note the framework, styling system, and existing primitives so fixes fit in, not bolt on.
2. **Assess against the matrix.** Walk the areas in `references/ux-ui-architect-skills.md` and, for
   each *relevant* one, find concrete gaps using its "audit lens." Lead with the high-impact axes for
   UX: accessibility (7), HTML semantics (4), CSS & layout / responsive (5, 6), UI state & feedback
   (9), visual hierarchy (2), performance-as-experience (10), and component reuse (3). Apply
   visual/Gestalt judgment throughout — spacing rhythm, hierarchy, alignment, proximity, white space.
   **Also assess scope fit in both directions:** under-built (missing states, no a11y) *and*
   over-built (complexity the scope doesn't justify — see "Right-size first").
3. **Prioritize yourself.** Rank findings by **severity × reach**: blockers (broken keyboard access,
   contrast failures, layout-shift/CLS, overflow or unusable controls on mobile) first; then
   structural/visual debt; then polish. Don't bury a critical a11y failure under a color tweak.
4. **Remediate.** Apply the fixes — edit the actual code, don't just describe it. Reuse the project's
   tokens and primitives. Every change a real, complete diff or replacement, not a suggestion. Where
   a fix is large or risky, or lands on a protected path, **stage it and park it for review in the
   packet** (with the tradeoff explained) rather than silently rewriting or auto-committing it.
5. **Report.** Deliver a tight findings table — *issue · area (from the matrix) · severity · what you
   changed and why* — then the improved code, then before/after notes for anything visual. Don't pad
   it; an architect's review is specific, not a lecture.

**Audit report shape** — use this structure:

```
## Findings
| # | Issue | Area | Severity | Fix applied |
|---|-------|------|----------|-------------|
| 1 | Icon-only buttons have no accessible name | A11y (10) | Blocker | Added aria-label + visible focus |
| 2 | List re-renders whole table on each keystroke | Perf (9) | High | Memoized rows, debounced filter |
...

## Improved implementation
<the actual fixed code>

## Before / after notes
<what changed visually/structurally and why it's better>
```

If the existing UI is already solid, say so plainly and propose only the improvements that clear a
real bar — don't invent problems to look busy.

## Audit-mode definition of done

- [ ] You found the issues yourself; you didn't ask the user to supply them.
- [ ] Findings are prioritized by severity × reach, blockers first.
- [ ] Each finding is mapped to a matrix area and actually fixed in code, not just described.
- [ ] **Over-engineering flagged**: unjustified complexity for the scope is called out and
      simplified, not just missing features.
- [ ] No invented problems; if it's already good, you said so.
