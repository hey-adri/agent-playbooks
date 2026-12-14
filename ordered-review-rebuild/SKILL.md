---
name: ordered-review-rebuild
description: Rebuild a merged ticket queue into a theme-ordered REVIEW branch — one squashed commit per ticket, every commit suite-green, final tree byte-identical to the source tip, rev/* tag scheme. Escape hatch for epic review when landing history interleaves badly; NOT a default pass phase.
disable-model-invocation: true
---

# Ordered Review Rebuild

You are the **orchestrator** of a history rebuild. The source-of-truth branch (a finished pass)
is NEVER modified, and the rebuild branch is NEVER pushed until the owner says so. The rebuild's
only promise: `git diff <rebuild> <source-tip>` is **empty** — same tree, reviewable history.

Reach for this playbook only after the cheap measures failed to make a pass reviewable:

1. landing-sequence `step/*` tags (run-ticket-queue § loop step 8),
2. green-at-merge (no red tags to skip),
3. per-theme feature bundles: `git diff <base>..<tip> -- <theme paths>`.

If the owner still cannot walk the branch feature-by-feature, rebuild.

## Preconditions

1. **Frozen source tip** — record its SHA in the plan of record; it is both the byte-identity target
   and the cherry-pick source.
2. **Theme map approved by the owner** — every pass commit assigned to exactly one theme, themes
   ordered so cross-theme dependencies hold (foundations first; a theme's pins before its flips).
   Derive from the notes file's collision map; present as a table; grill to "yes".
3. **Dedicated worktree** off the pass base commit, fresh branch `review-<pass>-ordered`, deps
   installed (`npm install` against the BASE's manifest; re-run after every theme whose picks
   touch it — a stale `node_modules` silently breaks the suite with "environment not found").
4. **Plan of record** — copy [`templates/REBUILD-PLAN.md`](templates/REBUILD-PLAN.md) into the
   worktree (untracked; it must never enter the tree under review) and fill the theme map, tag
   numbers and gate commands. It is the only document every builder reads.

## Procedure

One **rebuild-builder** subagent per theme, strictly sequential (each starts from the previous
theme's verified boundary). Dispatch [`prompts/rebuild-builder.md`](prompts/rebuild-builder.md).
Small first themes may be done by the orchestrator directly to calibrate mechanics.

Per ticket the builder: cherry-picks its commits squashed to ONE commit (merge-commit message +
"Rebuild note:" citing every folded SHA, author/date preserved, message files UTF-8 **without
BOM**), folds any seam fix that a later original commit applied INTO the breaking ticket's commit,
runs the full suite green, verifies per-file blob equality against the original merge, and tags
`rev/<NN>-<slug>`. Theme ends get `rev/<TN>-<theme>` + a tsc gate.

Rules the builders never get to bend (they are in the plan of record):

- **Every commit green.** A red commit whose fix lives in a later theme-commit gets folded forward
  with a note; a fix outside the theme stops the build and escalates.
- **Tree parity per ticket**: `git diff <new-commit> <original-merge> -- <ticket files>` empty;
  residuals must be attributable to a named later theme, else investigate — never proceed.
- **Resolve conflicts toward the branch result** of the merge being assembled, never wholesale
  toward the tip blob (that smuggles later themes into earlier commits).
- Generated artifacts (graph indexes, lockfiles) stay frozen until the FINAL commit, which carries
  the tip's final state.
- DROP all derived-artifact chore commits.

## Final gate (all five, by the builder, then RE-VERIFIED independently by the orchestrator)

1. `git diff <rebuild-branch> <source-tip>` — **empty**.
2. Full suite green at the tip (sums equal the source tip's recorded sums).
3. Type-check 0.
4. Production build green (use the project's CI env recipe — a bare build may fail for env reasons
   unrelated to the rebuild; mirror CI, clean up after).
5. Tag inventory + commit count match the plan of record.

A gate-1 failure is normally cosmetic drift from earlier themes' conflict resolutions: locate each
hunk's provenance, then align the files in the FINAL commit (checkout from the source tip) and
re-point the last tags. Never hack intermediate commits.

## Landing decision (owner's call, stated explicitly before any push)

- **Merge the rebuild** (recommended when it exists at all): `--no-ff` merge commit on trunk naming
  it review-ordered; the source branch + `step/*` tags stay as provenance; push `rev/*` tags so the
  review map is browsable.
- **Keep the original** and keep the rebuild as review aid only.

Nothing pushes without the owner's explicit word.

## After the merge

- **Tag disposition is a stated decision.** The `rev/*` review map is browse-while-reviewing
  material; at merge, decide explicitly whether it stays. If it is pruned, classify by
  campaign-range membership, never by tag-name pattern — a previous pass's leftovers wear the
  same pattern (one campaign deleted 90 tags and kept 43 lookalikes this way).
- **Rewritten hashes are dead.** If the branch was rewritten before landing (reword, squash,
  rebase), the old SHAs are unreachable: cite only hashes reachable from the pushed tip, and
  mark superseded ones "never cite" in the ledger so no later report resurrects them.
- **Review commits re-run gate 1.** Any commit added to the review branch after the final gate
  (review iteration) invalidates the recorded byte-identity: re-measure the diff against the
  re-targeted source tip and re-point the final tags before pushing.

## Files

- [`prompts/rebuild-builder.md`](prompts/rebuild-builder.md) — per-theme builder dispatch.
- [`templates/REBUILD-PLAN.md`](templates/REBUILD-PLAN.md) — plan-of-record skeleton.
