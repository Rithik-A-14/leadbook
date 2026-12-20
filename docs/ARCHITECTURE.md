# Custom CRM — Architecture

## Locked Stack (Round 1)

| Layer | Choice | Notes |
|-------|--------|-------|
| Platform | Web only | React 19 + Node.js |
| Frontend | React 19, Vite, Tailwind v4 | shadcn-style component kit, sky-blue theme, responsive |
| Backend | Node.js + Express | Modular routes → controllers → services |
| Database | Custom PostgreSQL | `pg` driver, owner-scoped (multi-tenant) |
| Auth | JWT + bcrypt | Email/password, OAuth Google/GitHub, magic links; protected routes; auto-login on refresh |
| AI | Google Gemini | JSON-schema structured output for all calls |
| Deployment | Free tier (GitHub Student Pack) | To be confirmed: Vercel/Render + custom domain |
| Hardware | None | No device-to-software contract needed |

## Data Model (owner-scoped / multi-tenant)

- `users` — id, email, password_hash, provider, provider_id, created_at
- `leads` — id, user_id, name, email, phone, stage, priority, source, value, created_at, updated_at
- `deals` — id, user_id, lead_id, stage (New/Qualified/Proposal/Won/Lost), order, value, created_at, updated_at
- `contacts` — id, user_id, name, email, phone, tags[], favorite, created_at
- `notes` — id, user_id, lead_id, content, pinned, created_at
- `tasks` — id, user_id, lead_id, title, due_date, status, priority, completed, created_at
- `emails` — id, user_id, lead_id, subject, body, purpose, tone, created_at

Every record is `user_id`-scoped; RLS-equivalent enforcement at the service layer.

## Component Boundaries (deep modules)

- `auth/` — register, login, OAuth, magic-link, JWT refresh, protected-route middleware
- `leads/` — CRUD, filters (stage/priority/source), live search, sortable columns, bulk delete, CSV export, table/card views
- `lead-detail-drawer/` — quick-view panel, inline AI actions, one-click edit/delete
- `pipeline/` — Kanban drag-and-drop, stage order persisted to DB, per-stage value totals
- `contacts/` — searchable taggable grid, favorites, detail drawer, full CRUD
- `notes/` — linked to leads, pinning, content search, masonry layout
- `tasks/` — due dates, overdue/today detection, status/priority, grouped lists, completion progress bar
- `dashboard/` — KPI cards, pipeline engagement chart, revenue-won trend, leads-by-source donut, top open deals, recent-activity feed; single aggregation endpoint
- `ai/` — Gemini structured-output client; lead summary (risk score 0–100, priority, next action), email generator (subject + body by purpose/tone), sales insights (health score, observations, recommendations)

## Backend Architecture

- Routes → Controllers → Services
- Custom error class + central error middleware
- Async handler wrapper
- Parameterized queries only (no raw string interpolation)
- JWT middleware on protected routes

## Multi-Tenant Enforcement Model (F15)

All CRM data is strictly isolated per authenticated user (`user_id` ownership):

1. **Authentication gate (`401`)**: Every route under `/leads`, `/contacts`, `/deals`, `/notes`, `/tasks`, `/dashboard`, and `/ai` runs `protect` (`packages/server/src/middleware/auth.js`), which verifies the `Authorization: Bearer <token>` JWT server-side and populates `req.user = { id, email }`. Requests without a valid token fail with `401`.
2. **Controller propagation**: Controllers read `req.user.id` (never request body/query params) and pass it as `userId` into every service call.
3. **Service-layer query scoping (`WHERE user_id = $N`)**: Every `SELECT`, `INSERT`, `UPDATE`, and `DELETE` across `leads`, `contacts`, `deals`, `notes`, `tasks`, `dashboard`, and `ai` scopes rows to the authenticated `userId` using parameterized queries. Dynamic `ORDER BY` sort columns (in `leads`) are allowlisted to prevent SQL injection.
4. **Cross-tenant responses (`404`)**: Single-record reads, updates, deletes, and AI lead actions (`lead-summary`, `email-generator`) return `404` when a record does not exist for the authenticated `user_id` — avoiding leaking whether an ID belongs to another tenant.
5. **Verification**: `packages/server/__tests__/multi-tenant.test.js` covers service-layer `user_id` filtering, cross-tenant `404` responses, HTTP-level `401` checks across all 31 data endpoints, and `req.user.id` propagation through every module's controller.

## AI Integration

- All Gemini calls use JSON-schema structured output (reliable, parse-free)
- Lead summary: structured summary + 0–100 risk score + suggested priority + next best action
- Email generator: professional subject + body by purpose and tone
- Sales insights: pipeline health score + data-driven observations + prioritized recommendations

## Unused Skills (to disable for context savings)

The following installed skills are NOT needed for this locked stack and should be disabled:

**Databases / backends (custom Postgres chosen):**
- `supabase`, `supabase-postgres-best-practices`
- `firebase-basics`, `firebase-auth-basics`, `firebase-firestore-enterprise-native-mode`
- `mongodb-query-optimizer`, `mongodb-search-and-ai`
- `convex-quickstart`, `convex-setup-auth`
- `neon-postgres`
- `turso-db`
- `drizzle` (raw `pg` driver used instead)
- `mysql`, `postgres` (planetscale), `query` (duckdb)

**Mobile / UI (web only):**
- `mobile-native`, `design-mobile-apps`, `mobile-android-design`, `mobile-app-ui-design`
- `momentic-mobile-test`

**Keep active:** `grill-me`, `grill-with-docs`, `tdd`, `ponytail*`, `webapp-testing`, `playwright-best-practices`, `security-review`, `security-best-practices`, `codebase-design`, `domain-modeling`, `frontend-design`, `codebase-design`, `improve-codebase-architecture`, `ralph-*`, `obra/superpowers` skills.
