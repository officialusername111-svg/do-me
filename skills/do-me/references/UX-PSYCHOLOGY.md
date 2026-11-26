# UX-PSYCHOLOGY — cognitive and behavioral rules for interfaces that match how people actually think

This rulebook governs the psychological soundness of screens and flows: cognitive load, decision support, attention, memory, mental models, feedback, error handling, perceptual grouping, and trust. It is normative — MUST/SHOULD/AVOID language is binding on audit and redesign runs, and every rule is written to be answerable yes/no against a rendered screen or flow. Cite rules as `UX-PSYCHOLOGY §N.M` (e.g., UX-PSYCHOLOGY §2.3). It applies to server-rendered and static web UIs on desktop and mobile alike.

## §1 — Cognitive load

**§1.1** Each screen MUST serve one primary task. Secondary tasks may be present but MUST NOT compete for the same visual weight as the primary one.

**§1.2** Groups presented for simultaneous comparison or recall (menu clusters, form sections, dashboard cards, wizard steps) MUST NOT exceed 7 items; 3–5 is the target. Longer sets MUST be chunked under labeled subgroups.

**§1.3** Long or multi-digit values (reference numbers, OR numbers, TINs, amounts) MUST be displayed chunked (spaces, hyphens, or digit grouping), never as an unbroken string.

**§1.4** Advanced, rare, or expert-only options MUST be progressively disclosed (collapsed section, "Advanced" toggle, secondary screen) rather than shown inline with everyday controls.

**§1.5** Every input with a sensible default MUST ship with that default pre-set. The common case SHOULD be completable by accepting defaults and pressing the primary action.

**§1.6** Users MUST NOT be required to carry information across screens in their head (e.g., memorize an ID on screen A to type on screen B). The system carries it.

**§1.7** Instructional text on a screen MUST be under 2 short sentences per section; anything longer moves to help/tooltips. AVOID paragraphs of instructions above forms.

**§1.8** A screen MUST NOT mix more than one workflow's state (e.g., editing record X while a half-finished wizard for record Y remains open in the same view).

## §2 — Choice & decision

