# STATES-AND-FEEDBACK — UI states, loading, errors, and user feedback

This rulebook governs how screens represent data states (idle, loading, empty, error, success), how the UI acknowledges user actions, and which surface (inline, toast, banner, modal) carries each kind of feedback. It applies to every data-driven view and every action control in the audited application. It is normative: rules use MUST / SHOULD / AVOID language and are written as auditable yes/no statements. Cite rules as `STATES-AND-FEEDBACK §N.M` (e.g., "STATES-AND-FEEDBACK §2.3").

## §1 — The five states

**§1.1** Every data-driven view MUST have an explicit design for all five states: idle, loading, empty, error, and success (populated). A view that only renders the happy path fails this rule.

**§1.2** Empty, error, and zero-results MUST be visually and textually distinct states. "No records found" after a search is not the same state as "you have no records yet" or "records failed to load."

**§1.3** A view MUST never render a blank region, `undefined`, `null`, `NaN`, or placeholder tokens (`{{name}}`, `--`) in place of a designed state.

**§1.4** State transitions MUST be deterministic: the view shows exactly one of the five states at a time; loading and error indicators MUST NOT persist alongside rendered data unless explicitly marked as a refresh (see §7.3).

**§1.5** Partial-failure views (some panels loaded, one failed) MUST scope the error to the failed region, not blank or fail the entire screen.

**§1.6** Filters, tabs, and pagination MUST preserve correct state rendering — switching a tab to an unloaded dataset shows the loading state, not the previous tab's stale data.

## §2 — Loading

**§2.1** Skeleton screens MUST match the final layout's structure (same regions, approximate heights, same column count). A skeleton that does not resemble the destination fails this rule.

**§2.2** Skeletons are for page/section content; spinners are for user-triggered actions and indeterminate inline waits. AVOID full-page spinners where a skeleton is feasible.

**§2.3** Latency budgets MUST be respected: under 100ms show nothing; under 1s a spinner is optional; over 1s a visible progress affordance is required; over 10s show progress plus a cancel or abandon path.

**§2.4** Content arrival MUST NOT shift layout: reserve space via skeletons, fixed dimensions, or `aspect-ratio`/`min-height` so text and controls do not jump when data lands.

**§2.5** Loading indicators MUST NOT flash: if content is likely to arrive within ~300ms, delay the indicator's appearance; once shown, keep it visible a minimum ~300–500ms to avoid a flicker.

**§2.6** A control that triggers a request MUST show a localized busy indication (button spinner, disabled + label change) rather than only a distant or global indicator.

**§2.7** Repeat visits SHOULD render cached or last-known data immediately with a refresh indicator, rather than a full loading state, where the data model permits.

## §3 — Empty states

**§3.1** Three empty cases MUST be distinguished and worded differently: first use (never had data), cleared (had data, now none), and no-results (filter/search matched nothing).

**§3.2** Every empty state MUST contain, at minimum: a plain-language statement of what is empty and why, plus the primary action that fills it (e.g., "No assessments yet — Add assessment"). A bare "No data" fails this rule.

**§3.3** No-results empty states MUST echo the active query or filters and offer a one-click way to clear or broaden them.

**§3.4** First-use empty states SHOULD teach: one or two sentences of guidance or a pointer to where records come from, especially for non-technical operators.

**§3.5** Empty states MUST NOT render the surrounding chrome as if data existed — hide or disable bulk actions, export, and pagination that operate on zero rows.

**§3.6** AVOID illustration-only empty states; imagery is optional decoration, the text and action are mandatory.

## §4 — Errors

**§4.1** Every error message MUST answer three questions: what happened, why (in user terms), and what to do next. A message answering fewer than three fails this rule.

**§4.2** Errors MUST appear inline, adjacent to their cause: field errors at the field, row errors at the row, section errors in the section. A toast or top-of-page banner alone for a field-level fault fails this rule.

**§4.3** Transient failures (network, timeout, 5xx) MUST offer a retry affordance that re-attempts without losing user input or context.

**§4.4** Raw exception text, stack traces, SQL errors, HTTP status jargon, or correlation GUIDs MUST NOT appear as the user-facing message. A support/reference code MAY appear secondarily.

