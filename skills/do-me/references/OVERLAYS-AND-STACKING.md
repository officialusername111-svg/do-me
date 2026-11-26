# OVERLAYS-AND-STACKING — modal discipline, layered surfaces, and the z-axis contract

This rulebook governs every surface that floats above the page: modal dialogs, drawers and side panels, popovers, tooltips, dropdown surfaces, toasts, and the stacking order that arbitrates among them. It is normative: **MUST** rules are hard failures, **SHOULD** rules require justification to waive, **AVOID** marks known anti-patterns. Auditors cite rules as `OVERLAYS-AND-STACKING §N.M` (e.g., §2.3).

## §1 — Overlay selection

**§1.1** A modal dialog MUST be used only for a blocking decision that requires immediate resolution before the user can continue (confirm destructive action, resolve a conflict, mandatory input). Anything else is non-modal.

**§1.2** For contextual detail, secondary tasks, and progressive disclosure, a non-modal surface (popover, drawer, inline expansion) MUST be preferred over a modal.

**§1.3** Deep or long-form content (record detail with multiple sections, full forms with more than ~6 fields on desktop, printable views) MUST live on a page with its own URL, not inside a modal.

**§1.4** Multi-step flows on desktop MUST NOT be implemented as a sequence of modals; use a page or wizard. A single-modal flow with internal steps is acceptable only on mobile-width layouts.

**§1.5** No overlay may open unsolicited on page load or route entry (marketing prompts, "what's new" modals, cookie walls styled as modals). Overlays open only in response to a user action, with the sole exception of a blocking legal/security requirement.

**§1.6** An overlay MUST NOT open another overlay of the same or higher blocking level as its primary interaction pattern (see §7.1 for the nested-modal ban).

## §2 — Modal dialogs

**§2.1** A modal MUST be a semantic `<dialog>` element (shown via `showModal()`) or an element with `role="dialog"` and `aria-modal="true"`. A styled `<div>` with neither fails.

**§2.2** Every modal MUST have a visible heading, and the dialog MUST be labeled by it (`aria-labelledby` pointing to the heading, or `aria-label` matching it).

**§2.3** On open, focus MUST move into the modal — to the first meaningful interactive element, or to the dialog/heading for confirmation dialogs where the destructive button must not be pre-focused.

**§2.4** While open, Tab and Shift+Tab MUST cycle within the modal only; focus never escapes to the page behind.

**§2.5** On close, focus MUST return to the element that opened the modal (or its logical successor if that element was removed).

**§2.6** Non-destructive modals MUST dismiss on both Esc and scrim (backdrop) click.

**§2.7** A modal containing unsaved user input or guarding a destructive action MUST NOT silently discard on Esc/scrim click; it either ignores light dismiss or interposes a confirm step. Committed data is never lost by dismissal.

**§2.8** A modal SHOULD have at most two primary-row actions (confirm + cancel); the confirming button label names the action ("Delete record", not "OK").

**§2.9** Modal width SHOULD be content-appropriate and capped (typically 480–720px for forms, narrower for confirms); a modal MUST NOT span the full desktop viewport.

## §3 — Dismissal rules

**§3.1** Every overlay except tooltips and toasts MUST render a visible, labeled close affordance (an icon button with accessible name "Close" or equivalent) in a consistent position.

**§3.2** Esc MUST dismiss the topmost open overlay, and only the topmost, at every level of the stack.

**§3.3** Dismissing any overlay MUST NOT lose work the user has already committed (saved rows, uploaded files, sent messages). Uncommitted input follows §2.7.

**§3.4** Transient surfaces (menus, popovers, autocomplete lists, date pickers) MUST light-dismiss on outside click or focus loss.

**§3.5** Task surfaces (drawers with forms, multi-field modals) MUST require explicit dismissal (close button, Cancel, or completing the task); outside click alone SHOULD NOT close them when they hold dirty input.

**§3.6** A dismissed overlay MUST fully unmount or be hidden from both the visual and accessibility layers; no ghost overlays intercepting clicks or remaining in the tab order.

## §4 — Drawers & panels

**§4.1** A side drawer/sheet SHOULD be used for contextual detail or editing that benefits from keeping the underlying list or page visible for context.

**§4.2** A drawer that blocks interaction with the page (has a scrim) is modal and MUST satisfy all of §2 and §3 (dialog semantics, focus trap, focus restore, Esc).

