# workflow-skills

Portable agent skills for recurring engineering workflows. Skills here are project-agnostic:
project-specific tools appear as `{placeholders}` you fill from a per-run notes file, never
hardcoded — so the same skill runs on any repo.

## Skills

- **[`run-ticket-queue`](run-ticket-queue/SKILL.md)** — run an owner-decided queue of tickets to
  merged and tagged, unattended. An orchestrator dispatches a builder per ticket, then a review trio
  (gate-verify / spec / standards), folds the findings, re-verifies, merges `--no-ff`, tags the
  merge, and keeps a register of non-blocking findings for pass-end cleanup. The owner opens one MR
  when the pass closes. User-invoked (`disable-model-invocation: true`): a heavyweight, owner-driven
  flow you start by name.

## Using a skill in a project

OpenCode discovers skills in `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills`,
and a project's `.opencode/skills` / `.agents/skills`. To make these available everywhere:

- clone this repo into `~/.config/opencode/skills/` (so it sits at
  `~/.config/opencode/skills/workflow-skills/run-ticket-queue/SKILL.md`), **or**
- point any project's `opencode.jsonc` at a checkout:

  ```jsonc
  { "skills": ["~/shared/workflow-skills"] }
  ```

Invoke a user-invoked skill by name — `@run-ticket-queue`, or the skill tool with that ID.

## Layout

Each skill is one directory: `SKILL.md` (the loop the agent runs) plus `prompts/` (parameterized
dispatch skeletons) and `templates/` (evidence and artifact scaffolds). `SKILL.md` points at them
and never inlines them, so the always-loaded surface stays small.
