# NAVIGATION-AND-WAYFINDING — orientation, information architecture, and movement through the app

This rulebook governs how users know where they are, what a screen contains, and how they move to the next thing: global and secondary navigation, breadcrumbs, tabs, links, in-page wayfinding, URL state, mobile navigation, search-as-navigation, and navigation accessibility. It applies to server-rendered and static web apps (Razor, HTML+CSS+JS) on desktop and mobile. It is normative: rules use MUST / SHOULD / AVOID language and each is auditable as a yes/no finding. Cite rules as `NAVIGATION-AND-WAYFINDING §N.M` (e.g., §2.3).

## §1 — Orientation: the three wayfinding questions

**§1.1** Every screen MUST answer three questions at a glance without scrolling: Where am I? What is here? Where can I go? A screen failing any one is an orientation defect.

**§1.2** The current location MUST be visibly marked in the navigation (active state distinct from hover) and programmatically marked with `aria-current="page"` (or `aria-current="true"` for a section).

**§1.3** The active-nav indicator MUST NOT rely on color alone; pair color with weight, underline, background, or an icon change.

**§1.4** Every page MUST have a unique `<title>`, ordered specific-first: `Page — Section — App`, never the app name alone or first.

**§1.5** Every page MUST have exactly one visible `<h1>` that matches (or closely paraphrases) the nav label and `<title>` that brought the user here. Label continuity across link → title → heading is required.

**§1.6** A user landing on any interior page via a deep link (bookmark, shared URL, email) MUST be able to orient without visiting the home page first: nav highlighted, breadcrumb present where applicable, heading self-explanatory.

## §2 — Information architecture

**§2.1** Top-level navigation MUST be ordered by task frequency and importance, not alphabetically and not by org chart or database schema.

**§2.2** Top-level navigation SHOULD contain 5–7 destinations; more than 8 requires grouping into sections or a secondary tier. Fewer is not a defect.

**§2.3** Navigation labels MUST use the users' vocabulary, not internal or technical terms (e.g., "Payments", not "Txn Mgmt"; "Assessments", not "ASMT Module").

**§2.4** Labels MUST front-load the distinguishing keyword ("Business Permits", "Building Permits" — not "Manage Business Permits", "Manage Building Permits").

**§2.5** Menu group headings MUST be mutually exclusive in scope; if an item plausibly belongs under two headings, the grouping is a defect unless the item is deliberately cross-listed.

**§2.6** No orphan pages: every page MUST be reachable through at least one navigation path (nav, breadcrumb parent, or an indexed listing) — not solely via direct URL.

**§2.7** Every dead end MUST offer a way forward. Empty lists, zero results, confirmation screens, and error pages (404/403/500) MUST link onward to a relevant next step, not merely state the condition.

**§2.8** The 404 page MUST include navigation to home and, where available, search. AVOID raw framework error pages in production.

**§2.9** Navigation structure and item order MUST be identical on every page where the nav appears (see also §9.7). AVOID hiding, adding, or reordering top-level items per page; disabled or permission-hidden items are acceptable only when consistently applied.

## §3 — Navigation patterns

**§3.1** Choose the primary nav pattern by shape of the IA: top nav for ≤7 flat destinations; sidebar for deep or numerous sections, dense admin/data apps, or where sub-navigation must stay visible. The choice MUST be one or the other as primary — not both carrying top-level destinations.

**§3.2** Secondary navigation MUST be visually subordinate to and physically adjacent to its parent context (sub-items under the sidebar section, or a secondary bar/tab row beneath the top nav). AVOID placing children where their parent relationship is not visible.

**§3.3** Hierarchies 3 or more levels deep MUST provide a location-based breadcrumb on every page below the second level.

**§3.4** Breadcrumbs MUST show the ancestor path (location), not the browsing history; each ancestor is a link; the current page is last, unlinked, and MAY be visually muted.

**§3.5** Breadcrumbs MUST use a consistent separator and be marked up as `<nav aria-label="Breadcrumb">` with an ordered list.

**§3.6** Tabs MUST be used only for peer views of the same object or context (e.g., Details / History / Documents). AVOID tabs for sequential steps — steps are a wizard/stepper, not tabs.

**§3.7** Switching tabs MUST NOT discard unsaved input in another tab without warning.

**§3.8** Multi-step flows (wizards) MUST use hub-and-spoke or a linear stepper: global navigation is suppressed or de-emphasized inside the flow, current step indicated, and an explicit exit ("Cancel", "Save and exit") returns to a defined hub.

**§3.9** A stepper MUST show total steps and current position; completed steps SHOULD be revisitable where data permits.

