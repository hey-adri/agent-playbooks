# Evidence rules

Every finding carries an **evidence basis** and an **AT/browser record where
observed**. The cardinal rule of this audit:

> **axe output is never screen-reader evidence** — and never keyboard
> evidence either. Deque's own coverage data: automation touches 16 of 50
> WCAG 2.1 AA criteria; 2.4.3 Focus Order, 2.4.7 Focus Visible and 1.4.11
> Non-text Contrast are 0% automated, 2.1.1 Keyboard 2.5%.

## Evidence-basis grades

- `verified` — directly observed in this session: a keyboard-walk step with
  expected-vs-actual logged, or a machine assertion (axe violation, ARIA
  snapshot diff, name/role assertion) that fails or passes on the current
  build.
- `confirm-with-human` — an automated proxy indicates the problem (e.g.
  missing accessible name on an icon button) but the *user impact* needs a
  human to confirm before it is written up as a confirmed finding.
- `human-required` — only real assistive technology can prove it: announcement
  wording and order, focus-mode flips, engine quirks, reading-order feel.
  These become the human-checklist AT tickets.

A finding's severity may not outrank its evidence basis: no BLOCKS claim on
keyboard/SR behavior without walk or AT evidence (see SEVERITY.md).

### axe scans

- **Can prove**: mechanically checkable violations on the rendered state —
  missing accessible names on buttons/links/inputs/images, invalid ARIA
  (unknown props, missing required states, `aria-hidden` on focusables),
  colour contrast (real browser only — JSDOM skips it), duplicate ids,
  heading-order basics, page language, landmark containment, target size
  (experimental). Scan the page *in its interactive states* (dialogs open,
  autocomplete expanded).
- **Cannot prove**: keyboard operability and traps (2.1.1/2.1.2), focus
  visibility/order/obscuring (2.4.3/2.4.7/2.4.11), whether a correct-looking
  ARIA widget actually behaves per APG (arrows, Escape, activedescendant),
  whether names and announcements are *meaningful*, reading order vs visual
  order, live-region announcements (4.1.3), anything in a state you did not
  open. An axe-green suite means "no known automatically-detectable issues",
  never "accessible".

### ARIA snapshots

- **Can prove**: that the accessibility tree exposes the expected roles,
  names and states in the asserted state — the best automated proxy for what
  a screen reader would *parse*; a PR diff of a snapshot is a reviewable
  semantics change.
- **Cannot prove**: what the screen reader *says* — announcement order and
  wording, engine differences (NVDA vs VoiceOver heuristics), browse/focus
  mode flips, timing. A perfect tree can still announce garbage; snapshots
  are proxies, never AT passes. Nor **production behaviour**: a render
  harness skips the serialization and prerender paths (props that pass
  every jsdom test can break the production build), and it models remounts
  that real timing defeats — focus-restoration pins are necessary, not
  sufficient, and the production build is its own evidence tier.

### Accessible name and role assertions

- **Can prove**: a control exposes *some* name/role programmatically —
  presence-level 4.1.2; regression guard for the recurring icon-only-
  nameless pattern.
- **Cannot prove**: that the name is meaningful, that it contains the visible
  label text (2.5.3 is judgment), that state changes are announced, or that
  the description reads well. axe is a spellchecker, not a proof.

## Human AT evidence (the only screen-reader evidence)

Calibrate the `{AT matrix}` — the pairings this project tests against and
when each runs. The Silice default suits a desktop-first web app; adjust to
your platform mix:

| Combo | When | Why |
|---|---|---|
| NVDA + Chrome (Windows) | dev smoke, every audited page type | most-used Windows pairing, free |
| NVDA + Firefox (Windows) | dev smoke | second rendering engine |
| VoiceOver + Safari (macOS) | release checkpoint | only fully-supported macOS pairing |
| TalkBack + Chrome (Android) | release checkpoint (checklist depth only) | documented mobile pairing — keep if mobile views exist |
| JAWS + Chrome (Windows) | one release-level pass | most-used single desktop combo |

**One pass proves one combo.** Screen readers are calibrated per engine — a
pass in NVDA+Chrome says nothing about VoiceOver+Safari. Record SR + browser
+ version on every finding and every checklist sign-off.

Where the AT axis is **scoped out** (no AT installed, owner ruling), the
discipline is declaration, not silence: every report names the axes actually
exercised ("green = axe + keyboard-walk + review-verified"), the AT items
live on as a human-checklist backlog, and no artifact ever reads as AT
conformance. Absence of AT evidence is not AT evidence.

Checklist evidence attached to a ticket = what was heard (verbatim
announcement), the combo + versions, the page state, and pass/fail per item.
Real AT passes are never replaced by axe output, at any checkpoint.

## Anti-gaming rules

- No adding `aria-hidden` to silence a finding; no excluding whole
  containers from axe runs to green the baseline (the ratchet may only
  shrink by *fixing*).
- Evidence is the **accessibility tree and node absence**, not styling or
  the tab sequence: exposure probes read the tree (roving tabindex
  legitimately shows one tab stop), and dismissal is proven by the node
  being **absent** from the DOM — visibility styling keeps exited children
  mounted and in the tree.
- Keyboard tests and probes dispatch at the **focused element**, never at
  `document` — delegation and modal `stopPropagation` mean a
  `document`-dispatched event travels a path no real keypress takes, and
  the test goes green on dead code. Focus-triggered UI gets **trusted key
  input**; `el.focus()` fails `:focus-visible` and fakes broken widgets.
  Probe what the library actually decorates, not what its docs suggest.
- Report **measured numbers only**: a count needs a fresh run on the
  current build, labeled with the build it ran on.
- An owner override of a conformance claim (a token declared decorative)
  **re-pins, never deletes**: the claim is withdrawn, the pinning test
  re-pinned to the chosen value with the measured ratio documented in the
  test. Coverage of the decision survives the decision.
- No "fully compliant"/"accessible" claims — report per-SC results with
  evidence bases and the sampled scope, per WCAG-EM.
- A fix ticket closes only with its confirming evidence attached: the
  previously-failing assertion now passing, and/or the AT checklist line.
