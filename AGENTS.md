# Custom CRM — Engineering Rules

Concrete constraints for agents and contributors working in this repo.

## Stack & Commands

- **Layout:** npm workspaces (`packages/server`: Node.js + Express + `pg`; `packages/web`: React 19 + Vite + Tailwind)
- **Runtime:** Node.js `>=20`, PostgreSQL
- **Commands (from root):** `npm run lint`, `npm test`, `npm run build`, `npm run migrate`
- **Dev:** `npm run dev:server` (port `4000`), `npm run dev:web`
- **Protected / local-only:** `.env` (gitignored; update `.env.example` instead), `.agents/agents/`, `.agents/rules/`, `.agents/workflows/`, `.gitnexus/`, `.claude/`

## Workflow Habits

1. **Plan before editing:** Inspect relevant files, trace data flow, list edge cases, and outline tests in `PLAN.md` before changing code.
2. **Writer/Reviewer split:** Review `PLAN.md` in a fresh session (acting as a critical senior engineer) for security flaws, race conditions, and over-engineering before implementation.
3. **Fresh chats per task:** Reset session context between distinct tasks — or after 2 failed debug attempts. Write a brief `HANDOFF.md` (current state, blockers, next step) before resetting.
4. **Commits as save points:** One completed, verified task per commit with a concise conventional message (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`) so any change reverts cleanly with `git revert`.
5. **Automated proof of completion:** No feature is done until `npm run lint`, `npm test`, and `npm run build` pass. For UI flows, require passing headless browser E2E checks (e.g., Playwright MCP) before finishing.
6. **Keep this file lean:** Periodically remove vague, redundant, or obvious advice. Keep only concrete project constraints.

## Git & Security Constraints

- Feature work goes on short-lived `feature/<slug>` branches (in a worktree when parallel); keep `main` deployable.
- Never hardcode secrets or tokens; read env vars via `packages/server/src/config/env.js`.
- Every multi-tenant query must be parameterized and scoped by `user_id` (`req.user.id`).
- In controllers, spread `req.body` **before** setting `id`/`dealId`/`userId` so callers cannot spoof tenant ownership.
- Prefer minimal diffs (`ponytail`); delete dead code; no unrelated refactors in the same commit.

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