## §4 — Links and buttons: semantics

**§4.1** Anything that navigates to a URL MUST be an `<a href>`; anything that performs an action (submit, delete, toggle, open dialog) MUST be a `<button>`. Test: middle-click / Ctrl+click on every navigation element must open it in a new tab.

**§4.2** AVOID `<div onclick>`, `<span onclick>`, `href="#"` with JS handlers, and `<a>` without `href` for navigation — all fail keyboard, new-tab, and SEO behavior.

**§4.3** Link text MUST describe the destination and be meaningful out of context. AVOID "click here", "read more", "link", or a bare URL as text; multiple "View" links in a table MUST be disambiguated for assistive tech (e.g., `aria-label="View permit 2024-0113"`).

**§4.4** Links that leave the application (external sites) SHOULD be visually indicated and SHOULD open in a new tab with `rel="noopener"`; same-app links MUST NOT open new tabs by default.

**§4.5** Links that download or open a file MUST indicate file type and SHOULD indicate size (e.g., "Annual report (PDF, 2.1 MB)").

**§4.6** Where users work through lists of many similar links (research, records review), visited-link styling SHOULD be preserved, not stripped by CSS.

**§4.7** Links MUST be visually distinguishable from surrounding body text by more than color alone when inline (underline or equivalent).

## §5 — In-page wayfinding

**§5.1** Pages longer than ~4 viewports with distinct sections MUST provide an anchor table of contents or in-page section nav near the top; anchor targets MUST have stable `id`s and account for any sticky-header offset.

**§5.2** Sticky headers/toolbars MUST earn their space: keep them only when they carry actions or orientation the user needs mid-scroll, and cap combined sticky chrome at ~20% of viewport height on mobile.

**§5.3** Pages exceeding ~2 viewports of content SHOULD provide a back-to-top affordance that appears after scrolling and does not obscure content or other controls.

**§5.4** Navigating back (browser Back, or an in-app back link) to a scrolled list MUST restore the previous scroll position, or return the user to the exact item they left (e.g., anchor to the row).

**§5.5** Section headings MUST be visible landmarks while scrolling: real heading elements in document order, not styled text, so in-page position is recoverable by structure.

## §6 — State in the URL

**§6.1** Filters, active tab, search query, sort, and page number MUST be reflected in the URL (query string or path) so the exact view is shareable, bookmarkable, and refresh-safe.

**§6.2** Test: copy the URL of a filtered/paginated/tabbed view, open it in a new session — the same view MUST render. Failure is a §6.1 defect.

**§6.3** The browser Back button MUST never lose user work or context: it MUST NOT skip pages, break out of the app unexpectedly, resubmit a POST (use Post/Redirect/Get), or discard a long form without warning.

**§6.4** In-page state changes significant enough that a user would want to "go back" to them (tab switch, major filter) SHOULD create a history entry or use replaceState deliberately — pick one behavior per pattern and apply it consistently.

**§6.5** Deep links MUST land with correct state: an emailed link to record #123's "History" tab opens that record with that tab active, after authentication if required — and post-login redirect MUST return to the originally requested URL, not the home page.

**§6.6** AVOID encoding personal or sensitive data (names, IDs beyond opaque record keys, TINs) in query strings.

## §7 — Mobile navigation

**§7.1** Where the app has ≤4 top-level destinations, they SHOULD remain visible on mobile (bottom nav or compact top bar) rather than collapsing everything behind a burger menu.

**§7.2** If a burger/drawer menu is used, the trigger MUST be labeled (icon + `aria-label` at minimum, visible "Menu" text preferred), placed in a consistent corner, and MUST indicate open/expanded state (`aria-expanded`).

**§7.3** Bottom navigation items MUST sit in thumb reach, contain 3–5 items, show icon + label (not icon-only), and mark the active item.

**§7.4** A drawer MUST be dismissible three ways: close control, tapping the scrim/outside, and the Escape key; it MUST trap focus while open and restore focus to the trigger on close.

**§7.5** All navigation touch targets MUST be at least 44×44 CSS px (48 preferred) with adequate spacing; nav that passes on desktop but yields sub-44px targets on mobile fails.

**§7.6** Mobile navigation MUST expose the same destinations as desktop; AVOID silently dropping sections on small screens.

**§7.7** Hover-only reveals (dropdown menus that open on mouseover) MUST have a tap/click and keyboard equivalent, since hover does not exist on touch.

## §8 — Search as navigation

**§8.1** When a browsable catalog (records, products, documents) exceeds ~50 items, search MUST be provided and treated as a primary navigation channel — visible on every page of that catalog, not buried in a menu.

