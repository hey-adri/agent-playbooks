# Keyboard-walk protocol

Tab-only walk per page type, no mouse, at 100% and 400% zoom (WCAG 2.1.1,
2.1.2, 2.4.3, 2.4.7, 2.4.11). This is the audit's core — axe covers almost
none of it (coverage: [EVIDENCE.md](EVIDENCE.md)), so nothing here is
substitutable by a scan.

Shared steps, run before the per-page-type expectations below:

1. **Entry**: Tab from the URL bar. The first stop must be the skip link;
   record the full tab order and compare it against visual/DOM order.
2. **Log per stop**: expected vs actual, WCAG SC id, screenshot or short clip.
   A finding is only confirmed when reproduced twice — and reproduce with
   **trusted key events**: programmatic `el.focus()` fails `:focus-visible`
   and fakes broken focus UI. Probe what the library actually decorates
   (the described node may be a wrapper, not the control).
3. **Composite widgets count as one tab stop** (grid, tabs, listbox, slider,
   toolbar): arrows move inside, Tab leaves. Count the stops — more than one
   stop inside a composite is a finding. Exactly one is **conformance, not
   breakage**: when a composite looks dead to a Tab-based probe, verify
   exposure from the accessibility tree before filing.

Each page-type section enumerates the same five dimensions: **reachable
set**, **tab order**, **traps**, **focus visibility**, **Escape behavior**.

## Calibration — one `###` section per entry of `{page-types}`

Replace this section with one section per page type, each stating the five
dimensions with concrete expectations and known landmines: named components
and paths in a scope line, inventory references on known traps. The Silice
instance shows the density to aim for. These rules hold in every app — your
sections state page-specific expectations that do not contradict them:

- Suggestions popups add **no** tab stops (APG combobox: focus stays on the
  input); tab stops into a popup's buttons are a finding.
- Removing a control leaves focus on the next sensible stop — never on
  `body`, never on an unmounted element.
- Dialogs trap **on purpose** (Tab cycles inside, Esc closes, focus returns
  to the opener); nothing else may trap. Arrow-key islands (tabs, menus,
  grids) must stay escapable with Tab.
- Auto-advancing carousels need a pause control (WCAG 2.2.2) and must not
  move focus or content out from under it.
- Sticky headers must not obscure the focused element (2.4.11 — scroll-
  padding).
- Expansion controls are real tab stops **outside** any `aria-hidden`
  subtree; collapse returns focus to the expander.
