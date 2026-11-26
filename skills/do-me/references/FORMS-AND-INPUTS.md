# FORMS-AND-INPUTS — Rules for labels, controls, validation, and form flow

This rulebook governs every data-entry surface: forms, filters, search fields, inline editors, and settings panels, on desktop and mobile web. It is normative — rules use MUST / SHOULD / AVOID language and each is auditable as a yes/no finding. Cite rules as `FORMS-AND-INPUTS §N.M` (e.g., FORMS-AND-INPUTS §2.3).

## §1 — Labels & affordances

**§1.1** Every input MUST have a visible, persistent text label programmatically associated with it (`<label for>` or `aria-labelledby`). Icon-only or unlabeled inputs fail.

**§1.2** Placeholder text MUST NOT serve as the only label. Placeholders vanish on entry; use them only for format examples (e.g., "juan.delacruz@example.com").

**§1.3** Labels MUST sit above or start-aligned to their input, and remain visible while the user types. Floating labels are acceptable only if they stay legible at all times (contrast ≥ 4.5:1 in both states).

**§1.4** Mark the minority: if most fields are required, mark only the optional ones "(optional)"; if most are optional, mark the required ones. Never mark both. An asterisk-only convention MUST be explained once at the top of the form.

**§1.5** Help text (format rules, constraints, examples) MUST appear before or beside the input, visible before the user commits a value — not revealed only after a validation failure.

**§1.6** A label MUST describe the data, not the widget ("Date of assessment", not "Pick a date").

## §2 — Input choice

**§2.1** Prefer native HTML controls (`<select>`, `<input type=date>`, `<details>`, `<dialog>`) over custom re-implementations unless a documented requirement (multi-select with search, range constraints the native control cannot express) forces a custom control.

**§2.2** For a fixed set of mutually exclusive options: use radio buttons when there are ≤ 5–7 options (all visible, one tap to choose); use a `<select>` beyond that.

**§2.3** When the option set exceeds roughly 15 entries (cities, account codes, employees), use an autocomplete/typeahead control, not a bare select.

**§2.4** Checkbox vs toggle: a checkbox states a value that takes effect on submit; a toggle switch applies its effect immediately. MUST NOT use a toggle inside a form that has a Save/Submit button.

**§2.5** Yes/no questions MUST use two explicit options (radio pair or checkbox with unambiguous label), never a lone checkbox whose unchecked meaning is unclear.

**§2.6** Free-text input is the last resort. If the value is drawn from a known domain (status, location, fund source), the control MUST constrain entry to that domain.

**§2.7** Multi-select MUST show the current selections as removable items (chips or a list), not only a count.

## §3 — Input ergonomics

**§3.1** Every input MUST declare the correct `type` (`email`, `tel`, `url`, `number`, `date`) or, where `type=text` is required, the correct `inputmode` (`numeric`, `decimal`, `tel`).

**§3.2** Fields with a standard purpose (name, address, email, organization) MUST carry the matching `autocomplete` token so browsers can fill them.

**§3.3** Accept forgiving formats: phone, TIN, OR numbers, and reference codes MUST tolerate spaces, dashes, and case differences; normalize server-side. Rejecting "0917 123 4567" for containing spaces fails.

**§3.4** AVOID input masks that fight the user (auto-inserting characters, blocking keystrokes). Use masks only for fixed-length formats where they demonstrably prevent errors, and they MUST allow paste.

**§3.5** Field width SHOULD hint at expected content length: a 4-digit year field is short; an address field is wide. Uniform full-width fields for everything is a finding when it misleads (e.g., a full-width ZIP field).

**§3.6** Tab order MUST follow the visual reading order. Custom widgets MUST be reachable and operable by keyboard alone.

**§3.7** Numeric amount fields MUST NOT use `type=number` spinners for currency; scroll-wheel value changes MUST be disabled or the type changed to `inputmode=decimal`.

## §4 — Validation

**§4.1** MUST NOT show an error for a field the user has not yet finished filling for the first time. Validate on blur or on submit — never per-keystroke before first completion.

**§4.2** Once a field has shown an error, re-validate on each change and clear the error the moment the input becomes valid (late validation, early reward).

**§4.3** Error messages MUST appear inline, adjacent to the offending field, linked via `aria-describedby`, and announced to assistive tech (`role=alert` or live region). A summary-only error list at the top fails unless each entry links to its field.

**§4.4** Error text MUST say what is wrong and how to fix it ("Date cannot be later than today"), not just "Invalid input".

**§4.5** On any validation failure — client or server — the form MUST preserve every value the user entered. Clearing the form (or any field, including passwords on non-auth forms) on error is a critical finding.

**§4.6** Server-side validation errors MUST be mapped back to their specific fields with the same inline presentation as client errors, not dumped as a generic banner.

**§4.7** Client validation is a courtesy; the server MUST enforce every rule independently. Client-only enforcement of a business rule is a finding.

**§4.8** On submit with errors, focus MUST move to the first invalid field or to an error summary that links to it.

## §5 — Structure & flow

**§5.1** Forms MUST default to a single column. Side-by-side fields are allowed only for tightly bound pairs (city/province, min/max, month/year).

**§5.2** Related fields MUST be grouped with `<fieldset>`/`<legend>` (or an equivalent labeled region), with visible group headings when the form has more than one topic.

**§5.3** A single screen SHOULD hold no more than ~7 fields or 2–3 groups; beyond that, split into sections with headings or into steps. One 40-field wall is a finding.

**§5.4** Multi-step forms MUST show progress (current step, total steps, step names) and MUST allow going back without losing entered data.

**§5.5** Ask only for what the task needs now. Every field MUST trace to a use; "nice to have later" fields are a finding.

