# Dispatching the bench — Medium+ dispatch details and the enforcer gate mechanics

(Read when design-me work is Medium+ scope, or whenever a reference-enforcer gate is in play.
Moved verbatim from SKILL.md in the 2026-08-06 slimming. This file is the single home of the
enforcer cycle-cap mechanics — SKILL.md and DISPATCH.md point here.)

Trivial and Small work stays in-thread — you design, build, and self-check directly. For **Medium+
scope** (multi-view work, a redesign across pages, parallel workstreams), dispatch the UI bench per
`do-me`'s `references/DISPATCH.md` registry:

- **ux-ui-designer** — pre-build, only when layout/flow genuinely changes: flows, wireframes,
  IA for records-heavy screens. Receives the scoped task and named goals; returns the flow spec /
  low-fi arrangement for you to approve into the build.
- **frontend-developer** — the build at scale. Receives the scoped task, the approved direction or
  design spec, the UI-only boundary, and the states to handle; returns the standard report
  (status / changes / evidence / assumptions / proposals).
- **frontend-tester** — the verify pass when the surface warrants independent evidence. Receives
  what changed and the acceptance/spec states; returns pass/fail with evidence (read-only toward
  implementation — its defects come back as findings, not patches).
- **reference-enforcer** — the visual-fidelity **hard gate**, dispatched at verify whenever the
  concern carries a reference (attached image *or* a live URL *or* a reference spec produced at
  intake) — every tier, Trivial included (the gate is one dispatch, not a cycle; it never inflates
  the tier). Receives the reference source, the **reference spec** from intake, any user strictness
  note, the built surface + how to run the app, and a viewport hint; returns PASS/FAIL/BLOCKED with
  a ranked discrepancy list and screenshot evidence.

  **Discrepancies must be measurable, not impressionistic.** "Spacing feels off" is not a finding;
  "card padding 16px, spec 24px" is. Report each as `property · built value · spec value · delta`,
  and rank by visual weight (type scale and density outrank border radius). Default tolerances:
  type sizes and spacing exact to the spec's scale; color exact; radius ±2px; shadow and motion by
  described intent. The user's strictness note overrides (sketch/wireframe → structure only;
  hi-fi mockup/screenshot → also palette, typography feel, spacing rhythm).

  A FAIL loops the work back to the builder **with the measured deltas** (not the image alone), then
  re-dispatches the enforcer — capped at 3 enforcer cycles.

  **Cap behavior depends on whether the surface is visual-led.** For internal/CRUD surfaces, the cap
  resolves as today: mark `unresolved`, log to the review packet with the last list and screenshots,
  continue. For **visual-led surfaces** — marketing sites, landing pages, portfolios, game UI,
  anything where appearance *is* the requirement — an unresolved visual gate means the deliverable
  failed its actual purpose: **escalate to the human even in autonomous mode**, with the last
  discrepancy list and screenshots. Shipping a visually-wrong marketing page unattended is worse
  than pausing.

  You never self-certify similarity when a reference exists — the gate rules.

Dispatched specialists run headless: they never ask the user questions; their assumptions and open
questions come back in the report, and **you** escalate what needs a human. You remain the owner of
the four-section output contract — dispatching the work doesn't delegate the accountability.
