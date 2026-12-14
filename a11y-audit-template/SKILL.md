---
name: a11y-audit-template
description: "Seed for a repo-local a11y audit skill: the four-phase procedure with every project-specific part opened as a calibration slot — port, fill, rename to a11y-audit."
disable-model-invocation: true
---

# A11y audit — portable template

The repeatable accessibility audit, generalized from the Silice wave and
hardened by the RetractBase campaign (precedent: `.agents/skills/a11y-audit/`
in each repo); its calibrated instance is the worked example for every slot.
WCAG 2.2 AA lens, per WCAG-EM, over the **declared axes** — the scan, the
keyboard walk and the AT pass each count only if your scope declaration says
this repo exercises them. Automation is the cheap regression net; the centre
of gravity is the manual keyboard walk and AT passes — **axe output is never
screen-reader evidence** ([EVIDENCE.md](EVIDENCE.md)).

## Calibrate before first use

Fill every `{slot}`, replace every example, then rename the directory and
frontmatter `name` to `a11y-audit`, drop `disable-model-invocation`, and
rewrite the description as the repo's own model-facing trigger (the seed's
description serves porting; the ported skill must fire on audit requests):

- `{page-types}` — the audit's unit; one KEYBOARD-WALK.md section each.
- `{component inventory}` — prior audit docs the skill points at
  (methodology notes, per-component static audit); write them with the first
  pass if they don't exist yet.
- `{scan harness}` — how axe and the semantics proxies run here: tool,
  deterministic data fixture, fingerprint-ratchet baseline.
- `{report-dir}` / `{tracker}` — where dated evidence reports land; where
  findings become tickets.
- `{ship bar}` — the gate the severity ladder feeds (home: SEVERITY.md).
- `{axes}` — which evidence axes this repo actually exercises: scan, keyboard
  walk, AT pass. The declaration IS the definition of green: reports and MR
  bodies claim exactly those axes; an axis scoped out becomes a
  human-checklist backlog, never a claim. (The RetractBase instance declares
  scan + keyboard + review-verified, AT out — "never claim SR conformance"
  is then a standing rule, not a per-report improvisation.)
- `{component-library review rules}` — the Fix phase's brace block: your
  library's focus, dialog and render rules; Silice's MUI v9 set is the example.
- `{AT matrix}` (EVIDENCE.md), `{severity examples}` (SEVERITY.md),
  `{widget classes}` (APG-PATTERNS.md).

Calibration is not a one-time gate: at wave close, fold the rules the
campaign just earned back into the calibrated skill — and the portable
ones upstream into this seed. A skill that stops being calibrated starts
lying. Every audit then runs the same four phases, in order:

### Scan — automated baseline, in state

Drive the page into its interactive states (dialog open, autocomplete
expanded, filters applied) **before** analyzing — most bespoke violations
only exist post-interaction. Run axe with the `wcag2a/wcag2aa/wcag21a/
wcag21aa/wcag22aa` tags via `{scan harness}`; freeze violations as a
`{rule, targets}` fingerprint baseline that only ratchets down.
Component-level: the same scan inside the project's render tests.
Semantics proxies: accessible-name, role and ARIA-snapshot assertions.
What each of these can and cannot prove: [EVIDENCE.md](EVIDENCE.md).

Sweeps at route scale add their own harness rules (wave-2 precedent: 34
routes, one script, baseline + postfix runs):

- **Deterministic state, whatever the backend does** — a data fixture or a
  helper server serving the last good payload, so a scan never samples a
  degraded page; record the deviation from live data in the report. Scan a
  **settled, foreground** page: background tabs and running animations
  fabricate contrast and spinner hits.
- **Broad passes run against a production build/server**, not a dev harness
  (dev servers leak per-tab connections and die mid-sweep); close each tab
  the moment its scan ends.
- **Label every number with the build SHA it was measured on** — a rescan
  runs the same script at the exact tip; a drifted SHA invalidates the
  counts, and re-labeling stale numbers is how a report starts lying.
- **Roll the JSONs up into a heat map** (rule × route, node counts, routes
  descending): the matrix, not the per-route files, is what gets reviewed
  and drives ticket rollups.
- **Committed evidence must be build-inert** (`.json`/`.md`/`.txt` — the
  framework type-checks the tree it lands in), and the production artifact
  build runs MID-campaign, not just at close: render harnesses skip the
  serialization and prerender paths that break in production.
