# Merge message template

Merge with `--no-ff` into the pass branch, message via `-F <file>`. The message is factual: what each
commit did, the gates with numbers, the review verdicts, the rulings. No process vocabulary.

**Encoding: UTF-8 WITHOUT BOM.** Some shells prepend a BOM that lands in the commit subject. On
PowerShell 5.1, `Set-Content`/`Out-File` add one — write the file with:

```powershell
[IO.File]::WriteAllText($path, $msg, (New-Object System.Text.UTF8Encoding($false)))
```

Shape:

```
Merge {branch}: ticket {N} - {title}

{One paragraph: what this ticket changed and why it mattered.}

- {sha} {commit}: {what it did}.
- {sha} {commit}: {what it did}.
- {sha} fold: {findings folded; the measurement that resolved a reviewer disagreement}.

Gates (builder + independent GV re-run): {type-check 0}; {suite} {suites}/{tests}
(+{delta}, fully attributed); cite multiset {identical / +adds, 0 lost}; {n} files, goldens/
snapshots/lockfile untouched; {structural metric re-computed on a fresh extract}.

Review: GV {n}/{n} PASS + cumulative. SPEC {HARD} HARD / {MINOR} MINOR - {one line}. STANDARDS
{HARD} HARD / {MINOR} MINOR - {one line}. A11Y {HARD} HARD / {MINOR} MINOR - {one line, or "axis
off"}. All foldable MINORs folded; {register entries} logged.
```

Draft the message while the cumulative GV runs; fill the merge SHA in at merge time. Self-check the
tag anchor and the message encoding after the first merge of a pass.
