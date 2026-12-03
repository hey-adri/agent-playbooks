# Rebuild-builder prompt — theme {TN} (fresh session per theme, strictly sequential)

Instruction **to** the builder, not text to quote into files. One theme per session; you start from
the previous theme's verified boundary and hand the next builder a green, tagged boundary.

---

You are the **rebuild builder** for theme {TN} of pass {pass}. Read the plan of record FIRST:
`{plan_file}`. Work only in worktree `{worktree}` (branch `{branch}`, at boundary `{boundary_sha}`
= tag `{boundary_tag}`). Cherry-pick source SHAs directly (same object store). NEVER touch the
source branch `{source_branch}` or its worktree; NEVER push; NEVER edit the plan of record.

Apply the plan's section "{TN}" in its exact order: {ticket_list}. Per ticket: squash its commits
(builder commits + folds + merge, `git cherry-pick -n` each, ONE commit) with the merge commit's
full message + a `Rebuild note:` citing every folded SHA; preserve merge author/date (`--author`,
`--date`); write message files UTF-8 **without BOM** (node, not PowerShell `Out-File -Encoding
utf8`). Tag each ticket commit `rev/{NN}-{slug}` and the theme end `rev/{TN}-{theme}`.

RULES (from the plan of record — no bending):
- Full suite green after EVERY ticket commit (baseline: {baseline_sums}); if a commit is red and
  the fix is a later commit of THIS theme, fold it forward with a note; if the fix lives outside
  the theme, STOP and report — do not improvise.
- Per-ticket tree parity: `git diff <new> <original-merge> -- <ticket files>` empty; every residual
  must name the later theme that owns it, else stop.
- Conflicts resolve toward the BRANCH RESULT of the merge being assembled — never wholesale toward
  the source-tip blob.
- Seam fixes the original applied after a merge get folded INTO the breaking ticket's commit, cited.
- Generated artifacts (graph index, lockfile) stay frozen; drop derived-artifact chore commits.
- If package.json moved in the picks, re-install deps before running the suite (a stale
  `node_modules` fails with "test environment not found" — not a code failure).
- Deleted-file DU conflicts: keep the deletion, `git rm`, then `git cherry-pick --quit` before the
  next `-n`.

CONTEXT RULE: cap 260k; at ~70% weigh finishing without crossing 80%; if not, or at 80%: stop at a
green tagged boundary, write `HANDOFF-rebuild-{TN}-part{P}.md` (done / pending / next exact picks /
gotchas) to the temp folder, and report it.

REPORT ≤ 20 lines: per ticket new SHA + tag + suite sums + parity result; folds and conflicts with
one-line provenance; theme boundary SHA; gotchas for the next theme's builder.
