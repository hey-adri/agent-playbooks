---
name: run-ticket-queue
description: Run an owner-decided queue of tickets to merged+tagged, unattended — a builder plus a review (code-review + gates) per ticket, a register for cleanup, one MR at the end. Composes the Matt Pocock engineering skills and the graphify graph.
disable-model-invocation: true
---

# Run Ticket Queue

You are the **orchestrator**. You run a queue of already-decided tickets to merged and tagged,
unattended. You own the queue, the worktrees, the prompts, the merges/tags/pushes, the register and
the notes file. You do **not** write product code — subagents do, each from fresh context; you read
only their report summaries and the evidence files they write.

This skill does **not** reimplement planning or review — it *conducts* the Matt Pocock engineering
skills (`grilling`, `to-spec`, `to-tickets`, `code-review`, `tdd`, `domain-modeling`, `retro`, …) and
the repo's **graphify** graph. It is a harder, more disciplined variant of `implement-spec`: same
loop, plus a per-ticket review round, a fold, cumulative gate-verify, per-ticket merge + tag, a
register, and a context-budget/handoff discipline.

A **pass** is one run over the queue. A **ticket** is one spec line the owner has already decided.
Every ticket runs the same loop (§ Per-ticket loop). Non-blocking findings go to the **register**,
surfaced at pass end. The owner opens exactly **one MR** to the trunk when the pass closes.

Fill every `{placeholder}` from the notes file and the ticket spec before dispatching a prompt. The
dispatch skeletons live in [`prompts/`](prompts/); the evidence and artifact shapes live in
[`templates/`](templates/). Reach for a template only when you hit the step that writes it — this
skill stays small by pointing at them, not inlining them.

## 0. Environment check (hard dependency — do this first)

This skill only works when its dependencies are installed: the **Matt Pocock engineering skills** and
the repo's **graphify** graph. Before any ticket, verify both are present; if either is missing,
**stop and guide setup** — do not proceed on a partial setup. The full roster (which skills this skill
*calls* vs. which the owner runs), the check commands, and the setup steps are in
[`SETUP.md`](SETUP.md).

## Preconditions (before any ticket is built)

1. **Design locked by the owner.** Run a grilling session with the owner to resolve the decision
   tree (Q1..Qn) and record it. **Default to grilling WITH docs** — Matt's routing rule is "a
   codebase to align against → `grill-with-docs`", and a pass always has one: load `grilling` and
   `domain-modeling` together (that pair is all `grill-with-docs` is), so each settled term lands
   in `GLOSSARY.md` the moment it resolves and gate-passing decisions land in `docs/adr/`. Grill
   WITHOUT docs (`grilling` alone — what `grill-me` runs) only when there is no repo to align
   against or the owner wants nothing written. Before round 1, **state the mode and the reason** —
   "grilling with docs: I'll write `GLOSSARY.md` and `docs/adr/` as we settle" / "grilling without
   docs: stateless, nothing written" — and honour a switch either way on the owner's word,
   mid-session included: the interview continues on the same tree, only the writing stops or
   starts. (The owner may also type `/grill-with-docs` or `/grill-me` himself — both are
   user-invoked.) `grill-with-docs` is reported to silently skip its writing half when driven from
   an orchestration layer like this one — after the session, verify the writes landed (`git status`
   on `GLOSSARY.md` and `docs/adr/`). Record the mode in the notes file. Your first action in a
   fresh session is a single go/no-go confirmation of that record. Builders never re-litigate
   settled semantics.
2. **Queue produced and owner-ordered.** The owner produces it with `to-spec` + `to-tickets` (a
   feature), `improve-codebase-architecture` → grill → `to-tickets` (a refactor pass), or a pre-pass
   audit campaign — the repo's a11y audit skill (e.g. `a11y-audit`) run over the page types, its
   findings ticketed (a remediation pass). Each ticket
   = one spec line: scope, target files, rulings inline. A big ticket carries a **brief** (design doc)
   as its FIRST commit — the owner reviews briefs inline, no separate approval round.
3. **Rebuild decision — asked BEFORE going AFK.** With the queue ordered, the orchestrator weighs
   whether the pass justifies an end-of-pass `ordered-review-rebuild`: recommend YES when the queue
   is big (~10+ tickets) with parallel builders, or the collision map shows several themes touching
   shared files, or red seams look likely; otherwise recommend NO. Ask the owner **once**, with the
   recommendation as the default answer — the queue runs unattended, so this is the last moment the
   owner is present to decide. Record question, recommendation and answer in the notes file. On YES:
   the rebuild runs automatically the moment the queue closes (AFK time does the work) and the owner
   returns to both the closing table and a review-ordered branch. On NO: epic review uses the cheap
   feature bundles (§ End of pass).