**§4.5** Errors MUST never dead-end: every error state includes at least one working exit (retry, back, home, contact/support path). A blank error page with no navigation fails this rule.

**§4.6** Error tone MUST be neutral and non-blaming ("Couldn't save the record" not "You entered invalid data"), and MUST NOT joke in consequential contexts (payments, assessments, legal records).

**§4.7** Errors that destroy work are prohibited: on submit failure the form MUST retain all entered values.

**§4.8** Validation errors and system errors MUST be visually distinct; a server outage must not be styled as if the user filled a field wrong.

## §5 — Success & acknowledgment

**§5.1** Every user action MUST produce perceivable acknowledgment within 100ms — a pressed state, spinner, disabled control, or optimistic update. A toast alone arriving later does not satisfy this; the immediate state change does.

**§5.2** Successful mutations MUST be confirmed by visible result: the new/updated record appears, the deleted row leaves, or an explicit confirmation is shown. Silent success fails this rule.

**§5.3** Optimistic UI MAY be used only when failure is rare and reversible; the design MUST include a rollback that restores prior state and explains the failure (per §4.1) if the request fails.

**§5.4** Optimistic updates MUST NOT be used for irreversible or high-stakes operations (payments, legal or official submissions, deletions without undo) — those wait for server confirmation.

**§5.5** Submit controls MUST guard against double-submission: disable on first activation or make the operation idempotent. Duplicate records from double-click fail this rule.

**§5.6** Success feedback intensity MUST match action weight: inline state change for minor edits; confirmation message for submissions; a dedicated confirmation view (with reference number where applicable) for transactions.

**§5.7** After a successful destructive action, an undo affordance SHOULD be offered where the domain permits, in preference to a pre-action confirm dialog.

## §6 — Feedback surfaces

**§6.1** Surface selection MUST follow this table:

| Surface | Use for | Never for |
|---|---|---|
| Inline (at element) | Field validation, row-level status, contextual errors | System-wide notices |
| Toast/snackbar | Transient, non-critical confirmations ("Saved") | Errors requiring action; critical info |
| Banner (page/app-level) | System-wide state: offline, maintenance, degraded service, unsaved changes | Field-level validation |
| Modal/dialog | Blocking decisions the user must resolve before continuing | Success confirmations; FYI notices |

**§6.2** Toasts MUST auto-dismiss within 4–8 seconds and MUST NOT be the sole carrier of critical or actionable information — anything the user must read or act on lives on a persistent surface.

**§6.3** Toasts SHOULD stack to a small limit (2–3) and MUST NOT cover primary actions or form controls in use.

**§6.4** Banners MUST persist while their condition holds and clear automatically when it resolves; dismissible banners for unresolved critical conditions fail this rule.

**§6.5** Modals MUST be reserved for decisions that genuinely block continuation; AVOID modals for success messages, marketing, or information a banner or inline note can carry.

**§6.6** Confirmation dialogs MUST state the specific consequence ("Delete assessment #1042? This cannot be undone.") and label buttons with verbs ("Delete", "Keep") — never bare "OK / Cancel" for destructive actions.

**§6.7** The same event class MUST use the same surface everywhere in the app (e.g., all save confirmations are toasts, all offline notices are banners).

## §7 — Async & live updates

**§7.1** Regions whose content changes asynchronously MUST announce results to assistive technology: `role="status"`/`aria-live="polite"` for routine updates, `role="alert"` for errors.

**§7.2** Containers in a loading/refresh phase MUST set `aria-busy="true"` for the duration and clear it on completion.

**§7.3** Background refresh or polling MUST be visually distinguishable from initial load — keep existing data visible with a subtle refresh indicator; MUST NOT blank the view to a skeleton on every poll.

**§7.4** Views showing potentially stale data MUST mark it: a "last updated" timestamp, or an explicit stale indicator when a refresh fails while old data remains on screen.

**§7.5** Live-updating lists MUST NOT reorder or shift rows under an active pointer or focused row without user consent (e.g., "3 new records — refresh" affordance instead of injecting rows mid-interaction).

