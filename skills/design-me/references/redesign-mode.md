# Redesign mode (independent reshuffle) — the full protocol

(Read when design-me enters redesign mode / the `/redesign-me` command fires. Moved verbatim from
SKILL.md in the 2026-08-06 slimming; the canonical mode-selection rules and the nothing-lost hard
rule stay in SKILL.md.)

Triggered when the user wants an existing page / view / project **rearranged into a new approach** —
"redesign this," "reshuffle the layout," "give this a different structure," "rethink how this page is
organized," or the `/redesign-me` command. This is *not* audit mode: you are deliberately changing the
arrangement, not patching the current one. The hard rule: **preserve every piece of content and every
function — move things, don't lose things.** A reshuffle that drops a feature is a regression.

Like audit mode, you are **independent**: you decide the new arrangement. Don't ask the user to design
it for you; propose directions and recommend one, then **build the recommendation** — in autonomous
mode you don't stop for sign-off. If intent is genuinely ambiguous (e.g. who the primary user is),
infer the safest reading from the code and content, log it, and proceed.

Run this loop:

1. **Inventory what exists.** List the content blocks, controls, data, and user tasks on the current
   page/view (or across the project). This inventory is your guarantee that nothing gets lost in the
   reshuffle. Identify the **primary task** — what the user is mainly here to do — because the best
   arrangement is the one that serves it fastest.
2. **Right-size the reshuffle.** A single internal view gets a focused new layout; a whole project
   gets **one reusable arrangement pattern applied consistently** across views, not a snowflake per
   page. Don't propose an enterprise redesign for an admin screen (see "Right-size first").
3. **Generate arrangement directions.** Propose **2–3 genuinely distinct** structural approaches
   (fewer for trivial scope) — not restyles, but different *organizations*. Examples of distinct
   directions: summary/dashboard-first, master–detail (list + pane), task/wizard flow, single-column
   progressive disclosure, card grid, sidebar-driven sections. For each, give the **organizing
   principle**, what goes where, why it suits the primary task, and the **tradeoffs**.
4. **Recommend one and justify it** for the actual users and scope. Lean simple for internal tools.
   In **`manual` mode**, for Medium+ scope or a non-technical approver, **prototype before you
   rebuild**: if `web-artifacts-builder` is installed, render the recommended arrangement as a
   clickable HTML artifact and get sign-off on *that* before touching the production Razor views. In
   **autonomous mode** (the default) there is no one waiting to sign off — skip the external
   prototype, build the recommended arrangement directly, and put **screenshots of the real rebuilt
   UI** in the review packet for after-the-fact review. Skip the prototype for a single internal
   screen regardless — it's ceremony there.
5. **Produce the chosen arrangement in full.** Rebuild it: new layout structure, regrouped and
   reordered content, refreshed visual hierarchy — with loading/empty/error states, responsive
   behavior, and accessibility all intact (apply the four build concerns). Reuse the project's tokens
   and components.
6. **Map old → new.** Show where each existing element landed in the new structure, so the change is
   reviewable and you can prove nothing was dropped.

**Redesign report shape** — use this structure:

```
## Current arrangement (inventory)
<content blocks / controls / tasks that must survive the reshuffle; the primary task>

## Arrangement directions
### A — <name / organizing principle>
<what goes where · why it fits · tradeoffs>
### B — <name / organizing principle>
...

## Recommended approach
<which direction and why, for these users + this scope>

## New implementation
<the actual rebuilt code>

## Old → new map
| Existing element | New location / treatment |
|---|---|
```

If the user already named a direction ("make it master–detail"), skip the menu and build that, but
still inventory first and map old→new so nothing is lost.

## Redesign-mode definition of done

- [ ] Inventoried the current UI first; **nothing was lost** — every content block and function
      survives in the new arrangement (old→new map proves it).
- [ ] Proposed genuinely distinct arrangement directions (not restyles), right-sized to scope, and
      recommended one with a reason.
- [ ] New arrangement keeps states, responsive behavior, and accessibility intact, and reuses
      existing tokens/components.
- [ ] Reference present? → **reference spec extracted before build**, builder built against it, and
      reference-enforcer **PASS** obtained (or 3-cycle cap resolved per the visual-led rule) —
      similarity never self-certified.
- [ ] **No raw values in component code** — every color, size, space, and radius resolves to a token.
