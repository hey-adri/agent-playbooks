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

Treat a `MISS` line, a failed `graphify --version`, a missing `graph.json`, or an empty
`merge.graphify.driver` as "not set up."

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

## Rule

Do not proceed past § 0 until every required skill reports `ok` and graphify passes its check. Name
what is missing and hand the owner the matching setup step above; start the pass only after he
confirms it is done.
