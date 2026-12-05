---
name: a11y-audit-template
description: "Seed for a repo-local a11y audit skill: the four-phase procedure with every project-specific part opened as a calibration slot — port, fill, rename to a11y-audit."
disable-model-invocation: true
---

# A11y audit — portable template

The repeatable accessibility audit, generalized from the Silice wave; its
calibrated instance (`.agents/skills/a11y-audit/` in that repo) is the worked
example for every slot. WCAG 2.2 AA lens, keyboard + screen-reader axes, per
WCAG-EM. Automation is the cheap regression net; the centre of gravity is the
manual keyboard walk and AT passes — **axe output is never screen-reader
evidence** ([EVIDENCE.md](EVIDENCE.md)).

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
- `{component-library review rules}` — the Fix phase's brace block: your
  library's focus, dialog and render rules; Silice's MUI v9 set is the example.
- `{AT matrix}` (EVIDENCE.md), `{severity examples}` (SEVERITY.md),
  `{widget classes}` (APG-PATTERNS.md).

Every audit runs the same four phases, in order:

### Scan — automated baseline, in state

Drive the page into its interactive states (dialog open, autocomplete
expanded, filters applied) **before** analyzing — most bespoke violations
only exist post-interaction. Run axe with the `wcag2a/wcag2aa/wcag21a/
wcag21aa/wcag22aa` tags via `{scan harness}`; freeze violations as a
`{rule, targets}` fingerprint baseline that only ratchets down.
Component-level: the same scan inside the project's render tests.
Semantics proxies: accessible-name, role and ARIA-snapshot assertions.
What each of these can and cannot prove: [EVIDENCE.md](EVIDENCE.md).

### Inspect — manual keyboard walk + screen-reader pass

Walk the page type tab-only per [KEYBOARD-WALK.md](KEYBOARD-WALK.md):
reachable set, tab order, traps, focus visibility, Escape behavior — at 100%
and 400% zoom. Then the SR pass on the AT matrix in [EVIDENCE.md](EVIDENCE.md).
Diff every bespoke widget against its APG pattern with the keyboard-map diff
template in [APG-PATTERNS.md](APG-PATTERNS.md).

### Fix — severity-first, visual identity preserved

Grade every confirmed finding BLOCKS / DEGRADES / POLISH against
[SEVERITY.md](SEVERITY.md), ship bar included. Repair bespoke widgets in
place by default; replace with the component-library/APG implementation only
when its slots reproduce branding, animation and layout exactly — genuine
conflicts are escalated, never silently traded. Shared patterns (names,
popover/dialog semantics, live-region surface, clickable containers) before
component-local fixes. Each fix is TDD: the failing keyboard/ARIA test
derived from the confirmed finding lands first.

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
observed, component `file:line`, and fix owner. Turn confirmed findings into
`{tracker}` tickets with **evidence-shaped acceptance criteria** — a
failing→passing axe/keyboard/ARIA-snapshot assertion, or an AT checklist
line ("NVDA 2025.x + Chrome 141: announcement observed = …"). "Should be
accessible" is not a criterion.
