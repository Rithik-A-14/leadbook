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

## Agent Orchestration

- Single source of truth: [.agents/ORCHESTRATION.md](.agents/ORCHESTRATION.md)
- Core team roles: `.agents/agents/team/` (orchestrator, product-interviewer, architect, feature-coder, qa-tester, code-reviewer, devops-deployer)
- Specialist ECC agents: `.agents/agents/*.md`

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

This project is indexed by GitNexus as **crm-lite** (956 symbols, 2170 relationships, 73 execution flows).

> Index stale? Run `node .gitnexus/run.cjs analyze --index-only` from the project root — it auto-selects an available runner. No `.gitnexus/run.cjs` yet? Bootstrap with `npx`, `bunx`, or `pnpm dlx` — e.g. `bunx gitnexus@latest analyze` (npm 11 npx crash; #1939).

## Always Do

- **MUST run impact before editing.** Use `impact({target: "symbolName", direction: "upstream"})` or `node .gitnexus/run.cjs impact "symbolName" --direction upstream --repo .`; report callers, processes, and risk. Never substitute grep for graph analysis.
- **MUST analyze graph changes before committing.** Use `detect_changes({scope: "all"})` (MCP) or `node .gitnexus/run.cjs detect-changes --scope all --repo .` (CLI fallback). `partial: true` or `truncated: true` is not a clean check — a zero means unseen, not unaffected; re-run it. For regression review: `detect_changes({scope: "compare", base_ref: "main"})` or `node .gitnexus/run.cjs detect-changes --scope compare --base-ref "main" --repo .`.
- MUST warn on HIGH/CRITICAL `risk` pre-edit; never use `riskSharedAxes` to waive a HIGH/CRITICAL `risk` warning. Compare File/symbol: MCP File omits axes; Graph-RAG expands File.
- **MUST treat `risk: UNKNOWN` as unresolved, not as low.** An empty caller set is not evidence the symbol is unused — it can also mean the callers are not resolvable by the index (plain-object property access, dynamic dispatch, cross-language calls). `impact` pairs `UNKNOWN` with a `riskNote` saying so. Confirm with a text search before treating the symbol as safe to change or delete; do not proceed on the strength of a zero.
- **MUST use `query({search_query: "concept"})` for concepts/flows, `context({name: "symbolName"})` for a named symbol, or `impact` for blast radius, on read-only callers, dependencies, imports, or execution flow.** Graph first; text search only for empty/`UNKNOWN`/literals.
- For security review, `explain({target: "fileOrSymbol"})` lists taint findings (source→sink flows; needs `analyze --pdg`).

## Never Do

- NEVER edit a function, class, or method before MCP/CLI impact analysis.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis, and never read `UNKNOWN` as an all-clear — it means the walk could not answer, which is the one verdict that requires confirming by other means.
- NEVER rename symbols with find-and-replace — use `rename` which understands the call graph.
- NEVER commit before MCP/CLI graph change analysis.

## Resources

| Resource | Use for |
| --- | --- |
| `gitnexus://repo/crm-lite/context` | Codebase overview, check index freshness |
| `gitnexus://repo/crm-lite/clusters` | All functional areas |
| `gitnexus://repo/crm-lite/processes` | All execution flows |
| `gitnexus://repo/crm-lite/process/{name}` | Step-by-step execution trace |

## CLI

| Task | Read this skill file |
| --- | --- |
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->