**§4.3** A non-modal drawer (no scrim, page remains interactive) MUST NOT trap focus and MUST remain dismissible via its close affordance and Esc while focused.

**§4.4** Drawer width MUST be capped: it SHOULD NOT exceed ~40% of desktop viewport width (or a fixed max around 480–640px); at mobile widths it becomes a full-width sheet.

**§4.5** Whether the drawer overlays the content or pushes it aside MUST be consistent across the application; mixing both behaviors for the same drawer type fails.

**§4.6** A drawer whose content routinely exceeds its height with nested scrolling and multiple sections SHOULD be promoted to a page (see §1.3, §8.5).

## §5 — Popovers & tooltips

**§5.1** A tooltip MUST contain only supplementary text (a name, a hint, a full value); it is never the sole access route to information or actions. Anything interactive inside a "tooltip" makes it a popover and it follows popover rules.

**§5.2** Information required to operate the UI MUST NOT be locked behind hover on a disabled control; disabled-state explanations need a focusable/tappable trigger or adjacent text.

**§5.3** Hover/focus-triggered content MUST satisfy WCAG 1.4.13: dismissible without moving the pointer (Esc), hoverable (pointer can move onto the content without it vanishing), and persistent until dismissed or invalid.

**§5.4** Popover and tooltip positioning MUST flip or shift to stay fully inside the viewport; no clipped or off-screen floating content at any supported viewport size.

**§5.5** Every hover-only interaction MUST have a touch equivalent (tap to open, tap-outside or explicit control to close); hover-gated info that is unreachable on touch devices fails.

**§5.6** A popover with interactive content MUST be reachable in tab order from its trigger, and closing it returns focus to the trigger.

**§5.7** Tooltips MUST NOT open on their own timer, follow the cursor, or exceed roughly two lines of text; longer explanations belong in a popover or inline help.

## §6 — Toasts & snackbars in the stack

**§6.1** Toasts MUST be non-blocking: they never take focus, never require interaction to proceed, and are announced via a live region (`role="status"`; `role="alert"` only for errors).

**§6.2** Toast placement MUST NOT cover primary page actions, sticky action bars, or the control the user just used; pick a corner/edge that stays clear of the workflow.

**§6.3** The application MUST maintain a single toast slot (or a strict small cap) with queueing; simultaneous walls of stacked toasts fail.

**§6.4** A toast MUST NOT be the only confirmation of a destructive or irreversible outcome, and any action inside a toast (e.g., Undo) MUST have a non-toast alternative since toasts expire.

**§6.5** Auto-dismiss timing MUST be content-proportional (minimum ~5s for text with an action) and pause on hover/focus; errors requiring action SHOULD persist until dismissed.

**§6.6** Toasts render in the top layer above modals and drawers but MUST never intercept pointer events outside their own bounds.

## §7 — Stacking discipline

**§7.1** At most one modal is open at any time. A flow needing a second blocking surface MUST replace the current modal's content (or swap modals) or expand inline — never render a modal on top of a modal.

**§7.2** The application MUST define a single z-index ladder as named tokens (e.g., `--z-sticky < --z-dropdown < --z-drawer < --z-modal < --z-toast < --z-tooltip`), and all floating surfaces use tokens from it.

**§7.3** Arbitrary literal z-index values (`9999`, `2147483647`, ad-hoc `z-index: 1050`) in component styles fail; every stacking value traces to a ladder token.

**§7.4** Exactly one scrim is visible at a time, owned by the topmost modal surface; stacked or doubled scrims (darker-than-designed backdrop) fail.

**§7.5** Transient surfaces opened from inside an overlay (a select dropdown inside a modal, a tooltip inside a drawer) MUST render above that overlay and MUST NOT be clipped by its `overflow` container.

**§7.6** Sticky page chrome (headers, sticky table headers, floating action buttons) MUST sit below all overlay surfaces in the ladder; a page header bleeding through a modal or drawer fails.

**§7.7** Opening an overlay MUST NOT visually shift or reflow the underlying page except for documented push-drawer behavior (§4.5) and scrollbar compensation (§8.2).

## §8 — Scroll & viewport behavior

**§8.1** While a modal (or modal drawer) is open, body scroll MUST be locked; wheel, touch, and keyboard scrolling MUST NOT move the page behind the scrim.

**§8.2** Scroll locking MUST compensate for the removed scrollbar (padding/`scrollbar-gutter`) so page content does not shift horizontally on open, and MUST restore the exact scroll position on close.