**§7.6** When a session or auth token expires during async work, the UI MUST say so explicitly and preserve unsaved input where feasible — not fail silently or dump raw 401 output.

## §8 — Progress & long operations

**§8.1** Progress MUST be determinate (percentage, count, "step 3 of 5") whenever total work is knowable; indeterminate spinners for measurable batch work fail this rule.

**§8.2** Multi-step flows (wizards, imports, migrations) MUST show a step indicator with current position and total steps, and label each step.

**§8.3** Determinate progress bars MUST only move forward; AVOID resetting or jumping backwards. If estimates are unreliable, prefer phase labels ("Validating… Uploading…") over a fake percentage.

**§8.4** Operations exceeding ~10s SHOULD be backgroundable: the user can navigate away, and the operation reports completion via a persistent surface (banner, notification area, or status page) — not only a toast that may be missed.

**§8.5** Long operations MUST be cancellable where the backend permits, and cancellation MUST confirm what was and wasn't done.

**§8.6** Batch operations MUST report per-item outcomes on partial failure ("47 imported, 3 failed — view failures"), never a bare "completed with errors."

## §9 — Disabled, hidden, read-only

**§9.1** Every disabled control MUST have a discoverable reason: adjacent helper text, a tooltip reachable by keyboard, or a caption explaining what unlocks it. Mystery-disabled controls fail this rule.

**§9.2** Prefer enabled-with-validation over pre-emptive disabling: a submit button SHOULD stay enabled and produce inline errors (per §4.2) rather than sit disabled while the user guesses what is missing. Exception: §5.5 in-flight double-submit guards.

**§9.3** Hidden vs disabled decision rule: hide what the user can never access (role/permission); disable what is temporarily unavailable in the current state. Hiding state-dependent actions or disabling permission-denied actions both fail this rule.

**§9.4** Read-only presentation MUST be distinct from disabled: read-only values are fully legible (normal contrast, selectable, focusable), not greyed out as if broken.

**§9.5** Disabled controls MUST still meet 3:1 non-text contrast for their boundary where they remain visible, and MUST NOT receive focus in the tab order while conveying their disabled state to assistive technology (`aria-disabled` or native `disabled`).

**§9.6** A view where the user lacks edit rights MUST say so once, explicitly ("View only — contact the administrator for changes"), rather than presenting a field-by-field puzzle of disabled inputs.

## Review checklist

- [ ] Does every data-driven view design all five states — idle, loading, empty, error, success? (§1.1)
- [ ] Are empty, error, and zero-results visually and textually distinct? (§1.2)
- [ ] Do skeletons match the final layout, and does content arrive without layout shift? (§2.1, §2.4)
- [ ] Are latency budgets honored — nothing <100ms, progress affordance >1s, progress + cancel >10s? (§2.3)
- [ ] Do action-triggering controls show localized busy indication at the control itself? (§2.6)
- [ ] Do empty states name what's empty and offer the primary action to fill it? (§3.2)
- [ ] Do no-results states echo the active filters and offer a one-click clear? (§3.3)
- [ ] Does every error state say what happened, why, and what to do next? (§4.1)
- [ ] Do errors appear inline next to their cause, with retry for transient failures? (§4.2, §4.3)
- [ ] Is raw exception/stack/SQL text absent from all user-facing messages? (§4.4)
- [ ] Does every error state offer at least one working exit — no dead-ends? (§4.5)
- [ ] Does form input survive a failed submit intact? (§4.7)
- [ ] Is every user action acknowledged within 100ms by a visible state change? (§5.1)
- [ ] Are submit controls guarded against double-submission? (§5.5)
- [ ] Are toasts limited to transient non-critical info, auto-dismissing in 4–8s? (§6.2)
- [ ] Do async result regions use aria-live/role=status, and busy containers aria-busy? (§7.1, §7.2)
- [ ] Is progress determinate where total work is knowable, with step indicators for multi-step flows? (§8.1, §8.2)
- [ ] Does every disabled control expose a discoverable reason, with hide-vs-disable applied by permission-vs-state? (§9.1, §9.3)
