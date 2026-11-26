# CONTEXT-MENUS — kebab, overflow, and right-click menus for row and object actions

This rulebook governs contextual action menus in web applications: kebab/meatball/overflow menus on table rows, cards, and list items; custom right-click menus; and their touch equivalents. It applies to server-rendered, static, and Razor UIs on desktop and mobile web. It is normative: rules use MUST/SHOULD/AVOID language and are written as auditable yes/no statements. Cite rules as CONTEXT-MENUS §N.M (e.g., "violates CONTEXT-MENUS §3.4").

## §1 — Decision layer: when a menu earns its place

**§1.1** A row or card with 1-2 actions MUST render them as visible inline buttons or links, not a menu. A kebab hiding a single action is a defect.

**§1.2** A row or card with 3 or more secondary actions SHOULD collapse them into one overflow (kebab) menu rather than a strip of icon buttons.

**§1.3** The object's single primary action (open, view, edit — whichever the screen is for) MUST remain directly visible or be the row's click target; it MUST NOT exist only inside the menu.

**§1.4** Frequency decides placement: an action users perform on most visits (daily-use) MUST stay visible even when a menu exists; rare or administrative actions belong in the menu.

**§1.5** The same object type MUST expose the same action set and placement everywhere it appears (table, card, detail header), differing only where state legitimately differs (§4).

**§1.6** AVOID a menu duplicating an action already visible on the same row; each action lives in exactly one place per row.

**§1.7** An overflow menu MUST contain at least 2 items in its most common state; otherwise promote the action inline and delete the menu.

## §2 — Trigger & affordance

**§2.1** The menu trigger MUST be a real `<button type="button">`, not a `<div>`, `<span>`, `<a href="#">`, or bare icon with a click handler.

**§2.2** The trigger MUST have an `aria-label` that names the object it acts on (e.g., "Actions for INV-0042"), not a generic "Menu" or "Options" repeated identically on every row.

**§2.3** The trigger MUST be visible on the row by default. Hover-only reveal is permitted only if the trigger also appears on keyboard focus (row or trigger) and is always visible on touch/coarse-pointer devices.

**§2.4** The trigger's hit target MUST be at least 24×24 CSS px on desktop and 44×44 px effective on touch, even if the glyph is smaller.

**§2.5** Trigger position MUST be consistent across all tables and lists in the app — same column (conventionally last), same edge on cards.

**§2.6** The trigger glyph MUST be one consistent symbol app-wide (kebab ⋮ or meatball ⋯ — pick one); AVOID mixing glyphs between screens.

**§2.7** Clicking the trigger MUST NOT also fire the row's click/navigation action; the trigger stops propagation.

## §3 — Menu content rules

**§3.1** Every item label MUST be verb-first and specific: "Edit", "Duplicate", "Export PDF", "Void assessment" — never nouns alone ("Details") or vague verbs ("Manage…") when a specific verb exists.

**§3.2** A menu MUST NOT exceed 9 items; beyond that, regroup, promote, or move actions to the detail view.

**§3.3** Related actions MUST be grouped, with groups divided by separators; AVOID an unordered flat dump when 5+ items exist.

**§3.4** Destructive actions (delete, void, revoke, cancel record) MUST be the last group, separated from other items, visually styled as destructive, and followed by a downstream confirmation — the menu item itself never irreversibly destroys.

**§3.5** Nesting MUST NOT exceed one submenu level, and zero levels is the standard; a submenu is justified only for a set of parallel variants (e.g., "Export → PDF / Excel / CSV").

**§3.6** Icons in menu items are optional, but within one menu it is all items or none; AVOID a mix of iconed and icon-less items.

**§3.7** Item order MUST be stable across opens and across rows of the same type; items never reorder by recency or frequency.

**§3.8** A menu item that opens a dialog or requires further input SHOULD end with an ellipsis ("Export…"); items that act immediately have none.

