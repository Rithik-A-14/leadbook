# Custom CRM — Roadmap (Vertical Slices)

Build order: foundation first, then feature-by-feature. Each feature follows:
`Feature Spec → Plan → Sub-Agent Implementation → Automated Tests → Verification-Before-Completion → Git Commit → Deploy Readiness Check`

No feature starts without explicit approval. No feature is complete until `build`, `lint`, and `test` pass via `shell`.

## Phase A — Foundation (COMPLETE)
- [x] F0. Project init: React 19 + Vite frontend, Node.js + Express backend, custom Postgres (`pg` driver)
- [x] F1. Backend architecture: routes → controllers → services, custom error class, central error middleware, async wrapper
- [x] F2. Database schema + migrations: users, leads, deals, contacts, notes, tasks, emails (all user_id-scoped)
- [x] F3. Auth foundation: JWT + bcrypt, protected-route middleware, auto-login on refresh

## Phase B — Core CRM Features (COMPLETE)
- [x] F4. User Authentication: OAuth Google/GitHub, magic links, register/login
- [x] F5. Leads Management: CRUD, filters, live search, sortable columns, bulk delete, CSV export, table/card views
- [x] F6. Lead Detail Drawer: quick-view panel, inline AI actions, one-click edit/delete
- [x] F7. Sales Pipeline (Kanban): drag-and-drop, stage order persisted, per-stage value totals
- [x] F8. Contacts Management: searchable taggable grid, favorites, detail drawer, full CRUD
- [x] F9. Notes: linked to leads, pinning, content search, masonry layout
- [x] F10. Follow-up Tasks: due dates, overdue/today, status/priority, grouped lists, progress bar

## Phase C — Analytics & AI (COMPLETE)
- [x] F11. Dashboard Analytics: KPI cards, charts, donut, top deals, activity feed; single aggregation endpoint
- [x] F12. AI Lead Summary (Gemini): structured summary, risk score 0–100, priority, next best action
- [x] F13. AI Email Generator (Gemini): subject + body by purpose and tone
- [x] F14. AI Sales Insights (Gemini): health score, observations, recommendations

## Phase D — Polish & Deploy (COMPLETE)
- [x] F15. Multi-tenant scoping verification (all features owner-scoped)
- [x] F16. Responsive UI polish (Tailwind v4, sky-blue theme, shadcn-style kit)
- [x] F17. Deploy readiness: build, lint, test pass; free-tier deploy; GitHub student domain

## Status
`CURRENT: F0–F17 complete (F15–F17 verified; ready for free-tier deployment)`
`NEXT: Provision managed Postgres, set env vars from .env.example, run npm run migrate, deploy web & server`

## Verification Results (Round 1)
- Server: 32 tests pass, lint clean
- Web: 21 tests pass, lint clean, production build OK (~1.5s)
- All code committed on `feature/f7-pipeline-backend`
