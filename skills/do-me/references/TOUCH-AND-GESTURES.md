# TOUCH-AND-GESTURES — Touch targets, gestures, and pointer-input rules for multi-input web UIs

This rulebook governs everything the user touches, taps, swipes, drags, hovers, or points at: target sizing and spacing, reachability, hover independence, gesture design, touch feedback, scroll behavior, pointer cancellation, viewport/zoom policy, and input plurality. It applies to server-rendered and static web UIs (ASP.NET Razor, HTML+CSS+JS) on desktop and mobile browsers. It is normative: rules use MUST / SHOULD / AVOID language and are written as auditable yes/no statements. Cite rules as `TOUCH-AND-GESTURES §N.M` (e.g., TOUCH-AND-GESTURES §2.3).

## §1 — Target size & spacing

**§1.1** Every interactive target (buttons, icon buttons, checkboxes, radio inputs, select triggers, row actions, pagination controls, tab headers) MUST have a hit area of at least 44×44 CSS pixels on touch-capable layouts (WCAG 2.5.5 AAA basis).

**§1.2** No interactive target may fall below the 24×24 CSS pixel absolute floor in any layout, including dense desktop tables (WCAG 2.5.8 AA).

**§1.3** Adjacent interactive targets MUST be separated by at least 8px of non-interactive space, or their combined hit areas must not overlap. Icon rows (edit/delete/view in a table cell) are the primary audit site.

**§1.4** A small visual glyph (16px icon, 12px close ×) MUST get its hit area from padding or a positioned pseudo-element, not from enlarging the glyph. Audit the computed hit box, not the rendered artwork.

**§1.5** Inline text links within flowing body copy are exempt from §1.1. Repeated or standalone icon actions, list-item chevrons, and links styled as buttons are NOT exempt.

**§1.6** Checkbox and radio inputs MUST have their `<label>` bound (`for`/`id` or wrapping) so the label text extends the hit area; a bare 13px native checkbox as the sole target fails.

**§1.7** Table rows that act as links SHOULD make the whole row (or a full-height primary cell) the target, not only a small text fragment inside it.

## §2 — Reach & placement

**§2.1** On mobile layouts, the screen's primary action (submit, save, next) MUST sit in the lower half of the viewport — bottom-fixed bar, bottom sheet, or end-of-form position — not solely in a top app bar.

