# Rebuild plan of record — pass {pass} (branch {rebuild_branch})

UNTRACKED working document. It must never enter the tree under review (the final byte-identity
gate compares tracked trees — keep this file untracked or outside the repo).

## Identity
- Source of truth: branch `{source_branch}` tip `{source_sha}` (frozen; never modified).
- Base commit: {base_sha} (the pass base; rebuild starts here).
- Worktree: {worktree_path} — deps installed against the BASE manifest; re-`install` after any
  theme whose picks change package manifests.

## Hard rules
1. NEVER push. NEVER touch the source branch/worktree.
2. Final tree BYTE-IDENTICAL to `{source_sha}`: `git diff {rebuild_branch} {source_branch}` empty.
3. Every ticket commit ends with the FULL suite green; seam fixes fold INTO the breaking ticket.
4. One squashed commit per ticket (merge message + `Rebuild note:` citing folded SHAs, author/date
   preserved, UTF-8 without BOM). Infra commits keep their original shape.
5. DROP derived-artifact chore commits; their final state lands in the FINAL commit.
6. Tags: `rev/<NN>-<slug>` per ticket (NN = rebuild sequence), `rev/<TN>-<theme>` per theme end.
7. Conflicts resolve toward the branch result of the merge being assembled, never toward the tip.

## Theme map (owner-approved {date})

| # | Theme | Tickets / commits (application order) | Boundary tag |
|---|---|---|---|
| T0 | {theme} | {shas...} | rev/T0-{slug} |
| ... | | | |

Final commit: generated artifacts' tip state + closing docs; tags `rev/{NN}-final-landing` +
`rev/T{last}-{theme}`.

## Verification gates
- Per ticket: full suite (exact sums vs baseline {suite_sums}).
- Per theme: type-check 0; per-ticket blob equality vs the original merges (residuals → named
  later theme or STOP).
- After the final commit, ALL of: identity diff empty; suite sums equal the source tip's;
  type-check 0; production build green via the project's CI env recipe (state the recipe:
  {build_env_recipe}); tag inventory + commit count match this file.
- The orchestrator RE-RUNS the identity diff and the suite independently before reporting done.

## Environment gotchas (append as learned)
- {e.g. stale node_modules masquerades as test failure; BOM in commit message files; DU conflicts
  on files deleted by earlier themes; bare production build needs the CI env file}

## Deviations log (append per theme)
- {theme}: {deviation + provenance cite}
