# {Pass} orchestrator notes

The single running notes file for the pass. Lives in temp/shared, never the repo. Every subagent
prompt points here. Append as lessons land.

## Environment facts (verified {date})
- Orchestrator worktree / branch, push state.
- **Runner gotcha:** the exact test command WITH required flags, and what a bare invocation breaks.
- Install / deps: which tree to junction into sweep worktrees; the no-install rule.
- Encoding traps (e.g. a shell that ANSI-decodes on read; a BOM added by a file-write command).
- Derived-artifact hook: does it fire on commits? on merges? the chore-commit remedy.
- A11y audit skill: {name / none}; UI surface: {paths that count as frontend behaviour, plus
  anything observable in the browser} — recorded once; the per-ticket axis judgement opens the
  Ticket-state line at dispatch.

## Design record (grilling — precondition 1)
- Mode: {with docs (`grilling` + `domain-modeling`) / without docs (`grilling` only)} — {why;
  switched by the owner at {point}?}.
- Tree: Q1..Qn recorded {where}. With-docs writes verified after the session: {GLOSSARY.md /
  docs/adr diff at {sha} / n-a}.

## Rebuild decision (precondition 3 — asked BEFORE going AFK)
- Weighing: {n tickets, parallel?, collision map, seam risk} → recommendation {yes/no}.
- Owner answer: {yes/no} ({date}). On yes: draft the theme map from the collision map and run
  `ordered-review-rebuild` the moment the queue closes; boundary tags + gates per its plan.
  On no: epic review = feature bundles only.

## Baselines (measure at the pass base commit; update after each merge)
- Tests: {suites} (skip {n}) / {tests} (pass {n} + skip {n}) / {snapshots}.
- Type-check: {0 errors}.
- Cite multiset: {method} → {n} tokens at `{sha}`.
- Structural metric: {e.g. import-cycle count} = {n} at `{sha}`.

## Ticket state
- Ticket {N} {DONE / …}: merged `{sha}` + chore `{sha}`, tag `step/{NN}-{slug}` pushed. Review: {GV
  n/n, SPEC nH/nM, STANDARDS nH/nM, A11Y {fired nH/nM / skipped non-UI / skipped no-skill}} — all
  folded. New
  baseline: {…}. {register entries}.

## Lessons / prompt hygiene
- {e.g. never put a quotable framing phrase in a builder prompt — it lands in a committed file}.

## Owner rule — subagent context budget (all subagents, all sessions)
- Cap 260k. At 70% weigh finishing vs crossing 80%. If not, or at 80%: STOP at a green commit
  boundary, write `HANDOFF-{N}-{role}-part{P}.md` (done / pending / decisions / next) to temp, notify
  the orchestrator.
- Orchestrator: put this rule verbatim in every prompt; resume a heavy session from its handoff or
  start fresh; a session that already did a full build/review pass is spent.