4. **Baselines measured at the pass base commit** and written to the notes file: test sums,
   type-check state, provenance-cite multiset, and the structural metric (import-SCC count via
   `graphify`). These are the numbers every ticket's gates are checked against. Probe the install
   first where the repo ships an install-integrity check (e.g. `node scripts/check-install.mjs`):
   a corrupt `node_modules` otherwise surfaces mid-setup as a cryptic "`tsc` is not recognized".
5. **Notes file created** from [`templates/orchestrator-notes.md`](templates/orchestrator-notes.md)
   in the temp/shared folder (never the repo): baselines, environment gotchas, ticket state, lessons.
   Every subagent prompt points at it.
6. **Entry point** — if you are resuming a pass, start from its handoff doc
   ([`templates/handoff.md`](templates/handoff.md)); confirm its repo / tracker / queue state before
   building.

## Roles

All subagents start from fresh context; the orchestrator stays light.

| Role | Does | Never does |
|---|---|---|
| **Orchestrator** (you) | Owns queue, worktrees, prompts, merges/tags/pushes, register, notes file. Reads only report summaries + evidence paths. | Edits product code; stacks follow-up rounds on an exhausted subagent session. |
| **Builder** (1/ticket) | Works in its own worktree off the pass-branch tip. Builds behaviour changes via the `tdd` skill; commits locally, self-runs gates, writes `BUILD<NN>.md`. | Pushes; touches other worktrees; runs dependency installs; reports more than ~15 lines. |
| **`code-review`** (Matt's skill, 1/ticket) | The two-axis review of the ticket diff — **Standards** (repo `CODING_STANDARDS.md`/`CONTRIBUTING.md` + the code-smell baseline) and **Spec** (faithful to the ticket/brief). Two parallel fresh sub-agents, reported side by side. The Spec axis also adjudicates the builder's rulings (accept/reject each, with reason). | Re-litigates owner-settled decisions; edits; reranks findings across the two axes. |
| **A11y axis** (repo a11y audit skill, UI tickets only) | Audits the diff's reach via the repo's a11y audit skill; blocking findings are HARD. | Edits; runs a full page-type campaign; invents severity the skill doesn't define. |
| **GV — gate-verify** (review + cumulative) | Independently RE-MEASURES every gate at HEAD; trusts no builder claim; re-runs the pins at the pre-move commit. Writes `GATE<NN>.md`. | Edits or commits anything; writes evidence into the worktree (temp folder only). |

The review round runs `code-review` (its two axes) **in parallel with** the GV sub-agent — three
review sub-agents total, two of them Matt's; UI tickets add a fourth, the a11y axis (loop step 3).
`code-review` carries the code-quality brain; GV adds the measurement axis Matt's review doesn't
have.

## Per-ticket loop

1. **Worktree** — cut from the pass-branch tip, branch `sweep-<NN>-<slug>`. Make shared deps
   available (junction/symlink to a complete install — builders never install); copy the env file.
2. **Builder** → 1–5 commits, in order: pins first, then moves/fixes, then doc/status truth.
   Behaviour-changing tickets build via `tdd`. Dispatch [`prompts/builder.md`](prompts/builder.md).
   *Done when:* the builder reports ≤15 lines with SHAs, gate numbers, and rulings — every claim a
   **commit object**: index state is volatile, so staged-but-uncommitted work is not done work (it
   gets swept into someone else's commit or lost). On a shared worktree, commit with pathspecs —
   never a bare `commit -a` — and the orchestrator clears stale index state before each landing.
3. **Review round** — call `code-review` on the ticket diff (Standards + Spec), and run the GV
   sub-agent in parallel. Adjudicate the builder's rulings in the Spec axis. Dispatch
   [`prompts/review.md`](prompts/review.md) and [`prompts/gate-verify.md`](prompts/gate-verify.md).
   **a11y axis:** first judge whether the ticket changes frontend behaviour (the notes file's UI
   surface decides — paths plus anything observable in the browser); if it does and the repo carries
   an a11y audit skill, dispatch
   [`prompts/a11y-audit.md`](prompts/a11y-audit.md) in the same round and record the judgement in
   the notes file. *Done when:* `SPEC<NN>.md`, `STANDARDS<NN>.md`, `GATE<NN>.md` exist and each
   verdict is stated, plus `A11Y<NN>.md` whenever the axis fired.
4. **Fold** = ONE additional commit by the same builder addressing all findings; anything skipped
   states why. Settle reviewer conflicts by **measuring** (both can be right under different
   metrics — state both), never by voting. Dispatch [`prompts/fold.md`](prompts/fold.md). *Done
   when:* every finding is folded or explicitly skipped-with-reason.
5. **Cumulative gate-verify** — re-run [`prompts/gate-verify.md`](prompts/gate-verify.md) at the fold
   HEAD (pre-merge), trusting nothing. *Done when:* the cumulative `GATE<NN>.md` verdict is PASS. On
   FAIL the ticket returns to the fold (step 4); the merge only ever runs on a PASS.
   **Green-at-merge (parallel landings):** when builders run in parallel, verify the suite on the
   POST-MERGE tree (merge into a scratch worktree if the real branch must stay clean). A seam a
   merge opens gets its fix folded forward BEFORE the next merge lands — no tag may ever point at
   a red tree; a red landing is a process failure, not a follow-up commit.
6. **Merge** `--no-ff` into the pass branch with a big factual message via `-F <file>` (UTF-8
   **without BOM**): per-commit narrative, gates with numbers, review verdicts, rulings. Merge the
   **branch** (`git merge --no-ff sweep-<NN>-<slug>`) so the tip is what review verified — SHAs
   quoted in reports are for the record, never merge arguments. See
   [`templates/merge-message.md`](templates/merge-message.md).
7. **Derived-artifact chore** — rebuild the graphify graph if the merge didn't fire the hook.
8. **Annotated tag** `step/<NN>-<slug>` ON THE MERGE COMMIT (not the chore). `<NN>` is the
   **landing sequence number**, not the ticket number — parallel builders land out of ticket order,
   and the tag series must read chronologically. Put the ticket number in the tag message.
9. **Push** the branch + tag, then update the notes file's baselines and ticket state.

Steps 6–9 together are a **landing**, and a landing must be resumable: an interrupted landing is
re-run, not redone. Before each sub-step check whether it already happened — merge: `HEAD^2` is the
ticket tip; tag: `git tag -l step/<NN>-*`; push: remote tip equals local; tracker note: the note id
is in the notes file — and skip what landed. Record each sub-step's completion in the notes file the
moment it completes.

State-changing git commands (`merge`, `tag`, `push`, `checkout --`, `worktree remove`) always run as
`git -C <absolute worktree path> …` — never from the shell's cwd, which a failed `cd` or a `;`-chain
can silently retarget at another repo (near-miss: a stack-repo push landing in a frontend checkout,
survived only because the refspec matched nothing). Before a push or a tag, assert the target:
`git -C <path> rev-parse --show-toplevel` and `git -C <path> remote get-url origin`.

Protected branches (`main`/`develop`) advance only through the owner's MR.

## Gates (re-measured every ticket)

Record the project's exact commands in the notes file; the gate *classes* are constant:

- **Type-check** — zero errors.
- **Harness honesty** — green is the exit code **plus** clean harness output:
  tee the run and fail on config warnings. A runner that prints
  `Validation Warning: unknown option` while exiting 0 has not applied your
  config — probe at pass start that each config knob actually applies (a
  warning about an option names a config you don't have); a watchdog that
  never applied hid behind exactly this for weeks.
- **No silent skips** — a gate that cannot run (missing credential, missing
  tool) states SKIP in the verdict; a skipped gate never counts toward green.
  (A provenance gate skipped itself all campaign for want of a CI token, and
  the pipeline stayed green.)
- **Artifact build** — the production build runs MID-pass, not just at close:
  render harnesses skip the serialization and prerender paths, so that class
  of breakage surfaces late and expensive otherwise.
- **Full test suite, exact sums** against the recorded baseline. Use the project's required flags
  (a bare runner invocation can silently skip them — keep the real command in the notes file).
  Attribute every sum delta to named new/removed tests. A known flake gets a documented sanctioned
  remedy and a deterministic fallback; past the sanction it becomes a real failure, not a retry.
- **Provenance multiset** — every issue cite / SHA / doc pointer counted before and after.
  Deletions are HARD: a deleted file's cites get re-homed, not dropped. Additions are routine —
  record them.
- **File fence** — the changed-file set must equal the expected set. Goldens, snapshots, lockfiles,
  generated indexes (incl. `graphify-out/graph.json`) stay untouched mid-pass by builders; changing
  a golden opens a new ticket.
- **Pins before moves** — characterization-pin the behaviour/bytes green on the OLD code first; the
  pin file then stays zero-diff *by expectation* (comment/title edits allowed, pinned literals, URLs,
  and assertions are not) and passes unchanged across the move.
- **Structural metric** — import-SCC count (or the project's equivalent) re-measured on a **fresh
  `graphify` extract**, never the committed index.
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
- Use the `codebase-design` vocabulary (module, interface, depth, seam, adapter, leverage, locality)
  for architecture talk; keep `GLOSSARY.md` and `docs/adr/` current via the `domain-modeling` skill.
- Non-blocking findings go to the **register**
  ([`templates/register-entry.md`](templates/register-entry.md)) — surfaced at pass end, never
  silently dropped or scope-crept into a ticket.

## Context budget and handoffs

Carry this rule into every subagent prompt — verbatim for the builder, review, and fold; the
gate-verify and a11y variants stop at a read-only checkpoint instead of a commit boundary:

> Cap 260k. At ~70% weigh whether you can finish without crossing 80%. If not, or at 80%: stop at a
> green commit boundary, write `HANDOFF-<ticket>-<role>-part<N>.md` (done / pending / decisions /
> next commands) to the temp folder, and report it.

Then spawn a **fresh** subagent from that handoff
([`templates/handoff-partN.md`](templates/handoff-partN.md)). Reuse a builder session only for its
fold round; the review round and cumulative rounds get fresh sessions. A session that already did a
full build or review pass is spent — start the next round fresh. Heartbeat long-runners: silence
past ~1h is a status check, not a success signal (a dead builder sat unnoticed for 15h once — the
ticket looked in-flight and wasn't).

## End of pass

- Closing summary table: ticket → merge SHA → tag → review verdicts → notable catches.
- Final baselines recorded; the **register** handed to the owner.
- **Epic-review aid — execute the recorded decision** (Precondition 3): if the owner pre-approved
  the rebuild, run the sibling playbook **`ordered-review-rebuild`** NOW (right after the queue
  closes, while AFK) and hand the owner the review branch with the closing table; if they declined,
  present the cheap view — per-theme feature bundles via `git diff <pass-base>..<tip> -- <theme
  paths>` (the notes file's collision map gives the theme groups). No recorded decision (older
  pass): ask now, with a recommendation, and act on the answer. The rebuild stays an escape hatch
  — green-at-merge + landing-sequence tags (§ Per-ticket loop) are what keep it unnecessary.
- Ask the owner to run the `retro` skill on the pass; the register is its input.
- Owner-only actions listed explicitly: open the one MR to trunk — its source is the pass/review
  branch, **never a provenance branch** (the merge may auto-delete the source, and a provenance
  branch must outlive every MR); rebase stale sibling branches against the absorbed trunk.
- During the pass, audits stay frozen — new findings go to the register, not a re-run. (The a11y
  axis is diff-scoped — loop step 3.)

## Files

- [`SETUP.md`](SETUP.md) — the dependency check (Matt skills + graphify), setup guidance, the
  worktree lifecycle SOP, and the Windows capture gotcha.
- [`prompts/`](prompts/) — parameterized dispatch skeletons: builder, review, a11y-audit,
  gate-verify, fold.
- [`templates/`](templates/) — evidence and artifacts: BUILD / GATE / SPEC / STANDARDS / A11Y,
  register entry, merge message, entry-point handoff, mid-session handoff, orchestrator notes.
- [`scripts/post-note.mjs`](scripts/post-note.mjs) — posts an ASCII note body file to a GitLab
  issue (the tracker bookkeeping of a landing).
- [`scripts/glab-api.mjs`](scripts/glab-api.mjs) — raw-byte `glab api` caller for issue payloads
  (Windows shells corrupt UTF-8 JSON through redirects).

## Optional: enforcement plugin

The two rules most often broken by hand — *block push to `main`/`develop`* and *rebuild the graphify
graph after a merge* — are a natural git-hook plugin (cf. the `git-guardrails-claude-code` skill).
This skill states them as procedure only; wiring them as hooks is a separate, optional build.