**§8.3** Overlay content taller than the viewport MUST scroll internally, with the header (title/close) and footer (actions) remaining visible; the actions row is never scrolled out of reach.

**§8.4** On mobile, overlays MUST respect safe-area insets and the on-screen keyboard: the focused input and the primary action remain visible when the keyboard is open.

**§8.5** An overlay that regularly requires substantial internal scrolling on desktop (content several viewports tall) SHOULD be a page instead (§1.3).

**§8.6** Full-screen takeover overlays on mobile MUST behave like pages: hardware/browser Back closes them rather than navigating away from the app.

## §9 — Overlay accessibility

**§9.1** While a modal is open, all background content MUST be inert — via native `<dialog>`/top-layer semantics, the `inert` attribute, or `aria-hidden="true"` on siblings — so screen readers and Tab cannot reach it.

**§9.2** Opening an overlay MUST be announced: focus moving into a labeled dialog (§2.2–2.3) for modals, an appropriate live region for non-focus-taking surfaces (§6.1).

**§9.3** Overlay enter/exit transitions MUST respect `prefers-reduced-motion`: no large slides, zooms, or scrim fades beyond a simple opacity change when reduced motion is set.

**§9.4** Overlay open/close animations MUST be short (roughly 150–300ms) and MUST NOT delay interactivity; controls are operable as soon as the surface is visible.

**§9.5** Interactive targets inside overlays follow the same size rules as the page (minimum ~24px CSS, ~44px on touch); the close icon button is a frequent offender and MUST meet the touch minimum.

**§9.6** Scrim contrast and overlay elevation MUST make the active surface unambiguous; overlay text/controls meet the same contrast ratios as page content — the scrim does not excuse low-contrast overlay chrome.

**§9.7** Overlays MUST remain fully operable by keyboard alone: open from trigger, complete the task, dismiss, and land back on the trigger without a pointer.

## Review checklist

- [ ] Every modal in the audited screens guards a genuinely blocking decision; contextual detail uses popover/drawer/inline instead (§1.1, §1.2)
- [ ] No deep content, long forms, or desktop multi-step flows live in modals; they have their own pages (§1.3, §1.4)
- [ ] No overlay opens unsolicited on page load or route entry (§1.5)
- [ ] Modals use `<dialog>`/`showModal()` or `role="dialog"` + `aria-modal="true"`, labeled by their visible heading (§2.1, §2.2)
- [ ] Focus enters the modal on open, is trapped while open, and returns to the trigger on close (§2.3–§2.5)
- [ ] Esc and scrim click dismiss non-destructive modals; dirty/destructive modals confirm before discarding (§2.6, §2.7, §3.3)
- [ ] Every non-transient overlay shows a labeled close button, and Esc dismisses only the topmost surface (§3.1, §3.2)
- [ ] Transient surfaces light-dismiss on outside click; task surfaces require explicit dismissal when dirty (§3.4, §3.5)
- [ ] Modal drawers meet full dialog rules; drawer widths are capped and push-vs-overlay behavior is consistent (§4.2, §4.4, §4.5)
- [ ] Tooltips carry only supplementary text, meet WCAG 1.4.13 (dismissible, hoverable, persistent), and every hover interaction has a touch equivalent (§5.1, §5.3, §5.5)
- [ ] Popovers and tooltips reposition to stay fully within the viewport at all supported sizes (§5.4)
- [ ] Toasts are non-blocking, announced via live region, never cover primary actions, and use a single queued slot (§6.1–§6.3)
- [ ] No toast is the sole confirmation of a destructive outcome; toast actions have non-toast alternatives (§6.4)
- [ ] Only one modal at a time anywhere in the app — no nested modals, one scrim owned by the top surface (§7.1, §7.4)
- [ ] All floating surfaces take z-index from the named ladder tokens; no literal 9999-style values in styles (§7.2, §7.3)
- [ ] Body scroll locks under modals without horizontal shift and restores exactly on close; tall overlay content scrolls internally with header/actions pinned (§8.1–§8.3)
- [ ] Mobile overlays respect safe areas and the keyboard; full-screen takeovers close on Back (§8.4, §8.6)
- [ ] Background is inert while a modal is open, transitions respect reduced motion, and every overlay is fully keyboard-operable with compliant touch targets (§9.1, §9.3, §9.5, §9.7)
