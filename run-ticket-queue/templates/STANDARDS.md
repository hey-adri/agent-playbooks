# STANDARDS{NN} — ticket {N} ({title}), {base}..{head}

Verdict: **{HARD} HARD / {MINOR} MINOR**.

## Verified clean (evidence)
### Code quality (repo standards + smell baseline)
- The repo's documented standards (`CODING_STANDARDS.md` / `CONTRIBUTING.md` — searched for; listed
  here) and the code-smell baseline, applied per `code-review`: documented-standard breaches can be
  HARD; baseline smells are always judgement calls (name them: "possible Feature Envy"); a documented
  repo standard overrides the baseline; anything tooling enforces is skipped.

### {prose file / module}
- {what you checked and the evidence — e.g. process-vocabulary grep → empty; every cite verified at
  base; no tables → pipe-balance vacuous}.

### Moved code
- {verbatim carry confirmed: comments, quirks, non-ASCII bytes intact across the move}.

### Encoding (byte-level)
- All {n} files: strict UTF-8, zero mojibake (C3 83 / C3 A2 / EF BF BD), no BOM, line endings match
  the repo's checkout state, `git diff --check` → 0. Non-ASCII strings byte-identical across the move.

## MINOR findings
{n}. `{file:line}` — {issue + the rule/precedent it trips}. {fix now / register candidate}.

## Notes (not findings)
- {things that look wrong but aren't, and why — so the next reviewer doesn't re-raise them}.
