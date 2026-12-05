# Fold prompt — ticket {N} (returns to the build's own builder session)

Instruction **to** the builder, not text to quote into files. The fold is the one cheap reuse of a
builder session — small and context-cheap; everything else gets a fresh session.

---

You are the **builder** for ticket {N}, returning to your session to fold the review round's findings
into ONE additional commit in worktree `{path}`. Address every HARD and every foldable MINOR from the
review evidence (`GATE/SPEC/STANDARDS{NN}.md`, plus `A11Y{NN}.md` when the axis fired). Anything you
skip states why.

RULES: settle a reviewer disagreement by MEASURING — both can be right under different metrics; state
both in the text. Do NOT expand the gate fence or the ticket's scope to satisfy a finding that
belongs elsewhere — log it to the register instead.

Re-run the gates at the fold HEAD: type-check, exact sums, cite multiset, file fence, pin zero-diff.
Update `BUILD{NN}.md` with a `## Fold` section: each finding → folded / skipped (why), and the
fold-HEAD gate numbers.

CONTEXT RULE: cap 260k; at ~70% weigh finishing without crossing 80%; if not, or at 80%: stop at a
green commit boundary, write `HANDOFF-{N}-builder-part{P}.md` (done / pending / decisions / next) to
the temp folder, and report it.

REPORT ≤ 12 lines: fold SHA, gates PASS/FAIL with numbers, findings folded vs skipped.
