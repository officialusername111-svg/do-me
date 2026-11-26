# MOTION — animation, transitions, and motion-safety rules

This rulebook governs all interface motion: transitions, animations, loading indicators, scroll effects, and attention cues on web apps (server-rendered or static HTML+CSS+JS, ASP.NET Razor, desktop and mobile web). It is normative — rules use MUST/SHOULD/AVOID language and each is auditable as a yes/no finding. Cite rules as "MOTION §2.3".

## §1 — Purpose test

**§1.1** Every animation MUST serve at least one of three purposes: explain a state change, preserve spatial context, or direct attention. Motion with no assignable purpose is a defect.

**§1.2** Motion MUST NOT delay task completion. If removing an animation lets the user act sooner with no loss of comprehension, remove it.

**§1.3** Decorative motion on task-critical surfaces (forms, tables, data entry, approval flows) is AVOID. Internal and records tools default to less motion, not more.

**§1.4** An element MUST NOT animate merely because the framework or library animates it by default. Defaults are choices; audit them like any other rule.

**§1.5** When two designs communicate equally well, the one with less motion wins. The burden of proof is on adding motion, never on removing it.

## §2 — Duration & distance

**§2.1** UI transitions MUST run 100–300ms. Micro-interactions (hover, toggle, checkbox): 100–150ms. Standard transitions (dropdown, tooltip, tab switch): 200–250ms. Large surfaces (modal, drawer, page-level panel): 250–350ms.

**§2.2** Duration MUST scale with distance and size: a full-height drawer may take longer than a 24px checkbox tick. Small elements with long durations feel broken.

**§2.3** No user-blocking animation may exceed 400ms. If the user must wait for motion to finish before acting, 400ms is the hard ceiling.

**§2.4** Hot paths repeated per keystroke, per scroll frame, or per row hover MUST NOT animate (or MUST complete ≤100ms with no queueing). Typing in a filtered search box must never wait for transitions.

**§2.5** Durations MUST come from a shared token set (e.g., `--duration-fast/base/slow`), not ad-hoc literals scattered per component.

**§2.6** The same interaction MUST use the same duration everywhere in the product. Two dropdowns with different open speeds is a defect.

## §3 — Easing

**§3.1** Entrances MUST use ease-out (fast start, gentle settle). Elements arriving on screen decelerate.

**§3.2** Exits MUST use ease-in or ease-in-out. Elements leaving accelerate away; they do not drift out slowly.

**§3.3** Easing curves MUST be defined as tokens (e.g., `--ease-out: cubic-bezier(0, 0, 0.2, 1)`) and reused; raw `cubic-bezier()` literals repeated per rule are a defect.

**§3.4** Linear easing is permitted ONLY for continuous, mechanical motion: progress bars, spinner rotation, opacity-only crossfades, marquee-class movement. Linear on positional UI transitions is a defect.

**§3.5** Bounce, elastic, spring-overshoot, and wobble easings are AVOID on serious or formal products (finance, public-sector, records, approvals). If the screen handles money, taxes, or legal records, nothing bounces.

**§3.6** The default browser `ease` keyword SHOULD NOT be relied on implicitly; every transition declares its curve.

## §4 — Performance

**§4.1** Animations MUST animate only `transform` and `opacity`. These are compositor-friendly and skip layout/paint.

**§4.2** Layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `flex-basis`) MUST NOT be animated on interactive surfaces. Use `transform: scale()/translate()` equivalents, or the FLIP technique.

**§4.3** `box-shadow`, `filter`, and `background-position` animations are AVOID; if a shadow must appear to change, crossfade a pseudo-element's opacity instead.

**§4.4** `will-change` MUST be used sparingly — applied just before an animation and removed after, or limited to a handful of persistent elements. Blanket `will-change: transform` on lists is a defect.

**§4.5** Any animation that cannot hold 60fps on the target hardware MUST be simplified or removed. Janky motion is worse than no motion.

**§4.6** JavaScript-driven animation MUST use `requestAnimationFrame` or the Web Animations API — never `setInterval`/`setTimeout` loops mutating style per tick.

**§4.7** Animations on offscreen or `display:none` elements MUST NOT keep running (pause loops when the tab or element is hidden).

## §5 — Entrance/exit choreography

**§5.1** Exits MUST be faster than entrances (roughly 20–30% shorter). Users asked for the thing to go away; get it gone.

**§5.2** Elements that belong together (a card and its shadow, a menu and its caret, a label and its field) MUST move as one group — a single animated container, not independently timed parts.

**§5.3** Stagger effects MUST be limited to ≤5 items with ≤50ms between items. Staggering a 30-row table is a defect; the last row would land seconds late.

**§5.4** Every A→B transition MUST be interruptible and reversible mid-flight: hovering off during a hover-in animation reverses from the current position, it does not finish then reverse, and it does not queue.

**§5.5** Rapid repeated triggers (fast open/close, double hover) MUST NOT queue animations or leave the element in a broken intermediate state.

**§5.6** Content entering with the page load SHOULD NOT animate in by default; page-load entrance choreography is reserved for genuinely new or noteworthy content, not every render.

## §6 — Attention & continuity

**§6.1** Expand/collapse and open-from-source interactions SHOULD use shared-element continuity: the detail visibly grows from the element that triggered it, preserving the user's sense of place.

**§6.2** Attention-pulling motion (pulse, shake, flash, glow) MUST be reserved for errors and critical alerts — never for marketing emphasis, upsells, or "look here" nudges on routine UI.

**§6.3** Attention animations MUST run at most one cycle (e.g., one shake on invalid submit) and then stop. Repeating pulses on a static screen are a defect.