**§8.2** The search input MUST communicate its scope (placeholder or label: "Search permits…", "Search this section"); if both scoped and global search exist, the active scope MUST be explicit and switchable.

**§8.3** Search results MUST restate the query, show the result count, and preserve the query in the input for refinement.

**§8.4** The zero-results page MUST navigate onward: say what was searched, suggest corrections or broader terms where feasible, and link to browse paths (categories, index, home). AVOID a bare "No results found."

**§8.5** Search MUST be operable by keyboard end-to-end: Enter submits; if autosuggest exists, arrow keys traverse suggestions and Escape dismisses them.

**§8.6** Search result links MUST lead to the item with enough context to confirm the match (highlighted term or matching field shown in the result snippet).

## §9 — Accessibility of navigation

**§9.1** A "Skip to main content" link MUST be the first focusable element on every page, MUST become visible on focus, and MUST move focus to the main content landmark.

**§9.2** Landmarks MUST be used and unambiguous: one `<main>` per page; each `<nav>`, and any repeated landmark type, distinguished with `aria-label` (e.g., "Primary", "Breadcrumb", "Pagination").

**§9.3** Every navigation destination and control MUST be reachable and operable by keyboard alone — including dropdown submenus, drawers, and tab sets. Anything reachable only by mouse or touch fails.

**§9.4** Focus order MUST follow the visual order of the navigation; AVOID positive `tabindex` and CSS reordering (`order`, `flex-direction: row-reverse`) that detaches DOM order from visual order in nav.

**§9.5** Keyboard focus in navigation MUST be clearly visible (visible focus ring, ≥3:1 contrast against adjacent colors); AVOID `outline: none` without a replacement.

**§9.6** Dropdown and fly-out menus MUST be dismissible with Escape without moving focus away, and collapsed menus MUST NOT leave their items in the tab order.

**§9.7** Navigation mechanisms repeated across pages MUST appear in the same relative order on every page (WCAG 2.2 SC 3.2.3, Level AA).

**§9.8** Icon-only navigation controls MUST have an accessible name (`aria-label` or visually hidden text); decorative nav icons beside text labels MUST be hidden from assistive tech (`aria-hidden="true"`).

**§9.9** Pagination MUST be a labeled `<nav>` of real links, mark the current page (`aria-current="page"`), and provide Previous/Next with disabled states conveyed to assistive tech.

## Review checklist

- [ ] Every screen answers "where am I, what's here, where can I go" without scrolling (§1.1)
- [ ] Current location marked in nav visually and with `aria-current` (§1.2, §1.3)
- [ ] Page titles unique, specific-first; one `<h1>` matching the nav label (§1.4, §1.5)
- [ ] Deep-linked interior pages orient the user without a trip home (§1.6)
- [ ] Top-level nav is 5–7 items, task-frequency ordered, user-vocabulary labels with front-loaded keywords (§2.1–§2.4)
- [ ] No orphan pages; every dead end (empty state, zero results, error page) links onward (§2.6, §2.7, §2.8)
- [ ] Breadcrumbs present for hierarchies ≥3 deep: location-based, current page last and unlinked, labeled `<nav>` (§3.3–§3.5)
- [ ] Tabs used only for peer views, never for sequential steps; wizards suppress global nav and show step position (§3.6, §3.8, §3.9)
- [ ] Navigation uses `<a href>` (middle-click works everywhere), actions use `<button>` (§4.1, §4.2)
- [ ] Link text descriptive out of context; external links and file downloads indicated with type/size (§4.3–§4.5)
- [ ] Long pages have anchor TOC; back-to-top after 2+ viewports; sticky chrome earns its space (§5.1–§5.3)
- [ ] Back button restores scroll position and list context; never resubmits or loses work (§5.4, §6.3)
- [ ] Filters, tabs, search, sort, and page number survive URL copy → new session (§6.1, §6.2)
- [ ] Deep links land with correct state; post-login redirect returns to the requested URL (§6.5)
- [ ] Mobile: ≤4 destinations stay visible, drawer dismisses three ways and traps focus, targets ≥44px, parity with desktop (§7.1, §7.4–§7.6)
- [ ] Catalogs >50 items have ever-present scoped search; zero-results page suggests and links onward (§8.1, §8.2, §8.4)
- [ ] Skip link first focusable; landmarks unique or labeled; all nav keyboard-operable with visible focus (§9.1–§9.3, §9.5)
- [ ] Nav structure and order identical across pages (WCAG 3.2.3); icon-only controls named; pagination is labeled links (§2.9, §9.7–§9.9)
