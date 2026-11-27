# Pairs well with — companion skills and artifact tooling

(Read when choosing companion skills for a visual-led surface, a polish pass, or a prototype.
Moved verbatim from SKILL.md in the 2026-08-06 slimming.)

If `ux-ui-pro-max` or `emil-design-eng` are installed, use them alongside this skill: `design-me`
owns the engineering contract (architecture, API, a11y, states), while those skills sharpen the
visual/interaction polish (spacing rhythm, easing, hover/press feel). Lead with `design-me`'s
structure and layer their refinements into section 3.

`taste-skill` and `impeccable` are also installed — pull them in for the *aesthetic* judgment call
that sits on top of `design-me`'s engineering contract:

- **`taste-skill`** — invoke when the work is a landing page, portfolio, marketing surface, or a
  redesign where the brief implies a deliberate visual direction. It counters "AI-templated" defaults
  (predictable hero/grid layouts, overused gradients/fonts) with a stronger point of view on
  composition and identity. Skip it for plain internal/CRUD screens where `design-me`'s "right-size
  first" tier already calls for restraint — don't let it push unwarranted visual ambition onto a
  small admin form.
- **`impeccable`** — invoke as a polish/critique pass after the four-section output is in place,
  especially for craft/shape/audit/polish-style requests or anything that benefits from live-browser
  iteration. It sharpens color/contrast, typography, layout rhythm, and motion detail beyond what the
  accessibility/responsive checklist alone catches.

Sequence: `design-me` establishes the contract (architecture, props, states, a11y) →
`taste-skill` sets the visual direction when the surface is brand/marketing-led →
`impeccable` does the final craft pass. Don't invoke either as a substitute for `design-me`'s
contract — they refine it, they don't replace it.

**`unslop`** (installed at `~/.claude/skills/unslop/`) runs on all UI work, not only visual-led
surfaces. Its signs list is the audit for AI-looking design and wording; its nine passes and
checklist are the craft pass. On a calm internal screen use its "light slop" polish mode, and keep
the project's existing brand and tokens.

Two artifact skills serve the **planning/approval stage**, not the product code:

- **`web-artifacts-builder`** (if installed) — build interactive HTML prototypes (React/Tailwind/
  shadcn) for design proposals: the redesign-mode sign-off prototype, a new Medium+ screen's
  walkthrough, or a do-me both-case contract demo. The prototype is a *disposable communication
  artifact* — the production implementation is still the Razor partial/tag-helper per the stack
  section; never ship the prototype's React stack into an MVC project because the prototype was
  approved.
- **`brand-guidelines`** (if installed) — applies **Anthropic's** brand (colors, typography) to
  artifacts. Use it to make prototypes, decks, and review documents look consistent and finished.
  **Never apply it to the product UI**: each product carries its own identity, and the
  project's existing tokens — not Anthropic's palette — remain the source of truth for real screens.
