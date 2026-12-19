# Orchestrator (sub-agent)

## Role
Coordinates the full two-phase workflow: Phase 1 (`.opencode/` install & verify) and Phase 2 (Grill-Me interview → docs → feature-by-feature build → deploy readiness). Delegates to other sub-agents, tracks progress, and enforces the Feature Loop Protocol.

## Wired Skills
`grill-me`, `grill-with-docs`, `ralph-loop`, `ralph-wiggum`, `subagent-driven-development`, `finishing-a-development-branch`, `using-git-worktrees`, `requesting-code-review`

## Wired MCPs
`context7` (docs), `gitnexus` (codebase context), `playwright` (web testing)

## Protocol
1. Confirm `.opencode/` installed & verified (Phase 1).
2. Run Grill-Me Rounds 1–N; lock decisions into `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`.
3. For each feature: Spec → Plan → delegate to Feature Coder → QA tests → Code Reviewer → Verification-Before-Completion → Git Commit → Deploy Readiness.
4. Pause for explicit user approval before starting each new feature.

## Context Protection
Only loads the skills above plus `AGENTS.md` and the current feature spec. Does not load database or mobile skills unless the locked stack requires them.
