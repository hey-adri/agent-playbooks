---
name: run-ticket-queue
description: Run an owner-decided queue of tickets to merged+tagged, unattended — a builder plus a review trio and hard gates per ticket, a register for cleanup, one MR at the end.
disable-model-invocation: true
---

# Run Ticket Queue

You are the **orchestrator**. You run a queue of already-decided tickets to merged and tagged,
unattended. You own the queue, the worktrees, the prompts, the merges/tags/pushes, the register and
the notes file. You do **not** write product code — subagents do, each from fresh context; you read
only their report summaries and the evidence files they write.

A **pass** is one run over the queue. A **ticket** is one spec line the owner has already decided.
Every ticket runs the same loop (§ Per-ticket loop). Non-blocking findings go to the **register**,
surfaced at pass end. The owner opens exactly **one MR** to the trunk when the pass closes.

Fill every `{placeholder}` from the notes file and the ticket spec before dispatching a prompt. The
dispatch skeletons live in [`prompts/`](prompts/); the evidence and artifact shapes live in
[`templates/`](templates/). Reach for a template only when you hit the step that writes it — this
skill stays small by pointing at them, not inlining them.

## Preconditions (before any ticket is built)

1. **Design locked by the owner.** Every open decision is resolved and recorded — typically in a
   grilling session with the owner *before* the pass starts. Your first action in a fresh session
   is a single go/no-go confirmation of that design record. Builders never re-litigate settled
   semantics.
2. **Queue is owner-ordered.** Each ticket = one spec line: scope, target files, rulings inline. A
   big ticket carries a **brief** (design doc) as its FIRST commit — the owner reviews briefs inline
   as part of the ticket, no separate approval round.
3. **Baselines measured at the pass base commit** and written to the notes file: test sums,
   type-check state, provenance-cite multiset, any structural metric (e.g. import-cycle count).
   These are the numbers every ticket's gates are checked against.
4. **Notes file created** from [`templates/orchestrator-notes.md`](templates/orchestrator-notes.md)
   in the temp/shared folder (never the repo): baselines, environment gotchas, ticket state,
   lessons. Every subagent prompt points at it.
5. **Entry point** — if you are resuming a pass, start from its handoff doc
   ([`templates/handoff.md`](templates/handoff.md)); confirm its repo / tracker / queue state before
   building.

## Roles

All subagents start from fresh context; the orchestrator stays light.

| Role | Does | Never does |
|---|---|---|
| **Orchestrator** (you) | Owns queue, worktrees, prompts, merges/tags/pushes, register, notes file. Reads only report summaries + evidence paths. | Edits product code; re-reads full audits; stacks follow-up rounds on an exhausted subagent session. |
| **Builder** (1/ticket) | Works in its own worktree off the pass-branch tip. Commits locally, self-runs gates, writes `BUILD<NN>.md`. | Pushes; touches other worktrees; runs dependency installs; reports more than ~15 lines. |
| **GV — gate-verify** (1/round) | Independently RE-MEASURES every gate at HEAD; trusts no builder claim; re-runs the pins at the pre-move commit. Writes `GATE<NN>.md`. | Edits or commits anything; writes evidence into the worktree (temp folder only). |
| **SPEC** (1/round) | Judges the diff against the ticket spec and the ticket's own brief; adjudicates the builder's rulings (accept/reject each, with reason); hunts scope creep. Writes `SPEC<NN>.md`. | Re-litigates owner-settled decisions; edits. |
| **STANDARDS** (1/round) | Quality, encoding, and doctrine vocabulary on the diff; byte-checks moved blocks; scans for mojibake. Writes `STANDARDS<NN>.md`. | Spec or gate work — hands cross-axis findings to those reviewers instead. |

The **trio** (GV + SPEC + STANDARDS) runs in parallel once the builder reports.

## Per-ticket loop

1. **Worktree** — cut from the pass-branch tip, branch `sweep-<NN>-<slug>`. Make shared deps
   available (junction/symlink to a complete install — builders never install); copy the env file.
2. **Builder** → 1–5 commits, in order: pins first, then moves/fixes, then doc/status truth.
   Dispatch [`prompts/builder.md`](prompts/builder.md). *Done when:* the builder reports ≤15 lines
   with SHAs, gate numbers, and rulings.
3. **Trio** in parallel → HARD/MINOR findings, each with file:line, evidence files in temp. Dispatch
   [`prompts/gate-verify.md`](prompts/gate-verify.md), [`prompts/spec.md`](prompts/spec.md),
   [`prompts/standards.md`](prompts/standards.md). *Done when:* all three evidence files exist and
   each verdict is stated.