**§5.6** Conditional fields MUST appear immediately adjacent to (directly below) the answer that triggered them, and their values MUST be discarded if the trigger is reversed.

**§5.7** A long form MUST NOT lose in-progress work on accidental navigation: either warn on unload with unsaved changes or autosave a draft.

## §6 — Buttons & submission

**§6.1** Each form MUST have exactly one primary submit action, visually dominant, labeled with the outcome ("Save assessment", "Submit application"), not a generic "OK".

**§6.2** Secondary actions (Cancel, Back) MUST be visually subordinate to the primary and MUST NOT sit where the primary is expected (end position in the reading direction).

**§6.3** Destructive actions MUST be separated spatially from the primary action and MUST require confirmation. Typed confirmation ("type DELETE") is reserved for irreversible bulk operations only.

**§6.4** The submit button MUST NOT be disabled as a validation-state signal. Disable it only while a submission is in flight, accompanied by a visible busy indicator, to prevent double submission.

**§6.5** Pressing Enter in a single-field form (search, quick add) MUST submit it.

**§6.6** After successful submission the user MUST receive explicit confirmation (redirect with notice, toast, or success view) stating what happened.

**§6.7** Submissions that mutate data MUST be idempotent against double-fire (in-flight lock, token, or server-side dedupe).

## §7 — Defaults & prefill

**§7.1** Provide safe, high-probability defaults: current date on transaction date fields, the user's own team or branch on scoping fields, the most common option on frequency fields. A default MUST never silently commit the user to something consequential.

**§7.2** Prefill any value the system already knows (from the user's profile or the record being edited) rather than asking again.

**§7.3** SHOULD remember harmless prior entries within a session (e.g., last-used fund, last-selected office) for repetitive encoding tasks.

**§7.4** Consent, subscription, and marketing checkboxes MUST default to unchecked. Pre-ticked opt-ins are a critical finding.

**§7.5** A defaulted or prefilled value MUST remain visibly editable — never rendered as static text when the user is permitted to change it.

## §8 — Mobile & touch

**§8.1** Every touch target (inputs, checkboxes, radio hit areas, buttons) MUST be at least 44×44 CSS px, including the label as part of a checkbox/radio hit area.

**§8.2** The correct virtual keyboard MUST appear for each field (numeric pad for amounts and IDs, email layout for email) — verified on device or emulator, driven by `type`/`inputmode`.

**§8.3** Input font size MUST be ≥ 16px so iOS does not zoom on focus, and the viewport meta MUST NOT disable user zoom (`maximum-scale=1` / `user-scalable=no` fail).

**§8.4** Date and number entry MUST be operable by touch alone — no controls that depend on hover, scroll-wheel, or precise drag.

**§8.5** A focused input near the bottom of the viewport MUST NOT be hidden behind the on-screen keyboard or a fixed footer; the layout must scroll it into view.

**§8.6** Multi-column field pairs (§5.1 exceptions) MUST stack to one column on narrow viewports.

## §9 — Sensitive & regulated data

**§9.1** Password fields MUST offer a show/hide toggle and MUST carry the correct `autocomplete` token (`current-password` / `new-password`).

**§9.2** MUST NOT block paste in any field — including password, confirmation, and reference-number fields.

**§9.3** When a form asks for personal or sensitive data (birthdate, TIN, income), the form MUST state, adjacent to the field or section, why it is needed and where it goes.

**§9.4** `autocomplete=off` MUST NOT be applied by default. It is allowed only with a documented justification (shared kiosk workstation, second-party data entry), recorded where auditors can find it.

**§9.5** Sensitive values redisplayed after entry (in review steps or edit views) SHOULD be masked to the minimum useful form (last 4 digits) unless the user's task requires the full value.

**§9.6** Password composition rules MUST be shown before the user types, and the same rules MUST be enforced identically client- and server-side.

## Review checklist

- [ ] Every input has a visible, programmatically associated label; no placeholder-as-label (§1.1, §1.2)
- [ ] Required/optional marking follows the mark-the-minority rule and is explained (§1.4)
- [ ] Format help appears before input, not only after failure (§1.5)
- [ ] Control types match option counts: radio ≤ 5–7, select beyond, autocomplete beyond ~15 (§2.2, §2.3)
- [ ] No toggle switches inside submit-gated forms; checkboxes and toggles used per their semantics (§2.4)
- [ ] Constrained domains use constrained controls, not free text (§2.6)
- [ ] Correct type/inputmode/autocomplete on every field; forgiving formats accepted (§3.1–§3.3)
- [ ] Tab order matches reading order; all controls keyboard-operable (§3.6)
- [ ] No per-keystroke errors before first completion; errors clear immediately on correction (§4.1, §4.2)
- [ ] Errors are inline, field-linked via aria-describedby, announced, and actionable (§4.3, §4.4)
- [ ] User input preserved on every failure; server errors mapped to fields (§4.5, §4.6)
- [ ] Single-column layout, fieldset/legend grouping, ≤ ~7 fields per screen or split into steps (§5.1–§5.3)
- [ ] Multi-step forms show progress and allow back without data loss (§5.4)
- [ ] One dominant primary submit; destructive actions separated and confirmed (§6.1, §6.3)
- [ ] Submit never disabled as validation signaling; disabled only in-flight with spinner (§6.4)
- [ ] Safe defaults and prefill used; consent/marketing checkboxes unchecked (§7.1–§7.4)
- [ ] 44px touch targets, correct virtual keyboards, ≥ 16px input font, zoom not disabled (§8.1–§8.3)
- [ ] Password show/hide present, paste never blocked, data purpose explained (§9.1–§9.3)