**§2.2** Destructive actions (delete, discard, remove) MUST NOT be placed directly adjacent to high-frequency actions in the natural tap path (e.g., delete beside submit, or beside the keyboard's dismiss zone).

**§2.3** Sticky bottom bars and floating action buttons MUST respect device safe-area insets (`env(safe-area-inset-bottom)`); controls may not sit under the home indicator or gesture bar.

**§2.4** Frequent or essential actions MUST NOT live only in the top corners of a mobile layout; top corners are reserved for secondary navigation (back, close, overflow menu).

**§2.5** Fixed or floating elements MUST NOT cover the last item of scrollable content; scrollable containers need end padding equal to the overlay height.

**§2.6** Swipeable or horizontally scrollable regions SHOULD NOT place their only interactive controls at the extreme screen edges where OS edge-swipe gestures (back navigation) intercept the touch.

## §3 — Hover independence

**§3.1** No information or function may be available only on hover. Every hover-revealed menu, tooltip, or action button MUST have a touch and keyboard path to the same content (WCAG 1.4.13 context).

**§3.2** Row-action buttons revealed on `:hover` (edit/delete appearing when the mouse enters a table row) MUST also be visible or reachable on touch — always-visible on coarse pointers, or exposed via an explicit overflow control.

**§3.3** Dropdown menus MUST open on click/tap or Enter/Space, not solely on `mouseenter`; hover-open is permitted only as an enhancement layered over a working click-open.

**§3.4** Every `:hover` style that signals interactivity MUST have a `:focus-visible` equivalent of at least equal salience. Audit CSS: a `:hover` rule on an interactive element without a matching focus rule fails.

**§3.5** Tooltips carrying required information (truncated text, icon meaning, validation detail) MUST be triggerable by focus and by tap, and MUST be dismissible without moving the pointer (Esc or tap-away).

**§3.6** `title` attributes MUST NOT be the sole carrier of essential information; they are invisible to touch and unreliable for keyboard users.

## §4 — Gestures

**§4.1** Every path-based or multipoint gesture (swipe, drag, pinch, two-finger scroll, long-press) MUST have a visible single-tap or single-click alternative that achieves the same result (WCAG 2.5.1).

**§4.2** No custom gesture may be the sole means of access to any function. Long-press-only context menus, pinch-only zoom of a chart, and swipe-only tab switching all fail.

**§4.3** Drag-and-drop operations (reordering lists, moving items between columns, sliders) MUST offer a non-drag fallback: move up/down buttons, a "move to…" menu, or direct numeric input (WCAG 2.5.7).

**§4.4** Gesture affordances MUST be discoverable: swipeable panels show a partial peek of the next item or an explicit handle/grip; invisible gesture surfaces with no visual cue fail.

**§4.5** Long-press MUST NOT trigger destructive or committing actions; it may only open a menu or preview from which the action is a separate explicit tap.

**§4.6** Gestures MUST NOT conflict with native browser/OS gestures: no horizontal swipe handlers on full-width surfaces that swallow edge-swipe back, and no touch handlers that block vertical scroll on content regions (`touch-action` audited accordingly).

## §5 — Touch feedback

**§5.1** Every interactive element MUST show a visible pressed state within 100ms of touch-down: `:active` style, ripple, scale, or background shift. An element visually identical while pressed fails.

**§5.2** Tap response MUST NOT incur legacy 300ms click-delay patterns; the viewport meta with `width=device-width` MUST be present, and no double-tap-to-zoom-dependent handlers may gate single taps.

**§5.3** Activation MUST occur on touch-release (touchend/click), and moving the finger off the target before release MUST cancel it — the native button behavior. Custom `touchstart`-fired actions fail (see also §7.1).

**§5.4** Disabled-looking controls MUST NOT silently swallow taps; if a control is temporarily unavailable, tapping it SHOULD produce feedback (message, shake, tooltip) explaining why.

**§5.5** Actions with latency over 400ms MUST show immediate acknowledgment (spinner in button, optimistic state, progress cue) so the user does not re-tap; duplicate-submit MUST be guarded.

## §6 — Scrolling & swiping

**§6.1** Horizontal carousels and scrollers MUST visibly cut off a partial next item (or show position indicators plus arrows) so scrollability is evident, and MUST support native touch scroll and mouse/keyboard operation.

**§6.2** Swipe-to-action (swipe-to-delete, swipe-to-archive) MUST be paired with a visible button alternative for the same action, and destructive swipes MUST offer undo (§7.3).

**§6.3** Scroll hijacking is prohibited: no overriding of scroll speed, direction, or paging on the main document, and no `preventDefault` on wheel/touchmove for the page body.

**§6.4** Pull-to-refresh MUST only be attached to feed-like content, MUST not be the only refresh path, and MUST NOT be accidentally triggerable during normal upward overscroll of non-feed pages.

**§6.5** Nested scroll regions (scrollable table inside a scrollable page) MUST NOT trap the user: reaching the inner region's end hands scrolling back to the page, and the inner region is keyboard-scrollable (focusable with visible focus).

**§6.6** Momentum and overscroll behavior SHOULD remain native; `overscroll-behavior` may contain scroll chaining but MUST NOT disable scrolling of the region itself.

## §7 — Pointer cancellation & errors

**§7.1** No action may commit on the down-event (mousedown/touchstart/pointerdown). Completion happens on up, and moving away before release aborts (WCAG 2.5.2). Exception: keyboard-emulating controls (piano keys, game pads) where down-event behavior is essential.

**§7.2** Destructive touch actions MUST require either a confirmation step or an undo affordance — never bare one-tap permanent deletion.

**§7.3** Undo, where offered, MUST persist long enough to act on (≥5 seconds visible, or reachable afterward) and MUST itself meet §1 target sizing.

**§7.4** A mis-tap MUST be recoverable in at most one action: dialogs opened by accident close with one tap/Esc, accidental navigation offers back, accidental selection toggles off with the same tap.

**§7.5** Tapping outside a modal, sheet, or menu SHOULD dismiss it without side effects; outside-tap MUST never activate an element underneath the just-dismissed layer (tap-through fails).

## §8 — Viewport & zoom

**§8.1** Pinch-zoom MUST never be disabled: the viewport meta MUST NOT contain `user-scalable=no` or a `maximum-scale` below 5.0. This is an automatic audit failure wherever found.

**§8.2** Text inputs, selects, and textareas MUST have a computed font-size of at least 16px on mobile layouts, so iOS Safari does not force-zoom on focus and trap the user zoomed-in.

**§8.3** All content and functionality MUST remain available at 320px viewport width and 200% zoom without horizontal scrolling of the page body (WCAG 1.4.10); only intentionally 2D content (data tables, maps, diagrams) may scroll in its own container.

**§8.4** Fixed-position chrome (headers, bottom bars, FABs) MUST NOT consume so much height at 200% zoom that content becomes unreadable or unreachable; combined fixed chrome SHOULD stay under 30% of viewport height when zoomed.

**§8.5** Zooming or rotating the device MUST NOT lose user state (form input, scroll position, open dialogs); orientation MUST NOT be locked (WCAG 1.3.4).

## §9 — Device & input plurality

**§9.1** Interfaces MUST be built for coexisting inputs — touch, mouse, keyboard, stylus — on the same device. Never branch on user-agent "is mobile" to decide interaction model; detect capability (`pointer`, `hover`, `any-pointer` media queries) instead.

**§9.2** Layouts SHOULD use `@media (pointer: coarse)` (or default to touch-safe sizing) to enlarge targets and spacing; hover-dependent enhancements gate on `@media (hover: hover)`.

**§9.3** Touch optimization MUST NOT degrade keyboard operability: every touch-reachable action remains reachable and operable by Tab/Enter/Space/arrows, in a logical order, with visible focus.

**§9.4** Handlers SHOULD use pointer events (or paired touch+mouse with correct de-duplication) so hybrid devices (touchscreen laptops, stylus tablets) get consistent behavior; touch-only handlers that ignore mouse fail.

**§9.5** Nothing may assume a hover-capable fine pointer exists (§3), and nothing may assume touch exists: touch-only affordances (swipe hints, pull-to-refresh) MUST degrade to visible controls on mouse/keyboard environments.

## Review checklist

- [ ] All interactive targets are ≥44×44px on touch layouts; none anywhere fall below 24×24px (§1.1, §1.2)
- [ ] Adjacent targets have ≥8px separation; table icon-action rows verified (§1.3)
- [ ] Small glyphs get padded hit areas; checkboxes/radios have bound labels extending the target (§1.4, §1.6)
- [ ] Mobile primary action sits in the thumb zone; destructive actions are out of the natural tap path (§2.1, §2.2)
- [ ] Bottom bars/FABs respect safe-area insets and never cover the last scrollable item (§2.3, §2.5)
- [ ] No content or function is hover-only; hover-revealed row actions have a touch path (§3.1, §3.2)
- [ ] Menus open on click/tap and keyboard, not solely on mouseenter (§3.3)
- [ ] Every :hover affordance has a :focus-visible equivalent; no essential info lives only in `title` (§3.4, §3.6)
- [ ] Every swipe/drag/pinch/long-press has a visible single-tap alternative; drag has a non-drag fallback (§4.1, §4.3)
- [ ] Gesture surfaces are discoverable (peek, handle) and don't fight native scroll or edge-swipe (§4.4, §4.6)
- [ ] Pressed state visible within 100ms; activation on release with drag-away cancel (§5.1, §5.3, §7.1)
- [ ] Slow actions acknowledge immediately and guard against duplicate taps (§5.5)
- [ ] Carousels show a partial next item and support native scroll; no scroll hijacking anywhere (§6.1, §6.3)
- [ ] Swipe-to-action is paired with a visible button and undo; destructive taps confirm or offer undo (§6.2, §7.2)
- [ ] Mis-taps recover in one action; outside-tap dismissal never taps through (§7.4, §7.5)
- [ ] Viewport meta allows pinch-zoom (no user-scalable=no / maximum-scale<5) (§8.1)
- [ ] Inputs are ≥16px font on mobile; page usable at 320px width and 200% zoom without body horizontal scroll (§8.2, §8.3)
- [ ] Capability detection (pointer/hover media queries) used instead of device sniffing; keyboard operability fully preserved (§9.1, §9.2, §9.3)
