# agent-playbooks

Portable agent skills — **playbooks** — for recurring engineering workflows. Each is a project-agnostic
procedure an agent runs; project-specific tools are `{placeholders}` filled from a per-run notes file,
never hardcoded.

## Skills

- **[`run-ticket-queue`](run-ticket-queue/SKILL.md)** — run an owner-decided queue of tickets to
  merged and tagged, unattended. An orchestrator dispatches a builder per ticket, then a review round
  (Matt Pocock's `code-review` — Standards + Spec — run alongside a gate-verify sub-agent), folds the
  findings, re-verifies, merges `--no-ff`, tags the merge, and keeps a register of non-blocking
  findings for pass-end cleanup. The owner opens one MR when the pass closes. User-invoked
  (`disable-model-invocation: true`): a heavyweight, owner-driven flow you start by name.

### Dependencies (checked at pass start)

`run-ticket-queue` **composes** other skills rather than reimplementing them — it is a harder, more
disciplined variant of Matt Pocock's `implement-spec`. It hard-depends on:

- **Matt Pocock's engineering skills** — calls `code-review`, `grilling`, `tdd`, `domain-modeling`,
  `codebase-design`; the owner runs `to-spec`, `to-tickets`, `improve-codebase-architecture`, `retro`,
  `setup-matt-pocock-skills`. The design-lock grilling defaults to **with docs** (`grilling` +
  `domain-modeling` — what `grill-with-docs` runs); the orchestrator states the mode before round 1
  and the owner may switch between with-docs and without-docs (`grill-me`) at any point.
- **graphify** — the repo's code graph, used for the structural gate (import-SCC count) and the
  post-merge derived-artifact rebuild.

The skill's step 0 checks both are installed and, if not, stops and walks the owner through setup
(see [`run-ticket-queue/SETUP.md`](run-ticket-queue/SETUP.md)). So "portable" means: it runs on any
project that has these two things wired up — the same setup Matt's `implement-spec` flow assumes,
plus graphify.

## Installing

OpenCode discovers skills in `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills`, and
a project's `.opencode/skills` / `.agents/skills`. To make `run-ticket-queue` available:

- clone this repo into `~/.config/opencode/skills/` (so it lands at
  `~/.config/opencode/skills/agent-playbooks/run-ticket-queue/SKILL.md`), **or**
- point any project's `opencode.jsonc` at a checkout:

  ```jsonc
  { "skills": ["~/shared/agent-playbooks"] }
  ```

Invoke it by name — `@run-ticket-queue`, or the skill tool with that ID.

## Layout

Each skill is one directory: `SKILL.md` (the loop the agent runs), `SETUP.md` (its dependency check),
`prompts/` (parameterized dispatch skeletons), and `templates/` (evidence and artifact scaffolds).
`SKILL.md` points at them and never inlines them, so the always-loaded surface stays small.
