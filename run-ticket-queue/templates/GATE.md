# GATE{NN} — independent re-measure, ticket {N} ({base}..{head})

**VERDICT: PASS / FAIL** ({n}/{n} gates; discrepancies vs BUILD{NN}: {none / list})

Every number here is re-run by the GV, not copied from the builder.

1. **type-check** — `{cmd}` at HEAD → exit {n}.
2. **tests** — `{cmd}` → exit {n}, {first-run green / flake + remedy used}: **{suites} / {tests} / {snapshots}**. Exact claimed totals; skips = baseline skips.
3. **attribution** — new suites run individually ({n}/{n} each); `git diff --name-status {base}..HEAD -- tests/` shows only new files; no existing test modified.
4. **cites vs base** — {method}: base {n} → HEAD {n}, delta {empty / list}. Deletions are HARD.
5. **pin integrity** — `git diff {pinSha}..HEAD -- {pin files}` → {0} lines.
6. **structural metric** — own FRESH extract: {cycles / metric} = {n}; delta vs base; {accepted?}.
7. **{contract / seam check}** — the ticket's specific structural claim, re-verified by grep/read.
8. **diff scope** — `git diff --name-only {base}..HEAD` = {n} files; goldens/snapshots/lockfile/generated untouched.
9. **commits** — exactly {n} ({list}); `git status --porcelain` empty.
