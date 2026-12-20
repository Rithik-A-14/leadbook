# F11 — Dashboard Analytics Spec

## Goal
KPI cards, pipeline engagement chart, revenue-won trend, leads-by-source donut, top open deals, recent-activity feed — all from a single aggregation endpoint.

## Scope
- Backend: `GET /dashboard/stats` aggregation endpoint returning KPIs + charts + recent activity in one response
- Frontend: Dashboard page with KPI cards, pipeline chart, revenue trend, leads-by-source donut, top deals table, activity feed

## Acceptance Criteria
1. Single aggregation endpoint `/dashboard/stats` returns all dashboard data
2. KPI cards: total leads, total deals, won value, pipeline value, conversion rate, overdue tasks
3. Pipeline engagement chart: deals per stage
4. Revenue-won trend: won deals over time (last 6 months)
5. Leads-by-source donut: leads grouped by source
6. Top open deals: highest-value non-won deals
7. Recent-activity feed: latest leads/deals/tasks across user's data
8. All data user_id-scoped (multi-tenant)

## Files
- Server: `src/modules/dashboard/dashboard.service.js`, `dashboard.controller.js`, `dashboard.routes.js`, `dashboard/index.js`
- Web: `src/pages/Dashboard.jsx`, `src/components/dashboard/*` (KPI cards, charts)
- Wire into App.jsx → `/` route
