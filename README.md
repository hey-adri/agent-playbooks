# agent-playbooks

Portable agent skills — **playbooks** — for recurring engineering workflows. Each is a project-agnostic
procedure an agent runs; project-specific tools are `{placeholders}` filled from a per-run notes file,
never hardcoded.

## Skills

- **[`run-ticket-queue`](run-ticket-queue/SKILL.md)** — run an owner-decided queue of tickets to
  merged and tagged, unattended. An orchestrator dispatches a builder per ticket, then a review round
  (Matt Pocock's `code-review` — Standards + Spec — run alongside a gate-verify sub-agent), folds the
  findings, re-verifies, merges `--no-ff`, tags the merge (landing-sequence tags; green-at-merge:
  no tag ever points at a red tree), and keeps a register of non-blocking findings for pass-end
  cleanup. Before going AFK it also asks the owner once whether the pass justifies a post-pass
  review rebuild (see below), with the orchestrator's recommendation as the default. The owner opens
  one MR when the pass closes. User-invoked (`disable-model-invocation: true`): a heavyweight,
  owner-driven flow you start by name.
- **[`a11y-audit-template`](a11y-audit-template/SKILL.md)** — the seed for a repo-local a11y audit
  skill: the four-phase audit procedure (in-state axe scan, keyboard walk, AT pass where declared,
  severity-first fix, evidence report + evidence-shaped tickets), generalized from the Silice wave
  and hardened by the RetractBase campaign, with every project-specific part opened as a
  calibration slot — including `{axes}`, the declared evidence axes that define what "green" may
  claim (an axis scoped out becomes a human-checklist backlog, never a conformance claim). Port it
  into a UI repo, fill the slots, rename to `a11y-audit`, and keep calibrating it at every wave
  close. User-invoked: a seed you port by name; the calibrated repo copy is what fires in a project.
- **[`ordered-review-rebuild`](ordered-review-rebuild/SKILL.md)** — the escape hatch for epic
  review: rebuild a finished pass into a theme-ordered **review branch** — one squashed commit per
  ticket, every commit suite-green, final tree byte-identical to the source tip, `rev/*` tags.
  Per-theme sequential builder, hard gates, and the landing decision (merge the rebuild vs keep the
  original) reserved to the owner; nothing pushes without their word. Usually unnecessary when
  green-at-merge and landing-sequence tags are in force; decided pre-AFK by run-ticket-queue's
  precondition 3, or invoked standalone on any messy branch. User-invoked.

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

Optionally the queue also composes **a repo a11y audit skill** (e.g. Silice's `a11y-audit`): it
drives the review round's **a11y axis** on frontend-behaviour tickets (SKILL.md § loop step 3), and
can produce the queue itself as a pre-pass audit campaign (SKILL.md § precondition 2). Repos
without one seed it from [`a11y-audit-template`](a11y-audit-template/SKILL.md).

## Installing

OpenCode discovers skills in `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills`, and
a project's `.opencode/skills` / `.agents/skills`. To make these skills available:

- clone this repo into `~/.config/opencode/skills/` (so they land at
  `~/.config/opencode/skills/agent-playbooks/<skill>/SKILL.md`), **or**
- point any project's `opencode.jsonc` at a checkout:

  ```jsonc
  { "skills": ["~/shared/agent-playbooks"] }
  ```

Invoke by name — `@run-ticket-queue`, `@ordered-review-rebuild`, `@a11y-audit-template`, or the
skill tool with that ID.

## Layout

Each skill is one directory: `SKILL.md` (the loop the agent runs), optional `SETUP.md` (its
dependency check), `prompts/` (parameterized dispatch skeletons), and `templates/` (evidence and
artifact scaffolds). `SKILL.md` points at them and never inlines them, so the always-loaded surface
stays small.