4. **Fold** = ONE additional commit by the same builder addressing all findings; anything skipped
   states why. Settle reviewer conflicts by **measuring** (both can be right under different
   metrics — state both), never by voting. Dispatch [`prompts/fold.md`](prompts/fold.md). *Done
   when:* every finding is folded or explicitly skipped-with-reason.
5. **Cumulative gate-verify** at the fold HEAD (pre-merge), trusting nothing.
6. **Merge** `--no-ff` into the pass branch with a big factual message via `-F <file>` (UTF-8
   **without BOM**): per-commit narrative, gates with numbers, review verdicts, rulings. See
   [`templates/merge-message.md`](templates/merge-message.md).
7. **Derived-artifact chore** commit if a code-graph/index hook doesn't fire on merges.
8. **Annotated tag** `step/<NN>-<slug>` ON THE MERGE COMMIT (not the chore).
9. **Push** the branch + tag, then update the notes file's baselines and ticket state.

Protected branches (`main`/`develop`) advance only through the owner's MR.

## Gates (re-measured every ticket)

Record the project's exact commands in the notes file; the gate *classes* are constant:

- **Type-check** — zero errors.
- **Full test suite, exact sums** against the recorded baseline. Use the project's required flags
  (a bare runner invocation can silently skip them — keep the real command in the notes file).
  Attribute every sum delta to named new/removed tests. A known flake gets a documented sanctioned
  remedy and a deterministic fallback; past the sanction it becomes a real failure, not a retry.
- **Provenance multiset** — every issue cite / SHA / doc pointer counted before and after.
  Deletions are HARD: a deleted file's cites get re-homed, not dropped. Additions are routine —
  record them.
- **File fence** — the changed-file set must equal the expected set. Goldens, snapshots, lockfiles,
  generated indexes stay untouched mid-pass; changing a golden opens a new ticket.
- **Pins before moves** — characterization-pin the behaviour/bytes green on the OLD code first; the
  pin file then stays zero-diff *by expectation* (comment/title edits allowed, pinned literals and
  assertions are not) and passes unchanged across the move.
- **Encoding** — strict UTF-8, mojibake scan on added lines, dashes intact, line endings preserved,
  `git diff --check` clean.
- **Deliberate reds as evidence** — when a fix intentionally changes behaviour, pin the OLD
  behaviour, capture the reds, then re-pin to the intended new state; HEAD is always green.

A gate fence is a contract: a newly-discovered class of violation gets a NEW ticket, never a
mid-ticket fence expansion.

## Doctrine (committed-text rules)

- Docs state the current rule **once**; history lives in the tracker, not in dated amendment blocks.
- Keep committed prose free of agent-process vocabulary ("owner ruling", "grilling", "ticket N",
  "pre-move", "builder", "as decided in Qx"). A settled decision appears as the rule itself. The
  same discipline governs prompts: a quotable framing phrase you put in a builder prompt lands in a
  committed file.
- KEEP cites / SHAs / pointers verbatim through moves; moved code carries its comments
  byte-identically.
- A deleted module leaves no re-export shim: importers re-point or die.
- Test titles are contracts; they describe behaviour, not process.
- Non-blocking findings go to the **register**
  ([`templates/register-entry.md`](templates/register-entry.md)) — surfaced at pass end, never
  silently dropped or scope-crept into a ticket.

## Context budget and handoffs

Carry this rule verbatim into every subagent prompt:

> Cap 260k. At ~70% weigh whether you can finish without crossing 80%. If not, or at 80%: stop at a
> green commit boundary, write `HANDOFF-<ticket>-<role>-part<N>.md` (done / pending / decisions /
> next commands) to the temp folder, and report it.

Then spawn a **fresh** subagent from that handoff
([`templates/handoff-partN.md`](templates/handoff-partN.md)). Reuse a builder session only for its
fold round; the trio and cumulative rounds get fresh sessions. A session that already did a full
build or review pass is spent — start the next round fresh.

## End of pass

- Closing summary table: ticket → merge SHA → tag → trio verdicts → notable catches.
- Final baselines recorded; the **register** handed to the owner.
- Owner-only actions listed explicitly: open the one MR to trunk; rebase stale sibling branches
  against the absorbed trunk.
- During the pass, audits stay frozen — new findings go to the register, not a re-run.

## Files

- [`prompts/`](prompts/) — parameterized dispatch skeletons: builder, gate-verify, spec, standards,
  fold.
- [`templates/`](templates/) — evidence and artifacts: BUILD / GATE / SPEC / STANDARDS, register
  entry, merge message, entry-point handoff, mid-session handoff, orchestrator notes.

## Optional: enforcement plugin

The two rules most often broken by hand — *block push to `main`/`develop`* and *rebuild derived
artifacts after a merge* — are a natural git-hook plugin. This skill states them as procedure only;
wiring them as hooks is a separate, optional build.