**§6.4** Nothing may loop indefinitely except active loading/progress indicators. When loading ends, its animation ends.

**§6.5** At most one attention animation may run at a time; two elements shaking or pulsing simultaneously cancel each other out and both fail the purpose test (§1.1).

**§6.6** Motion MUST NOT be the only signal of a state change; every animated cue has a persistent static equivalent (color, icon, text) once motion completes (supports §9.1).

## §7 — Loading & progress motion

**§7.1** Skeleton shimmer MUST be subtle and slow: low-contrast gradient, cycle ≥1.5s. Fast, bright shimmer reads as glitching.

**§7.2** Skeletons MUST match the layout they are placeholding; content MUST NOT jump or reflow when real data replaces the skeleton.

**§7.3** Spinners MUST rotate at a steady rate with linear or smoothly-eased rotation — no jitter, no stepped frames, no variable speed.

**§7.4** Determinate progress bars MUST NOT move backwards. If the estimate shrinks, hold position until real progress catches up.

**§7.5** Fake progress (bars that crawl on a timer unrelated to real work) is AVOID. If progress is unknowable, use an indeterminate indicator and say what is happening.

**§7.6** Loading indicators MUST NOT appear for waits under ~150ms; flashing a spinner for a fast response adds perceived latency. Delay the indicator's appearance instead.

**§7.7** A loading state MUST resolve to exactly one of: content, an empty state, or an error state — the indicator never spins forever on failure.

## §8 — Scroll-linked motion

**§8.1** Reveal-on-scroll effects MUST NOT hide content from users who don't scroll, use keyboard navigation, or print. Content starts present; the effect is enhancement only.

**§8.2** Scroll hijacking is a defect: scripts MUST NOT alter scroll speed, snap the user to positions they didn't choose, or take over wheel/touch input for choreographed sequences.

**§8.3** Parallax MUST be shallow (small offset ratios), limited to non-essential decoration, and disabled under reduced motion (§9.1).

**§8.4** Smooth scrolling is permitted ONLY for in-page anchor navigation, and MUST be suppressed under `prefers-reduced-motion` (`scroll-behavior: auto`).

**§8.5** Scroll handlers driving motion MUST be passive and rAF-throttled; per-scroll-event style mutation without batching is a defect (see §2.4, §4.6).

**§8.6** Sticky/fixed elements MUST NOT animate their own position while the user scrolls (e.g., headers that slide in and out on every direction change more than once per gesture).

## §9 — Reduced motion & vestibular safety

**§9.1** Every non-essential animation MUST honor `prefers-reduced-motion: reduce`: replace movement with an opacity crossfade or an instant state change. The information conveyed by the motion MUST survive its removal.

**§9.2** Reduced motion means reduced, not broken: elements still appear, disappear, and change state — they just don't travel, scale dramatically, or spin.

**§9.3** Large-scale zoom, full-viewport panning, parallax, spinning, and swirling effects are vestibular triggers and MUST NOT be used at viewport scale — under any preference setting.

**§9.4** Nothing may flash more than 3 times per second (WCAG 2.3.1). This includes blinking cursors on custom elements, alert flashes, and shimmer at high contrast.

**§9.5** Essential motion exempt from §9.1 is limited to: functional loading indicators and motion that itself carries meaning with no static equivalent. When in doubt, it is not essential.

**§9.6** Autoplaying moving content (carousels, video backgrounds, tickers) longer than 5 seconds MUST have a visible pause/stop control (WCAG 2.2.2) and MUST NOT autoplay under reduced motion.

**§9.7** The reduced-motion path MUST be implemented globally (a media-query block or token switch), not re-decided per component — one missed component fails the audit.

## Review checklist

- [ ] Every animation names a purpose: state change, context, or attention (§1.1)
- [ ] No motion delays task completion or gates user action beyond 400ms (§1.2, §2.3)
- [ ] Durations fall in the 100–350ms bands appropriate to element size (§2.1, §2.2)
- [ ] Per-keystroke and per-scroll hot paths do not animate (§2.4, §8.5)
- [ ] Durations and easing curves come from shared tokens, applied consistently (§2.5, §2.6, §3.3)
- [ ] Entrances ease-out, exits ease-in/ease-in-out, and exits are faster (§3.1, §3.2, §5.1)
- [ ] No bounce/elastic easing on formal or record-keeping screens (§3.5)
- [ ] Only transform and opacity are animated; no layout-property animation (§4.1, §4.2)
- [ ] will-change is scoped and temporary; JS motion uses rAF/WAAPI (§4.4, §4.6)
- [ ] Grouped elements move as one; staggers are ≤5 items at ≤50ms (§5.2, §5.3)
- [ ] Transitions are interruptible and reversible with no queueing (§5.4, §5.5)
- [ ] Pulse/shake/flash appears only on errors or critical alerts, one cycle max (§6.2, §6.3)
- [ ] Nothing loops indefinitely except active loading indicators (§6.4)
- [ ] Skeletons match final layout; spinners steady; progress never regresses; no fake progress (§7.2, §7.3, §7.4, §7.5)
- [ ] Loading indicators delay ~150ms and always resolve to content, empty, or error (§7.6, §7.7)
- [ ] No scroll hijacking; reveal-on-scroll never hides content from non-scrollers (§8.1, §8.2)
- [ ] prefers-reduced-motion swaps movement for opacity/instant change globally, information intact (§9.1, §9.7)
- [ ] No viewport-scale zoom/parallax/spin; no flashing >3/sec; autoplay >5s has a pause control (§9.3, §9.4, §9.6)
