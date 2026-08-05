# Reference intake — derive before you build (full protocol)

(Read when the concern carries a visual reference — an attached image, a live URL, or a named
design language. Moved verbatim from SKILL.md in the 2026-08-06 slimming.)

When the concern carries a visual reference, **you extract it into concrete values before writing a
single component.** A reference that only appears at the verify gate is a grading rubric, not a
design input — the builder starts from defaults and spends enforcer cycles climbing back. Extract
first; build from the numbers.

**Adjectives are not a reference.** "Clean," "modern," "professional," "sleek" carry no information
and resolve to the most average UI in the training distribution — which is exactly the templated look
you're trying to avoid. If the brief is adjectives only, either (a) a reference exists elsewhere in
the project — an existing screen, a token file — and *that* becomes the reference, or (b) you name a
concrete design language and log it as an assumption ("Linear-like density, Inter, 1.25 type scale").
Never proceed on adjectives alone and never pass adjectives to a dispatched builder.

**Run the extraction:**

1. **Identify the reference type and get ground truth.**
   - **Live URL** — strongest. Fetch it and read the *computed* CSS: font families and sizes, line
     heights, the spacing values actually in use, border radii, border colors, shadow definitions,
     transition durations and easing. Real numbers beat inference from a flat image every time.
     Prefer this whenever a URL is available.
   - **Hi-fi image / screenshot** — measure it. Estimate values against known anchors (body text is
     usually 14–16px; use it to scale everything else).
   - **Sketch / wireframe** — structure only. Do not invent a palette from a grayscale sketch; take
     tokens from the project instead and log it.
   - **Named design language** — resolve it to actual values (font, scale, radius, density), don't
     leave it as a name.

2. **Emit a reference spec** before any component work. This is the artifact the builder consumes:

   ```
   ## Reference spec
   Source: <path | URL | named language>   Strictness: <structure-only | full>
   Type:      families, sizes, weights, line-heights, the scale ratio
   Color:     literal values — surfaces, text, borders, accent, semantic states
   Spacing:   the base unit and the scale actually used (e.g. 4px base: 4/8/12/16/24/32)
   Shape:     border radius per element class, border widths, border colors
   Depth:     shadow definitions, or "flat — no shadows"
   Density:   compact | default | airy — with the evidence (row height, card padding)
   Motion:    durations and easing curves, or "none"
   Unknowns:  what the reference does NOT show — states, breakpoints, long content
   ```

3. **Fill the unknowns yourself.** A reference is one perfect state with perfect data. It never shows
   hover, focus, loading, empty, error, 40-row tables, 60-character names, or 320px width. Those come
   from the four concerns, not the reference — and the reference must never be an excuse to skip them.

4. **Pass the spec, not the image, to dispatched builders.** `frontend-developer` receives the
   reference spec as part of the scoped task. `reference-enforcer` still receives the original
   reference for the gate — the spec is the build input, the image remains the source of truth.

**Right-size this too.** Extraction is one pass, not a phase. A Trivial concern with a screenshot gets
a six-line spec, not a design-system audit. If no reference exists and the surface is plain internal
CRUD, skip this entirely — the project's existing tokens are the reference.
