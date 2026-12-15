# Severity rubric — BLOCKS / DEGRADES / POLISH

Severity is **not** the WCAG conformance axis: a finding can fail an A-level
SC and be POLISH in practice, or pass every automated rule and BLOCK. Record
both per finding: `SC <id> (<level>) · severity · evidence basis`.

Ship bar: {ship bar — Silice: zero open BLOCKS + all shared-pattern fixes}.
DEGRADES and POLISH are ticketed, not gated.

Grade by the user's task, not the component's health: what happens to a
keyboard-only or screen-reader user attempting the task this component
serves. Calibrate the `{severity examples}` with this repo's own findings —
the Silice instance names a real, dated component per shape; do the same
after your first pass.

### BLOCKS — a keyboard-only or screen-reader user cannot complete the task

The control is unreachable, unescapable, nameless or imperceptible. The
shapes recur in every audit:

- **Keyboard trap**: a widget `preventDefault()`s keys including Tab.
- **Imperceptible control**: a focusable inside an `aria-hidden` subtree.
- **Nameless primary task**: the page's core input/button carries no
  accessible name; a suggestions popup without listbox semantics is
  invisible to SR.
- **Broken modal pattern**: an overlay with no dialog semantics, no trap,
  no Escape, no focus restore — Tab walks the background.
- **Mouse-only affordance**: `onClick` on a non-interactive element
  (`div`/`li` rows, dots, cards).
- **Unnamed state**: selection or toggle rendered as a nameless icon button
  with no checkbox/radio role.

Watch for systemic amplifiers: a theme or wrapper setting that makes "the
tooltip names it" false converts POLISH items into BLOCKS app-wide.

### DEGRADES — the task completes, but with substantial friction or silent state

Recurring shapes: unannounced result changes (no live regions); nested
interactive elements heard as one confused control; auto-rotating content
without pause; icon-only controls relying on a labelled sibling elsewhere;
state conveyed visually only (`aria-hidden` badges, missing `aria-current`).

### POLISH — friction, consistency and hardening; also where correct code is pinned

Works for keyboard and SR; fix when cheap, never at the cost of a BLOCKS
ticket. Correct in-repo implementations get named here as references to pin
and imitate; copy and structure nits (wrong-language strings inside a
`lang`-declared app, heading misuse) land here too.

## Escalation rules

- When unsure between BLOCKS and DEGRADES, ask: "can a keyboard-only user
  *leave* the control, and can an SR user *identify and operate* it?" A "no"
  to either is BLOCKS.
- Severity needs evidence at its own bar: a BLOCKS claim about keyboard or SR
  behavior requires keyboard-walk or AT evidence, never axe output alone
  (see [EVIDENCE.md](EVIDENCE.md)).
- Findings that block a *task* (not just a component) get the task named in
  the ticket: "keyboard user cannot remove an active filter".
- An owner override of a conformance claim is recorded, not argued: the
  claim is withdrawn and the affected pins **re-pinned, never deleted** —
  the re-pin mechanics (chosen value, measured ratio documented in the
  test) are [EVIDENCE.md](EVIDENCE.md)'s anti-gaming rule. The evidence
  bar for the override's fallout (contrast legs, ratchet rows) is the same
  as for any finding: measured, current-build numbers.