**§3.9** Menu items MUST perform actions on the object; AVOID using the menu for navigation links unrelated to the row's object or for global commands.

## §4 — Disabled & conditional items

**§4.1** Actions inapplicable to the object's current state SHOULD be hidden, not disabled, unless discoverability of the capability matters (e.g., "Approve" greyed until submitted).

**§4.2** A disabled item that remains visible MUST expose the reason ("Approve — awaiting supporting documents") via inline description or tooltip whose text is reachable by keyboard and on touch, not hover-only.

**§4.3** Disabled items MUST use `aria-disabled="true"` and remain focusable/readable by assistive tech; do not remove them from the accessibility tree while showing them visually.

**§4.4** A menu MUST NOT open with every item disabled; if no action applies, hide or disable the trigger itself with a reason.

**§4.5** Permission-based removal MUST hide the item entirely; AVOID showing disabled items for actions the user's role can never perform.

**§4.6** Clicking or activating a disabled item MUST do nothing — no error toast, no navigation, no dismissal side effects beyond staying open.

## §5 — Right-click / custom context menus

**§5.1** The browser's native context menu MUST NOT be overridden on plain text, links, images, or form fields; users rely on copy, open-in-new-tab, and spellcheck.

**§5.2** A custom right-click menu is permitted only on application surfaces with app-specific object semantics (data grids, canvases, file trees) where it offers clearly greater value than the native menu.

**§5.3** Every action in a custom right-click menu MUST also exist somewhere visible — a kebab menu, toolbar, or detail view; right-click is an accelerator, never the only path.

**§5.4** A custom right-click menu MUST also open via keyboard (context-menu key or Shift+F10) on the focused element and via the visible kebab equivalent on touch.

**§5.5** Right-click on a row that supports it MUST target that row (selecting it if selection exists), not whatever was previously selected.

## §6 — Keyboard & ARIA pattern

**§6.1** The trigger MUST carry `aria-haspopup="menu"` and `aria-expanded` reflecting open state ("false" when closed, "true" when open).

**§6.2** Pick one pattern and match ARIA to behavior: either a true menu (`role="menu"` with `role="menuitem"` children and full menu keyboarding) or a plain popover of buttons with no menu roles. AVOID menu roles on a popover that lacks menu keyboard behavior.

**§6.3** In the menu pattern, opening the menu MUST move focus to the first item (or last, when opened with ArrowUp).

**§6.4** ArrowDown/ArrowUp MUST move through items with wrap-around; Home/End MUST jump to first/last item; Tab MUST close the menu (focus proceeds past the trigger), not cycle within it.

**§6.5** Enter and Space MUST activate the focused item; Esc MUST close the menu and return focus to the trigger.

**§6.6** Closing by any means (Esc, outside click, selection) MUST return focus to the trigger, or to a sensible successor if the action removed the row.

**§6.7** Menus of 8+ items SHOULD support type-ahead: typing a character moves focus to the next item starting with it.

**§6.8** Disabled items MUST remain in the arrow-key traversal (per §4.3) but never activate.

**§6.9** The open menu MUST be in the top layer of the accessibility tree adjacent to its trigger context; AVOID rendering it detached at document end without `aria-owns`/portal focus wiring.

## §7 — Positioning & dismissal

