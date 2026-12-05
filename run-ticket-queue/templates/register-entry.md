# Register entry (F-xx) format

Non-blocking findings found during the pass go in the register — surfaced to the owner at pass end,
never silently dropped or scope-crept into a ticket. One entry per finding, appended to the register
file named in the notes file.

    F-{NN}{letter} ({class}): {one line — what and where (file:line)} — {why it isn't this ticket /
    when to do it}. {evidence: the review that found it, e.g. SPEC{NN} M4}.

`{letter}` increments per ticket (a, b, …). Classes:

- **audit correction** — a prior audit's claim was wrong; record the corrected truth.
- **a11y finding** — non-blocking finding from the a11y axis, carried at the audit skill's severity
  tier.
- **hygiene candidate** — rename / reformat / cleanup, worth doing when the file is next touched.
- **test gap** — behaviour the current brief deliberately didn't pin.
- **infra root-cause** — a tooling / flake cause found while measuring (e.g. a cache race).

Example:

    F-55a (test gap, brief-scoped): individual config-step loading/snackbar edges untested — the
    brief scoped pins to the manager table only (SPEC55 M4). Cover when a step's UX is next touched.
