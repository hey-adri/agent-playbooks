# A11y axis prompt — ticket {N} (wraps the repo's a11y audit skill)

The repo's a11y audit skill ({audit skill} — named in the notes file) drives this review; run it
**in parallel with** the `code-review` axes and the GV sub-agent (`prompts/review.md`,
`prompts/gate-verify.md`).

---

Load the **`{audit skill}`** skill and audit the builder's branch in worktree `{path}`: diff
`{base}...{head}` (three-dot). The skill's commands diff against the current checkout's HEAD, so
run them as `git -C {path} diff {base}...{head}` — otherwise the audit reviews the orchestrator's
pass branch, not the builder's unmerged work. Apply the skill's audit procedure to the **diff's
reach** — the changed components and the pages/states they appear in — never a full page-type
campaign.

- Findings carry the skill's own severity and evidence basis; its blocking tier is **HARD** (the
  fold must address it); MINORs fold when cheap, else register, per the usual rule.
- You review, you don't fix and you don't ticket: no edits, no commits, no
  tracker filings — findings enter the fold and the register; ticketing
  belongs to the campaign's Diff phase.
- Report → `A11Y{NN}.md` (shape: `templates/A11Y.md`) to `{temp dir}`, never the worktree.

CONTEXT RULE (carry into the sub-agent): cap 260k; at ~70% weigh finishing without crossing 80%;
if not, or at 80%: stop at a read-only checkpoint, write `HANDOFF-{N}-a11y-part{P}.md` (done /
pending / decisions / next) to the temp folder, and report it.

REPORT ≤ 8 lines: HARD/MINOR per severity tier, verdict, one line per HARD finding.
