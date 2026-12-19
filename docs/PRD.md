# Custom CRM — Product Requirements Document (PRD)

## 1. Target Users
Small-business owners and sales teams. This is a demo project built with free tools, intended to be production-grade.

## 2. Core Scope
A production-grade CRM for managing the sales lifecycle: contacts, deals/pipeline, tasks, emails, and reports.

## 3. Features (v1)

| # | Feature | Requirements |
|---|---------|--------------|
| 1 | User Authentication | Secure register & login with JWT + bcrypt hashing, protected routes, auto-login on refresh |
| 2 | Leads Management | Full CRUD with filters (stage, priority, source), live search, sortable columns, bulk delete, CSV export, table/card views |
| 3 | Lead Detail Drawer | Quick-view panel with all lead info, inline AI actions, one-click edit/delete |
| 4 | Sales Pipeline (Kanban) | Drag-and-drop deals across New → Qualified → Proposal → Won → Lost; order persisted to DB; per-stage value totals |
| 5 | Contacts Management | Searchable, taggable grid with favorites, detail drawer, full CRUD |
| 6 | Notes | Linked to leads, pinning, content search, masonry layout |
| 7 | Follow-up Tasks | Due dates with overdue/today detection, status & priority, grouped lists, completion progress bar |
| 8 | Dashboard Analytics | KPI cards, pipeline engagement chart, revenue-won trend, leads-by-source donut, top open deals, recent-activity feed; single aggregation endpoint |
| 9 | AI Lead Summary | Google Gemini: structured summary, 0–100 risk score, suggested priority, next best action |
| 10 | AI Email Generator | Gemini: professional subject + body for any lead by purpose and tone |
| 11 | AI Sales Insights | Gemini: pipeline health score, data-driven observations, prioritized recommendations |
| 12 | Structured AI Output | All Gemini calls use JSON-schema structured output |
| 13 | Multi-Tenant Ready | Every record owner-scoped; each user only sees their own data |
| 14 | Clean Backend Architecture | Modular routes → controllers → services; custom error class; central error middleware; async handler wrapper |
| 15 | Premium Responsive UI | React 19, Tailwind v4 with custom theme tokens, shadcn-style component kit, sky-blue dashboard |

## 4. Non-Goals (v1)
- Mobile apps (web only)
- Hardware / device integration
- Paid-tier features or billing
- SSO/SAML (OAuth Google/GitHub only)

## 5. Constraints
- Free tools only; GitHub Student Pack for deployment
- Custom self-managed PostgreSQL
- Production-grade code quality (tests, lint, error handling)