- **The evidence trail must not dangle**: a committed report may cite only
  evidence that lives in the tree (or is explicitly marked ephemeral), and
  rollups are RECOMPUTED from the committed corpus, never hand-maintained —
  hand-edited summaries drift from the data they summarize. Decide binary
  retention (screenshots in or out) once, in the skill, not per wave.

### Inspect — manual keyboard walk + screen-reader pass

Walk the page type tab-only per [KEYBOARD-WALK.md](KEYBOARD-WALK.md):
reachable set, tab order, traps, focus visibility, Escape behavior — at 100%
and 400% zoom. Then the SR pass on the AT matrix in [EVIDENCE.md](EVIDENCE.md)
— only where AT is a declared axis; where it is scoped out, say so on every
report and file the AT items as a human-checklist backlog instead.
Diff every bespoke widget against its APG pattern with the keyboard-map diff
template in [APG-PATTERNS.md](APG-PATTERNS.md).

Probe with honest instruments (each of these produced a false finding before
the rule existed): drive focus-triggered UI (tooltips, focus rings) with
**trusted key events** — programmatic `el.focus()` fails `:focus-visible` and
fakes broken widgets; measure exposure from the **accessibility tree**, not
tab-stop enumeration — roving-tabindex composites legitimately show one stop;
evidence dismissal as node **absence** from the DOM, not visibility styling —
transitions keep exited children mounted, and a hidden-but-mounted overlay
also poisons any logic waiting for it to unmount.

### Fix — severity-first, visual identity preserved

Grade every confirmed finding BLOCKS / DEGRADES / POLISH against
[SEVERITY.md](SEVERITY.md), ship bar included. Repair bespoke widgets in
place by default; replace with the component-library/APG implementation only
when its slots reproduce branding, animation and layout exactly — genuine
conflicts are escalated, never silently traded. Shared patterns (names,
popover/dialog semantics, live-region surface, clickable containers) before
component-local fixes. Each fix is TDD: the failing keyboard/ARIA test
derived from the confirmed finding lands first. Two campaign-earned
disciplines: any a11y-attribute change re-verifies the **whole name/parent
rule family** (link-name, button-name, name-from-contents, aria-required-
parent) — fixing one rule can orphan required-parent children or empty a
name, both review-HARD classes; and contrast tickets are **verified before
fixed** — a theme-token pass pre-pays the downstream instances, which then
close as verification closures, not fixes.

{Component-library review rules — Silice's MUI v9 set is the worked example:
theme `focusVisible: true` stays on, nothing overrides it; dialog
`disableAutoFocus` /
`disableEnforceFocus` / `disableRestoreFocus` / `disableAutoFocusItem`
banned; custom renders spread the library's item/tabIndex params; a bespoke
widget duplicating a library component that already implements the pattern
is a finding (deletion beats repair).}

### Diff — re-run, report, ticket

Re-run the scan and the walk against the baseline; land a dated evidence
report per page type under `{report-dir}/<YYYY-MM-DD>-<page-type>.md`: per
finding the [SEVERITY.md](SEVERITY.md) record plus AT combo + version where
observed, component `file:line`, and fix owner. Reports state **measured
numbers only** — a count is claimable when a fresh run on the current build
proves it, never by extrapolation from a render harness; label each number
with the build it was measured on. A campaign closeout additionally carries
a **human-review list** — every visible or behavioural change the fixes made,
for the owner's merge-time eye — and an accepted-limitations list with the
evidence that made each acceptable. A page served under a different status
than it reports (a proxied error digest) proves nothing: conformance claims
come from the real state.

Turn confirmed findings into `{tracker}` tickets with **evidence-shaped
acceptance criteria** — a failing→passing axe/keyboard/ARIA-snapshot
assertion, or an AT checklist line ("NVDA 2025.x + Chrome 141: announcement
observed = …"). "Should be accessible" is not a criterion. Split each AC
into its machine leg and its browser/human leg — the render pin is necessary,
not sufficient, for anything timing- or focus-position-dependent. Ticket as
per-page rollups deduped against the open series; a systemic fix closes its
downstream duplicates as verification closures. Findings disproven at
re-verification get a do-not-re-file note naming the measurement artifact.
At campaign end, reconcile the tracker: every filed ticket ends with a state
and a provenance note pointing at the landed commit — or at why it stays
open.
