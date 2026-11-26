# Review-round prompt — ticket {N} (wraps the `code-review` skill)

`code-review` is a skill the orchestrator **calls**, not a prompt it writes. This file is the brief
to hand it, plus the two disciplines `code-review` doesn't carry itself (context budget, evidence to
temp). Run it **in parallel with** the GV sub-agent (`prompts/gate-verify.md`).

---

Run the **`code-review`** skill for ticket {N}, reviewing the builder's branch in worktree `{path}`:
fixed point `{base}`, diff `{base}...{head}` (three-dot). `code-review` diffs against the current
checkout's HEAD, so run its commands as `git -C {path} diff {base}...{head}` — otherwise it reviews
the orchestrator's pass branch, not the builder's unmerged work. It runs its two axes as parallel
fresh sub-agents:

- **Standards** — repo `CODING_STANDARDS.md` / `CONTRIBUTING.md` (search for them; they must be on
  the list) plus the code-smell baseline. Distinguish hard violations (documented-standard breaches)
  from judgement calls (baseline smells); a documented repo standard overrides the baseline; skip
  what tooling already enforces.
- **Spec** — faithful to the ticket spec {and brief `{brief-path}`}: missing/partial requirements,
  scope creep, wrong implementations, each quoting the spec line.

**Add to the Spec axis:** adjudicate EACH of the builder's rulings — {rulings list} — accept/reject
with a reason. Do not re-litigate owner-settled decisions.

Then save the two axis reports, kept separate (do not merge or rerank across axes):

- Standards report → `STANDARDS{NN}.md` (shape: `templates/STANDARDS.md`)
- Spec report → `SPEC{NN}.md` (shape: `templates/SPEC.md`)

Both to `{temp dir}`, never the worktree.

CONTEXT RULE (carry into each axis sub-agent): cap 260k; at ~70% weigh finishing without crossing
80%; if not, or at 80%: stop, write `HANDOFF-{N}-{axis}-part{P}.md` (done / pending / decisions /
next) to the temp folder, and report it.

REPORT ≤ 12 lines: HARD/MINOR per axis, verdict, each builder ruling accept/reject.