**§7.1** The menu MUST open adjacent to its trigger (aligned to the trigger's edge) and MUST flip or shift to remain fully inside the viewport — no clipped or off-screen menus at any scroll position, including the last table row.

**§7.2** The menu MUST light-dismiss: outside click closes it without triggering the element clicked beneath; Esc closes it; scrolling the underlying container away SHOULD close or reposition it, never leaving a detached floater.

**§7.3** Only one context menu may be open at a time; opening another trigger's menu MUST close the first.

**§7.4** Selecting any item MUST close the menu (multi-select checkbox menus are a different component and out of scope here).

**§7.5** The open menu MUST NOT cover the content of its own row that identifies the object (name, ID, status) — the user must still see what they are acting on.

**§7.6** The menu MUST render above sticky headers, table overflow clipping, and dialog content (correct stacking); AVOID menus cut off by `overflow: hidden` ancestors.

**§7.7** Open/close animation, if any, MUST be ≤150 ms and respect `prefers-reduced-motion`.

## §8 — Touch mapping

**§8.1** On touch/coarse-pointer devices, the kebab MUST open either an anchored popover or a bottom action sheet; hover-dependent behavior is prohibited.

**§8.2** Touch menu and action-sheet rows MUST be at least 44 px tall with full-width tap targets.

**§8.3** Long-press MAY open the menu as an accelerator but MUST NOT be the sole trigger; the visible kebab always exists.

**§8.4** A bottom action sheet MUST carry an explicit Cancel affordance in addition to backdrop dismissal.

**§8.5** An action sheet MUST title itself with the object it acts on ("INV-0042") so the context survives the trigger scrolling out of view.

**§8.6** Destructive items in an action sheet follow §3.4: last, separated, destructive-styled, confirmed downstream.

## §9 — Bulk vs row scope

**§9.1** A row menu MUST act only on its own row; AVOID row-menu items whose effect depends on checkbox selection elsewhere.

**§9.2** Bulk actions on selected rows MUST live in a selection toolbar (appearing when ≥1 row is selected), never inside per-row kebab menus.

**§9.3** The selection toolbar MUST state the selection count ("3 selected") adjacent to its actions.

**§9.4** Every action's scope MUST be unambiguous from label plus placement; when doubt is possible, the label names the scope ("Delete 3 items", "Void INV-0042").

**§9.5** When both a row menu and a selection toolbar exist, an action appearing in both MUST use the same verb and produce the same per-object behavior.

**§9.6** Selecting rows MUST NOT alter or disable row kebab menus except where a bulk operation is genuinely in progress.

## Review checklist

- [ ] No kebab menu hides only 1-2 actions; small action sets are inline buttons (§1.1, §1.7)
- [ ] The object's primary action is visible or is the row click target, never menu-only (§1.3)
- [ ] Daily-use actions stay visible; only secondary/rare actions are in the menu (§1.4)
- [ ] Trigger is a real `<button>` with an object-naming `aria-label` ("Actions for INV-0042") (§2.1, §2.2)
- [ ] Trigger is visible by default, or hover-reveal has focus and touch parity (§2.3)
- [ ] Trigger glyph and position are consistent across every table/list in the app (§2.5, §2.6)
- [ ] All item labels are verb-first and specific; dialogs get an ellipsis (§3.1, §3.8)
- [ ] Menu has ≤9 items, grouped with separators when 5+ (§3.2, §3.3)
- [ ] Destructive actions are last, separated, styled destructive, and confirmed downstream (§3.4, §8.6)
- [ ] At most one submenu level, and only for parallel variants (§3.5)
- [ ] Inapplicable actions are hidden; retained disabled items expose an accessible reason (§4.1, §4.2)
- [ ] No custom right-click menu on text/links/images; any custom one duplicates all actions visibly (§5.1, §5.3)
- [ ] Trigger has `aria-haspopup="menu"` + `aria-expanded`; ARIA roles match actual keyboard behavior (§6.1, §6.2)
- [ ] Arrow keys move with wrap, Home/End jump, Enter/Space activate, Esc closes and restores focus to trigger (§6.4, §6.5, §6.6)
- [ ] Menu stays fully in viewport (flips/shifts), light-dismisses, and only one is open at a time (§7.1, §7.2, §7.3)
- [ ] Menu never obscures the identifying content of its own row and is not clipped by overflow ancestors (§7.5, §7.6)
- [ ] On touch: popover or bottom sheet with ≥44 px rows, visible kebab (no long-press-only), sheet has Cancel and object title (§8.1-§8.5)
- [ ] Row menus act on their row only; bulk actions live in a counting selection toolbar with unambiguous scope labels (§9.1-§9.4)
