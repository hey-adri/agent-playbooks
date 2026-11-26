# BUILD{NN} — ticket {N} ({title})

Worktree `{sweep-NN-slug}`, branch `sweep-{NN}-{slug}`, base `{sha}`.
Commits: `{sha1}` {what} · `{sha2}` {what} · …  (pins first → moves/fixes → doc/status truth)

Drop any section the ticket doesn't exercise. Report measured numbers, never assertions — the GV
re-measures every one of them.

## 1. Structural before/after  (drop if none)
The method and command used. BEFORE (fresh measure at base) vs AFTER (at HEAD), the delta, and
whether it is accepted.

## 2. Pins  (characterization, written before the move)
File, test count, and a table of the pinned scenarios (input → pinned bytes / behaviour). State that
the file is zero-diff from the pin commit to HEAD *by expectation*.

## 3. New surface  (contract / module / seam — drop if none)
Exports and their roles.

## 4. Importers after the move
Who imports what; confirm no importer still points at a deleted module (no shim).

## 5. Gates
- type-check → exit {n}
- full suite → exit 0, **{suites} / {tests} / {snapshots}** = baseline {…} + the attributed delta
- cite multiset vs base: {before} → {after}, delta {…}
- pin file `git diff {pinSha}..HEAD` → {0} lines
- `git diff --name-status {base}..HEAD` → {n} files ({A/M split}); goldens/snapshots/lockfile/generated untouched
- any flake: the sanctioned remedy used, then the green re-run

## 6. Notes for the orchestrator
Committed-index staleness, brief status, anything a later ticket must know.

## 7. Fold (review findings) — commit `{sha}`
Each finding → folded / skipped (why). Fold-HEAD gate numbers.
