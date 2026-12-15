# SETUP — dependency check and install guidance

`run-ticket-queue` conducts the Matt Pocock engineering skills and the repo's graphify graph. It
does not run without them. Check both at pass start; if either is missing, **stop, guide setup, and
wait** — never begin a ticket on a partial setup.

## What must be present

**Matt Pocock skills.** This skill *calls* the model-invoked ones directly, and *points the owner at*
the user-invoked ones (a skill cannot auto-invoke a user-invoked one — only the human can).

| Called by the orchestrator (model-invoked) | Owner-run (user-invoked) |
|---|---|
| `code-review`, `grilling`, `tdd`, `domain-modeling`, `codebase-design` | `grill-with-docs`, `grill-me`, `to-spec`, `to-tickets`, `improve-codebase-architecture`, `retro`, `setup-matt-pocock-skills` |

**Grilling mode.** The design-lock session (SKILL.md § Preconditions 1) defaults to **with docs**:
`grilling` + `domain-modeling` loaded together, which is exactly what the user-invoked
`grill-with-docs` does (`grill-me` is `grilling` alone, stateless). The orchestrator runs the pair
itself and announces the chosen mode to the owner, so `grill-with-docs` / `grill-me` are optional
conveniences for owners who prefer to type the command — a `MISS` on those two does not block the
pass; a `MISS` on `grilling` or `domain-modeling` does.

**graphify.** The CLI, a committed `graphify-out/graph.json`, and the merge-driver + hooks. The
structural gate (import-SCC count) and the post-merge derived-artifact rebuild both depend on it.

**Repo a11y audit skill (optional).** A UI-facing repo may carry its own a11y audit skill (e.g.
Silice's `a11y-audit`). It serves twice: the review round's **a11y axis** on tickets that change
frontend behaviour (SKILL.md § loop step 3), and a pre-pass audit campaign whose ticketed findings
fill the queue (SKILL.md § precondition 2). Its absence never blocks a pass. A UI repo facing its
first campaign ports this playbook's [`a11y-audit-template`](../a11y-audit-template/SKILL.md):
fill its calibration slots, then rename it `a11y-audit`.

## Check

Skills are discovered from `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills`, and a
project's `.opencode/skills` / `.agents/skills`. A skill is present when `<source>/<name>/SKILL.md`
exists in any of those. From the repo root:

```bash
for s in code-review grilling tdd domain-modeling codebase-design \
         to-spec to-tickets improve-codebase-architecture retro setup-matt-pocock-skills; do
  found=$(ls -d .agents/skills/$s .opencode/skills/$s ~/.config/opencode/skills/$s \
          ~/.claude/skills/$s 2>/dev/null | head -1)
  [ -n "$found" ] && echo "ok   $s -> $found" || echo "MISS $s"
done
```

graphify:

```bash
graphify --version                 # CLI installed?
test -f graphify-out/graph.json && echo "graph.json present"
git config merge.graphify.driver   # union-merge driver configured for this clone?
git config core.hooksPath          # repo hooks (e.g. .githooks) configured?
```

PowerShell (Windows) equivalent:

```powershell
$names = 'code-review','grilling','tdd','domain-modeling','codebase-design',
         'to-spec','to-tickets','improve-codebase-architecture','retro','setup-matt-pocock-skills'
$roots = '.agents/skills','.opencode/skills',"$HOME/.config/opencode/skills","$HOME/.claude/skills"
foreach ($s in $names) {
  $hit = $roots | Where-Object { Test-Path (Join-Path $_ "$s/SKILL.md") } | Select-Object -First 1
  if ($hit) { "ok   $s -> $hit" } else { "MISS $s" }
}
graphify --version; Test-Path graphify-out/graph.json
git config merge.graphify.driver; git config core.hooksPath
```

Probe the optional a11y audit skill with the same loop under its own name (e.g. `a11y-audit`): a
`MISS` there is informational — the axis is off.

Treat a `MISS` from the required roster, a failed `graphify --version`, a missing `graph.json`, or
an empty `merge.graphify.driver` as "not set up."

## Set up what's missing

**Matt Pocock skills.** Install the skill set into a discovery path — clone the skills repo into
`~/.config/opencode/skills/` (global, every project) or copy the skill folders into the repo's
`.agents/skills/` (versioned with the repo). Then, once per repo, run the router to wire the
per-repo config it assumes:

```
/setup-matt-pocock-skills
```

That records the issue tracker, the triage label vocabulary, and the domain-doc layout
(`GLOSSARY.md` + `docs/adr/`) that `to-spec` / `to-tickets` / `triage` / `domain-modeling` read.

**graphify.** Install the CLI, then run the repo's documented per-clone setup (its `CLAUDE.md` /
`AGENTS.md` carries the exact commands — they set `core.hooksPath` and the `merge.graphify.driver`,
and differ by machine). Confirm with `graphify update .` that `graphify-out/graph.json` builds. In CI
or environments without the CLI, set `GRAPHIFY_SKIP_HOOK=1`.

## Worktree lifecycle (builder/GV scratch trees)

Cut: `git worktree add <temp>\worktrees\wt-<NN>-<slug> -b sweep-<NN>-<slug> <pass-tip>`; give it deps
without an install — `cmd /c mklink /J <wt>\node_modules <complete-tree>\node_modules` — and copy the
repo's ignored env file (read `.gitignore` for its name; it is not always `.env.local` — Silice uses
`.env`). Builders never install.

Remove (the SOP — a junction is a link, and recursive tools follow it into the real tree):

```powershell
# 1. verify: porcelain empty AND branch tip is an ancestor of the pass tip
# 2. verify: no running container bind-mounts inside the tree
docker ps --format '{{.Names}}' | ForEach-Object { docker inspect $_ --format '{{.Name}} {{range .Mounts}}{{.Source}}`n{{end}}' } | Select-String '<wt-path>'
(Get-Item "<wt>\node_modules" -Force).Delete()   # unlink the junction AS A LINK - never -Recurse
git -C <main> worktree remove --force <wt>
git -C <main> worktree prune
```

The **pass tree** (the orchestrator's landing worktree) gets the same deps junction as a builder
tree — landing verification runs there and long-lived things start there. Never launch an end-state
deliverable (a stack or service left running for the owner's inspection) from a disposable
`wt-<NN>` tree: the remove SOP deletes the tree under it, and Docker re-materialises vanished bind
sources as empty root-owned dirs — containers look up but are bricked. Start end-states from the
pass tree or a dedicated ops checkout that outlives the pass.

## Windows capture gotcha

PowerShell pipes buffer a native command's output until the process exits — a long `npm test` through
`| Tee-Object`/`| Select-Object` can swallow the whole run and time out blind. Capture through a file
instead: `cmd /c "npm test > %TEMP%\run.log 2>&1"`, then read the log; corroborate exits from log
bodies (cmd expands `%ERRORLEVEL%` at parse time inside one line). Run the type-check and the suite
sequentially; keep at most ~3 concurrent suite runners on a shared box.

Command **arguments** are ASCII-only — non-ASCII characters in an argument (em-dashes, accents) can
be rejected by the portable shell scanner; keep non-ASCII text inside files and pass file paths. Write
message/payload files with the file-writing tool, never inline `node -e` strings, and run gate-dependent
git steps one call at a time, each gated on `$LASTEXITCODE`.

## Rule

Do not proceed past § 0 until every required skill reports `ok` and graphify passes its check. Name
what is missing and hand the owner the matching setup step above; start the pass only after he
confirms it is done.
