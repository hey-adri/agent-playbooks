# Handoff — {pass} orchestrator, {state}

A fresh orchestrator session starts here. Open with mission state in two sentences: what's merged,
what's built, what's next. State the successor's FIRST action ({confirm the design record / continue
ticket N}) — do not bury it.

## Repo state (verified {date})
Trunk / pass-branch SHAs; what's pushed vs local-only; tag numbering; worktrees (which are yours,
which are the user's — never touch those); install / dependency state.

## Tracker state
Issues filed / closed / open; cross-project items; anything owed.

## The design record (owner-approved — do NOT re-litigate; briefs are the review surface)
The mechanics paragraph (the per-ticket pipeline), then the queue: numbered tickets, each = scope +
target files + settled rulings inline.

## Doctrine (carried from prior passes)
KEEP cites; process vocabulary stays out of committed text; the current rule stated once; fence =
contract; pins before moves; the review axes (Standards / Spec / gates / a11y when on); fold = one
commit; cumulative
GV before merge.

## Environment gotchas
Runner flags, flake remedy, no-install rule, encoding traps, tracker-CLI quirks, derived-artifact hook
behaviour. These go verbatim into every subagent prompt.

## Artifacts (temp folder `{path}`)
Notes file, register, audits, prior evidence, prior handoff.

## Next actions (ordered)
1. {first action}
2. {…}
