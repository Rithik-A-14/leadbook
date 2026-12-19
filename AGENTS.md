# Custom CRM — Institutional Engineering Rules

This file defines the engineering constitution for this project. All agents and contributors must follow it.

## SDLC Stage → Capability Map

| Stage | Capability | Installed Source |
|-------|-----------|------------------|
| Discovery | Product interview / PRD | `grill-me`, `ralph-tui-prd`, `webapp-testing` |
| Planning | Task decomposition, beads, JSON tasks | `ralph-tui-create-beads`, `ralph-tui-create-json`, `ralph-loop`, `ralph-wiggum` |
| Architecture | Deep-module design, domain modeling | `codebase-design`, `domain-modeling`, `improve-codebase-architecture` |
| Implementation | Feature coding, review, git discipline | `ponytail`, `subagent-driven-development`, `using-git-worktrees`, `finishing-a-development-branch`, `requesting-code-review` |
| Testing / QA | Web & mobile testing, best practices | `webapp-testing`, `playwright-best-practices`, `momentic-mobile-test`, `tdd` |
| Code Review | Security & quality review | `security-review`, `security-best-practices`, `ponytail-review`, `ponytail-audit` |
| CI/CD & Deploy | Database setup, mobile build, frontend design | `supabase`, `firebase-*`, `mongodb-*`, `convex-*`, `neon-postgres`, `turso-db`, `drizzle`, `postgres`, `mysql`, `frontend-design`, `mobile-native`, `design-mobile-apps` |

## Git / Branching Discipline

- `main` is protected and deployable at all times.
- All feature work happens on short-lived branches: `feature/<slug>`.
- Work must be done in a git worktree (see `using-git-worktrees` skill) to keep `main` clean.
- Every feature branch must end with: build → lint → tests pass → code review → `finishing-a-development-branch`.
- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- No direct pushes to `main`; merge via PR only.
- Commit messages must reference the feature they belong to.

## Context-Window Protection

- Sub-agents are lean and wired only to the skills/MCPs they need.
- Prefer `ponytail` (lazy senior dev mode): smallest change that fully solves the task.
- Do not paste article contents into the repo; distill rules into this file.
- Summarize before handing off between agents; carry only decisions and file references.

## Feature Loop Protocol (per feature)

`Feature Spec → Plan → Sub-Agent Implementation → Automated Tests → Verification-Before-Completion → Git Commit → Deploy Readiness Check`

No feature is complete until `build`, `lint`, and `test` pass via `shell`. Pause for explicit approval before starting the next feature.

## Security Rules (distilled)

- Never hardcode secrets or tokens; use `.env` / environment variables only.
- `.env.example` lists required keys; `.env` is gitignored.
- All auth flows use server-side session validation; no client-side trust.
- RLS / row-level security enabled on every multi-tenant table.
- Output encoding on all user-generated content; parameterized queries only.
- Dependency audit on every CI run (`npm audit` or equivalent).

## UX Rules (distilled)

- Mobile-first, responsive design; test on real hardware.
- Accessible by default (contrast, focus states, ARIA).
- No templated-default look; intentional typography and spacing.
- Loading, empty, and error states for every screen.

## Legal / Compliance (distilled)

- No dark patterns; clear consent and opt-out.
- Data retention and deletion honored per user request.
- Third-party content and assets properly licensed or attributed.

## Anti-Slop Rules

- Every function has a clear, single responsibility.
- Delete dead code; do not leave commented-out blocks.
- Prefer explicit over implicit; readable over clever.
- One change per PR; no bundled unrelated refactors.
