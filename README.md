# Leadbook

**Every client, conversation, and follow-up in one personal ledger.**

Leadbook is a full-stack CRM built for solo consultants and freelancers on **React 19 + Vite + Tailwind CSS v4**, **Node.js 20 + Express**, and **PostgreSQL 16** (with optional Google Gemini AI copilot features).

- **Live Demo:** [https://leadbook-ten.vercel.app](https://leadbook-ten.vercel.app)
- **API Health:** [https://leadbook-api.onrender.com/health](https://leadbook-api.onrender.com/health)
- **Demo Account:** `demo@leadbook.local` / `LeadbookDemo!2026` *(or click **Try the demo account** on `/login` — pre-seeded with 24 leads, 24 deals, 24 contacts, 24 notes, 24 follow-up tasks, and 22 email drafts)*

---

## Screenshots

### Landing Page (Interactive Preview, Light & Dark Modes)

![Leadbook Landing Page](docs/images/landing-light.png)

### Authenticated Dashboard (Seeded Demo Workspace)

![Leadbook Dashboard](docs/images/dashboard-demo.png)

---

## Features

- **Landing & Auth (`/`, `/login`, `/privacy`):**
  - Unauthenticated `/` renders the Leadbook landing page with an interactive Dashboard / Pipeline / Follow-ups preview and light/dark theme toggle.
  - Two-panel sign-in page with email/password login, one-click **Try the demo account** helper, Google & GitHub OAuth, and magic-link sign-in.
- **App Shell & Navigation:**
  - Full-height expandable left icon rail (`Dashboard`, `Leads`, `Contacts`, `Pipeline`, `Notes`, `Follow-ups`, `Settings`, `Log out`) with hover tooltips and mobile slide-in drawer.
  - Centered floating pill top bar with `Cmd/Ctrl+K` command menu, notifications popover, light/dark theme toggle, and profile menu.
- **Dashboard (`/` when signed in):**
  - Single-endpoint live analytics (`GET /dashboard/stats`): Pipeline Goal card, Total Leads, Win Rate, Won Value, Overdue Follow-ups, Pipeline by Stage, Revenue Won Trend, Leads by Source, Top Open Deals, and Recent Activity.
  - On-demand **AI Sales Insights** (`POST /ai/sales-insights`) powered by Google Gemini.
- **Leads (`/leads`):**
  - 4 KPI tiles, live search, Stage/Priority/Source filters, sortable columns, Table & Card views, bulk selection with floating delete bar, filtered CSV export, slide-over detail drawer, **AI Lead Summary**, and **AI Email Generator**.
- **Pipeline (`/deals`):**
  - 5-stage Kanban board (`New`, `Qualified`, `Proposal`, `Won`, `Lost`) with 4 KPI tiles, stage totals, and persistent drag-and-drop ordering.
- **Contacts (`/contacts`):**
  - 4 KPI tiles, searchable taggable grid, favorite pinning, detail drawer, and full CRUD.
- **Notes (`/notes`):**
  - 4 KPI tiles, masonry grid, search + `All / Pinned / Linked / Unlinked` filter chips, lead linking, and pin toggling.
- **Follow-ups (`/tasks`):**
  - 4 KPI tiles, `X of Y done` progress bar, status filter tabs, optimistic checkbox toggle with rollback, and smart buckets (`Overdue`, `Due Today`, `Upcoming`, `Completed`).
- **Settings (`/settings`):**
  - Editable Profile (`display_name`, `company`, `avatar_url`; email locked), Security (`bcrypt`-verified password change), live AI Integration status (`GET /ai/status`), and two-step Account Deletion (`DELETE /auth/account`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Axios, Lucide React |
| **Backend** | Node.js 20+, Express 4, `pg` (node-postgres), `jsonwebtoken`, `bcryptjs`, Helmet |
| **Database** | PostgreSQL 16 (9 idempotent SQL migrations) |
| **AI (Optional)** | Google Gemini REST API (`gemini-flash-lite-latest`) |
| **Testing & Lint** | Vitest, Supertest, Testing Library, ESLint 9 |
| **Containers & Hosting** | Docker Compose, Vercel (web), Render (API), Neon (PostgreSQL) |

---

## Security & Multi-Tenancy

- **Strict tenant isolation:** Every data query is parameterized (`$1`, `$2`, ...) and scoped by `req.user.id` (`WHERE user_id = $1`). Cross-tenant requests return `404`; unauthenticated requests return `401`. Verified by 73 dedicated multi-tenant tests.
- **Controller spread safety:** `req.body` is always spread *before* `id` / `dealId` / `userId` so callers cannot spoof ownership.
- **JWT hardening:** `jwt.verify` pins `{ algorithms: ['HS256'] }` against algorithm confusion.
- **Password & email hygiene:** Emails are normalized (`.trim().toLowerCase().normalize('NFC')`); passwords enforce 8–72 UTF-8 byte bounds for `bcrypt` (`BCRYPT_SALT_ROUNDS=12`).
- **Rate limiting & CORS:** `trust proxy` + in-memory rate limiter on `/auth/*` and `/ai/*` (`429` + `Retry-After`), plus `FRONTEND_URL` CORS allowlist with `credentials: true`.
- **Anti-enumeration & headers:** Magic-link requests return a generic `200` regardless of account existence; Nginx and Vercel serve `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `CSP frame-ancestors 'none'`.

---

## Repository Structure

```text
.
├── docs/
│   ├── PRD.md                    # Product requirements
│   ├── ARCHITECTURE.md           # System & multi-tenant architecture
│   ├── ROADMAP.md                # Vertical slice roadmap (F0–F17)
│   ├── images/                   # README screenshots
│   └── specs/                    # Feature specs (F0–F15)
├── packages/
│   ├── server/                   # @custom-crm/server (Express + pg)
│   │   ├── migrations/           # 001–009 SQL migrations
│   │   ├── src/
│   │   │   ├── config/           # env.js, db.js
│   │   │   ├── db/               # migrate.js, seed-demo.js
│   │   │   ├── middleware/       # auth.js, errorHandler.js, rateLimit.js, requestId.js
│   │   │   ├── modules/          # auth, oauth, magiclink, leads, deals, contacts, notes, tasks, dashboard, ai, health
│   │   │   └── utils/            # AppError.js
│   │   ├── __tests__/            # 120 Vitest + Supertest tests
│   │   └── Dockerfile
│   └── web/                      # @custom-crm/web (React 19 + Vite + Tailwind v4)
│       ├── public/favicon.svg
│       ├── src/
│       │   ├── api/              # Axios client & API modules
│       │   ├── components/       # layout/, ui/, dashboard/, leads/, deals/, contacts/, notes/, tasks/
│       │   ├── lib/              # constants.js, theme.js, utils.js
│       │   ├── pages/            # Landing, Login, Dashboard, Leads, Pipeline, Contacts, Notes, Tasks, Settings, Privacy
│       │   └── __tests__/        # 21 Vitest + Testing Library tests
│       ├── Dockerfile
│       ├── nginx.conf
│       └── vercel.json
├── .env.example                  # Active environment variable template
├── docker-compose.yml            # PostgreSQL 16 + Server + Nginx Web
├── render.yaml                   # Render blueprint for leadbook-api
└── package.json                  # npm workspaces & root scripts
```

---

## Quick Start

### Option A: Docker Compose (Recommended)

```bash
cp .env.example .env
# Edit .env and set POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB=leadbook,
# JWT_SECRET, JWT_REFRESH_SECRET, MAGIC_LINK_SECRET (and optional GEMINI_API_KEY)

docker compose up --build -d
docker compose exec server node src/db/seed-demo.js
```

Open `http://localhost:5173` (API runs on `http://localhost:4000`).

### Option B: Local Development (Node.js `>=20` + PostgreSQL)

```bash
npm install
cp .env.example packages/server/.env
cp packages/web/.env.example packages/web/.env
# Fill in DATABASE_URL, JWT_SECRET, and JWT_REFRESH_SECRET in packages/server/.env

npm run migrate
npm run seed:demo   # Optional: populates demo@leadbook.local with 24 records per feature

npm run dev:server  # Express API on :4000
npm run dev:web     # Vite dev server on :5173
```

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `JWT_SECRET` | Yes | — | 32+ byte random hex secret for access tokens |
| `JWT_REFRESH_SECRET` | Yes | — | 32+ byte random hex secret for refresh tokens |
| `MAGIC_LINK_SECRET` | Recommended | `JWT_SECRET` | Secret for magic-link JWTs |
| `PORT` | No | `4000` | Express server port |
| `NODE_ENV` | No | `development` | Set to `production` to hide error stacks |
| `TRUST_PROXY` | No | `1` | Proxy hops for `req.ip` rate limiting |
| `BACKEND_URL` | No | `http://localhost:4000` | Public API URL (used for OAuth callbacks) |
| `FRONTEND_URL` | No | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `VITE_API_URL` | No | `http://localhost:4000` | Frontend build-time API base URL |
| `GEMINI_API_KEY` | No | — | Google AI Studio key for AI features |
| `GEMINI_MODEL` | No | `gemini-flash-lite-latest` | Gemini model ID |
| `GOOGLE_CLIENT_ID` / `_SECRET` | No | — | Google OAuth credentials |
| `GITHUB_CLIENT_ID` / `_SECRET` | No | — | GitHub OAuth credentials |

---

## API Overview

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /health` |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/profile`, `POST /auth/change-password`, `DELETE /auth/account` |
| **OAuth & Magic Link** | `GET /auth/oauth/:provider`, `GET /auth/oauth/:provider/callback`, `POST /auth/magic-link`, `GET /auth/magic-link/verify` |
| **Dashboard** | `GET /dashboard/stats` |
| **Leads** | `GET /leads`, `POST /leads`, `PUT /leads/:id`, `DELETE /leads/:id`, `DELETE /leads/bulk`, `GET /leads/export/csv` |
| **Deals** | `GET /deals`, `POST /deals`, `PUT /deals/:id`, `DELETE /deals/:id`, `GET /deals/pipeline`, `PUT /deals/reorder` |
| **Contacts** | `GET /contacts`, `POST /contacts`, `PUT /contacts/:id`, `DELETE /contacts/:id` |
| **Notes** | `GET /notes`, `POST /notes`, `PUT /notes/:id`, `DELETE /notes/:id` |
| **Tasks** | `GET /tasks`, `GET /tasks/stats`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id` |
| **AI (Gemini)** | `GET /ai/status`, `POST /ai/lead-summary`, `POST /ai/email-generator`, `POST /ai/sales-insights` |

---

## Scripts & Verification

```bash
npm run lint          # ESLint across server and web
npm test              # 120 server tests + 21 web tests
npm run build         # Production Vite build (packages/web/dist)
npm run migrate       # Run SQL migrations 001–009
npm run seed:demo     # Seed demo@leadbook.local (idempotent)
```

---

## Production Deployment (Vercel + Render + Neon)

1. **Neon:** Create a PostgreSQL 16 database and copy `DATABASE_URL` (`?sslmode=require`).
2. **Render:** Import repo as a Blueprint using `render.yaml` (`rootDir: packages/server`, auto-runs `migrate.js` on start). Set `DATABASE_URL`, `FRONTEND_URL`, `BACKEND_URL`, `GEMINI_API_KEY`, and OAuth credentials.
3. **Vercel:** Import repo with Root Directory `packages/web` (`packages/web/vercel.json` handles SPA rewrites and security headers) and set `VITE_API_URL=https://<your-render-api-url>`.