**§2.1** Decision time grows with the number and complexity of options (Hick's law). A single decision point (menu, dropdown, action row) SHOULD present at most 7 choices; more requires search, grouping, or a two-step narrowing flow.

**§2.2** Where one option is correct for most users, it MUST be the default and MUST be visibly pre-selected — not a blank "-- select --" that forces a choice the system could have made.

**§2.3** When options are otherwise equivalent-looking but the system knows better (most common, cheapest, the standard by rule), the recommended option MUST be labeled as such ("Recommended", "Standard rate").

**§2.4** Long option lists (>10) MUST support type-ahead filtering or search; scrolling alone is not an acceptable selection mechanism.

**§2.5** Choices MUST be mutually distinguishable at a glance: option labels that differ only in fine print or a single digit MUST be rewritten or annotated.

**§2.6** Design for satisficing: the first acceptable-looking path a scanning user takes MUST be a correct path. Do not rely on users reading all options before acting.

**§2.7** AVOID presenting irreversible choices as flat equal-weight lists; order them by likelihood and mark consequences ("cannot be undone") on the destructive one.

## §3 — Attention & hierarchy

**§3.1** Visual prominence MUST rank-order with task priority: the most important element on the screen is the most visually dominant, and decoration never outweighs data.

**§3.2** Exactly one primary action per view. It MUST be visually dominant (fill/weight/position) and MUST appear once; all other actions are visibly secondary or tertiary.

**§3.3** Critical content and the primary action MUST sit on the natural scan path (top-left start, F-pattern for text-dense pages, Z-pattern for sparse ones), not in corners users reach last.

**§3.4** Critical information MUST NOT be placed where banner blindness kills it: right-rail boxes, banner-shaped strips, or anything styled like an ad or dismissed-once notice.

**§3.5** At most one attention-demanding element (badge, pulse, alert color) per view region. Multiple simultaneous "urgent" signals cancel each other and are a violation.

**§3.6** Motion and animation MUST be reserved for state change the user needs to notice; AVOID ambient or looping motion near reading or data-entry areas.

**§3.7** Above-the-fold content on the default viewport MUST answer "where am I, what is this, what can I do" without scrolling.

## §4 — Recognition over recall

**§4.1** All available actions on an object MUST be discoverable by looking (visible buttons, menus, row actions); no capability may exist only as a memorized URL, keyboard command, or undocumented gesture.

**§4.2** Context the user established earlier in a flow (selected record, period, customer name) MUST remain persistently visible on every subsequent step of that flow.

**§4.3** Recently used or frequently used items (records, reports, filters) SHOULD be surfaced at the point of selection so users recognize instead of re-searching.

**§4.4** Field labels MUST remain visible while the field is filled. Placeholder-only labels are prohibited.

**§4.5** Codes and IDs shown to users MUST be accompanied by their human-readable meaning (e.g., "3011 — Business Tax"), not presented bare for the user to decode from memory.

**§4.6** Multi-step flows MUST show where the user is and what remains (step indicator with labels), so progress is recognized, not reconstructed.

**§4.7** Search and filter states MUST be visibly restated with the results ("34 results for 'Cruz', status: Delinquent"), never applied invisibly.

## §5 — Mental models & consistency

**§5.1** Follow web-wide conventions (Jakob's law): logo top-left links home, cart/profile top-right, links look like links, underlined blue-ish text is a link and nothing else is styled as one.

**§5.2** Standard controls MUST behave standardly: checkboxes multi-select, radios single-select, back button never loses committed work, Esc closes a modal without side effects.

**§5.3** The same concept MUST carry the same name, icon, and placement everywhere in the app; the same action in two screens MUST use the same control in the same relative position.

**§5.4** Principle of least surprise: no control may do something materially different from what its label and appearance promise. "Save" saves; it does not also submit, notify, or navigate away unannounced.

**§5.5** UI text MUST use the user's vocabulary, not the system's: "Official Receipt" not "TXN_RCPT", "Overdue" not "status=4". Database column names and internal jargon in visible UI are violations.

**§5.6** Icons without established universal meaning MUST carry a text label. Icon-only controls are permitted only for the small universal set (search, close, settings) and MUST still have accessible names.

**§5.7** Navigation structure MUST mirror how users categorize the work (by task or by record type they think in), not the codebase's module layout.

**§5.8** Terminology, capitalization, and date/number formats MUST be internally consistent across all screens; one style per app.

## §6 — Feedback & perceived control

**§6.1** Every user action MUST produce a perceivable acknowledgment within 100 ms (state change, pressed state, spinner start); no click may go visually unanswered.

**§6.2** Operations over 1 second MUST show a busy indicator; operations over ~5 seconds or of unknown length MUST show progress or an honest "this may take a while" with the UI remaining responsive.

**§6.3** After a submit or save, the result MUST be explicitly confirmed on screen (success message naming what happened) — returning silently to a list is not confirmation.

**§6.4** Prefer undo to confirm: routine reversible actions execute immediately with a visible undo affordance; confirmation dialogs are reserved for genuinely irreversible or high-cost actions (§7.6).

**§6.5** During any pending operation, the triggering control MUST be disabled or the operation idempotent, so double-clicks cannot double-submit.

**§6.6** The user paces the interface, not the reverse: no auto-advancing steps, no toasts that carry actions and vanish before they can be read, no content that moves while being read.

**§6.7** Long processes MUST be cancelable where technically possible, and cancellation MUST state what was and was not done.

**§6.8** Perceived performance counts: render known layout immediately (skeletons/partial content) rather than blanking the screen until everything is ready.

## §7 — Errors & forgiveness

**§7.1** Prevent before you recover: inputs MUST be constrained to valid values where possible (date pickers over free-text dates, selects over free-text codes, min/max on numbers, disabled-with-reason over error-after-click).

**§7.2** Accept forgiving formats: inputs MUST tolerate reasonable variants (spaces in numbers, either date order the locale uses, case-insensitive codes) and normalize them, rather than rejecting them.

**§7.3** Validation MUST run per-field at or before blur where rules are local, and errors MUST appear adjacent to the offending field — never only as a summary at the top or after full submission.

**§7.4** Error messages MUST say, in plain language: what went wrong, why, and what to do next. Raw exception text, stack traces, or error codes alone are violations.

**§7.5** Error language MUST be blame-free — the system had a problem or the input needs a change; AVOID "you failed", "invalid user input", "illegal".

**§7.6** Confirmation MUST be demanded only for destructive or irreversible actions, MUST name the specific object ("Delete OR #2024-0113?"), and MUST NOT default-focus the destructive button.

**§7.7** An error MUST NOT destroy work: form contents survive a failed submit, session expiry, and validation round-trips.

**§7.8** Every error state MUST leave the user a way forward (retry, edit, contact/route), never a dead end.

## §8 — Gestalt & grouping

**§8.1** Proximity is meaning: related items MUST sit closer to each other than to unrelated items, and spacing between groups MUST be visibly larger than spacing within them.

**§8.2** Similarity is meaning: elements styled alike MUST behave alike. Two identically styled buttons with different consequence classes (safe vs destructive) are a violation.

**§8.3** A label MUST sit unambiguously nearer to its own control than to any neighboring control, in both desktop and narrow layouts.

**§8.4** Common region: use borders, cards, or background fills to bind items into a unit only when they truly form one; AVOID decorative boxes that imply groupings which don't exist.

**§8.5** Alignment is meaning: elements on a shared edge read as related. Field edges, column starts, and repeated components MUST align to a consistent grid; stray misalignments imply false relationships.

**§8.6** Visual continuity implies sequence: steps, table rows, and lists MUST run in a single consistent reading direction; AVOID layouts where the eye must jump against the reading order to follow the task.

**§8.7** Whitespace is a grouping tool, not leftover space: AVOID compressing distinct sections together or padding within-group items apart until group boundaries disappear.

## §9 — Trust & credibility

**§9.1** System status MUST be transparent: unsaved changes, sync/pending states, offline conditions, and record lock/ownership are visibly indicated, never silent.

**§9.2** Empty states MUST be honest and useful: state that there is no data, why (if known), and offer the next step. AVOID blank panels, spinners that never resolve, or filler content masquerading as data.

**§9.3** When something breaks, say so: degraded or partial data MUST be flagged ("totals exclude today's postings") rather than displayed as if complete.

**§9.4** Confirmshaming is prohibited: decline options MUST be neutral ("No thanks", "Cancel"), never self-deprecating or guilt-laden.

**§9.5** Fake urgency and fake scarcity are prohibited: no countdowns, "only today", or pressure cues that do not reflect a real system constraint or a legal or contractual deadline.

**§9.6** Roach motels are prohibited: anything a user can enter, enable, or subscribe to MUST be exitable through a path no harder than the entry path.

**§9.7** Preselected consent is prohibited: checkboxes that opt the user into anything beyond the task at hand MUST default unchecked.

**§9.8** Visual tricks that misdirect action are prohibited: disguising the escape route, styling the vendor-preferred option as the only button while hiding alternatives as faint text, or moving controls at click time.

**§9.9** Destructive and non-destructive actions MUST NOT be adjacent look-alikes; the destructive one is visually distinct and physically separated.

**§9.10** The interface MUST NOT claim what it cannot verify: "Saved" appears only after the save is confirmed, counts and totals reflect actual data, and stale figures are timestamped.

## Review checklist

- [ ] Each audited screen has exactly one primary task, and its primary action appears once with dominant styling (§1.1, §3.2)
- [ ] No unchunked group of more than 7 comparable items, and long numbers/IDs are displayed chunked (§1.2, §1.3)
- [ ] Rare/advanced options are progressively disclosed, and the common case completes on defaults alone (§1.4, §1.5)
- [ ] No step requires the user to remember information from a previous screen; flow context stays visible throughout (§1.6, §4.2)
- [ ] No single decision point offers more than 7 ungrouped choices, and lists over 10 items are searchable (§2.1, §2.4)
- [ ] The most likely option is pre-selected or marked "Recommended" wherever the system can know it (§2.2, §2.3)
- [ ] Critical content sits on the natural scan path and never in banner-shaped or right-rail dead zones (§3.3, §3.4)
- [ ] At most one attention-demanding signal per view region, and no ambient motion near reading areas (§3.5, §3.6)
- [ ] Every action is discoverable by looking; labels stay visible when fields are filled; codes carry human-readable meaning (§4.1, §4.4, §4.5)
- [ ] Standard controls behave conventionally and the same concept keeps the same name, icon, and position everywhere (§5.1–§5.3)
- [ ] All visible text uses the user's vocabulary — no internal codes, column names, or system jargon on screen (§5.5)
- [ ] Every click is acknowledged within 100 ms, operations over 1 s show a busy/progress indicator, and double-submit is impossible (§6.1, §6.2, §6.5)
- [ ] Reversible actions execute with undo; confirmation dialogs exist only for irreversible actions and name the specific object (§6.4, §7.6)
- [ ] Inputs are constrained to valid values, accept forgiving formats, and validation errors appear beside the offending field (§7.1–§7.3)
- [ ] Error messages are plain-language, blame-free, state a next step, and never destroy entered work (§7.4, §7.5, §7.7)
- [ ] Spacing, similarity, and alignment all encode true relationships — within-group spacing < between-group spacing, look-alikes behave alike, shared edges mean shared meaning (§8.1, §8.2, §8.5)
- [ ] Empty, degraded, and unsaved states are honestly and visibly communicated (§9.1–§9.3)
- [ ] No dark patterns: no confirmshaming, fake urgency, roach motels, preselected consent, or disguised/adjacent destructive actions (§9.4–§9.9)
