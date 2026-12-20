# F0 — Foundation Spec (Feature 1)

## Goal
Initialize a production-grade CRM foundation: React 19 + Vite frontend, Node.js + Express backend, custom PostgreSQL (`pg` driver), and auth foundation (JWT + bcrypt).

## Scope (in-scope for F0)
- Monorepo-style layout: `/packages/server`, `/packages/web`
- Backend: Express server, routes → controllers → services, custom `AppError`, central error middleware, `asyncHandler` wrapper
- Database: `pg` connection pool, schema + migrations for `users`, `leads`, `deals`, `contacts`, `notes`, `tasks`, `emails` — all `user_id`-scoped
- Auth: JWT (access + refresh), bcrypt password hashing, register/login endpoints, protected-route middleware, auto-login-on-refres
- Env: `.env.example` + runtime config; no hardcoded secrets

## Scope (out-of-scope for F0)
- OAuth providers, magic links (deferred to F4)
- Lead/deal/contact/task CRUD UI (deferred to F5–F10)
- Dashboard/AI features (deferred to F11–F14)
- Deploy/CI (deferred to F17)

## Acceptance Criteria
1. `npm install` + `npm run dev` works in both `packages/server` and `packages/web`
2. Backend health endpoint `GET /health` returns 200
3. DB migrations run cleanly against a local Postgres instance
4. `POST /auth/register` and `POST /auth/login` return JWT tokens; bcrypt hashes passwords
5. Protected route returns 401 without valid JWT, 200 with valid JWT
6. Build + lint + tests pass via `shell` for both packages
7. No hardcoded secrets; all config via `.env`

## Files to Create
**Server (`packages/server/`):**
- `package.json`, `.env.example`, `src/server.js`, `src/config/db.js`
- `src/middleware/errorHandler.js`, `src/middleware/asyncHandler.js`, `src/middleware/auth.js`
- `src/utils/AppError.js`, `src/config/env.js`
- `src/routes/auth.routes.js`, `src/controllers/auth.controller.js`, `src/services/auth.service.js`
- `src/routes/health.routes.js`, `src/controllers/health.controller.js`
- `migrations/001_users.sql` … `007_emails.sql`

**Web (`packages/web/`):**
- `package.json`, `vite.config.js`, `tailwind.config.js`, `index.html`, `.env.example`
- `src/main.jsx`, `src/App.jsx`, `src/api/axios.js`
