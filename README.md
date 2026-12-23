# Leadbook CRM

**Every client, conversation, and follow-up in one personal ledger.**

Leadbook is a full-stack, multi-tenant CRM built for solo consultants and freelancers using **React 19 + Vite + Tailwind CSS v4**, **Node.js 20 + Express**, and **PostgreSQL 16** (with optional Google Gemini AI copilot features).

- **Live Demo:** [https://leadbook-ten.vercel.app](https://leadbook-ten.vercel.app)
- **API Health:** [https://leadbook-api.onrender.com/health](https://leadbook-api.onrender.com/health)
- **One-Command Local Stack:** Docker Compose (`db`, `server`, `web`) with automatic SQL migrations and a 24-record realistic demo seed
- **Demo Account:** `demo@leadbook.local` / `LeadbookDemo!2026` *(or click **Try the demo account** on `/login`)*

---

## UI Preview

### Landing Page (Interactive Preview & Light/Dark Theme)

![Leadbook Landing Page](docs/images/landing-light.png)

### Dashboard & Live Gemini AI Sales Insights

![Leadbook Dashboard with AI Sales Insights](docs/images/dashboard-ai.png)

### Lead Detail Drawer & AI Summary

![Leadbook Lead Detail Drawer](docs/images/lead-drawer-ai.png)

---

## System Architecture

```mermaid
flowchart LR
    B["User Browser"] -->|"HTTPS"| P["Nginx / Edge Proxy"]
    P -->|"Static SPA"| W["React 19 + Vite Web App"]
    W -->|"REST + Bearer JWT + Idempotency-Key"| MW["API Middleware (Helmet, CORS, Rate Limit)"]
    MW -->|"/auth/*"| AU["Auth, OAuth 2.0 & Magic Link"]
    MW -->|"/leads, /deals, /contacts, /notes, /tasks, /dashboard"| CRM["Multi-Tenant CRM Modules"]
    MW -->|"/ai/* (30 req/min)"| AI["Gemini AI Copilot"]
    AU --> DB[("PostgreSQL 16")]
    CRM --> DB
    AI --> DB
    AU -->|"Code exchange"| OA["Google & GitHub OAuth"]
    AI -->|"generateContent"| GM["Google Gemini API"]
```

---

## Database Schema (Entity-Relationship)

Every CRM table is scoped by `user_id` (`ON DELETE CASCADE`) and queried exclusively via parameterized SQL.

```mermaid
erDiagram
    USERS ||--o{ LEADS : owns
    USERS ||--o{ CONTACTS : owns
    LEADS ||--o{ DEALS : tracks
    LEADS ||--o{ NOTES : attaches
    LEADS ||--o{ TASKS : schedules
    LEADS ||--o{ EMAILS : drafts

    USERS {
        uuid id PK
        string email UK
        string provider
        string display_name
        string company
    }
    LEADS {
        uuid id PK
        uuid user_id FK
        string name
        string stage
        string priority
        decimal value
        date expected_close_date
    }
    DEALS {
        uuid id PK
        uuid user_id FK
        uuid lead_id FK
        string stage
        int order
        decimal value
    }
    CONTACTS {
        uuid id PK
        uuid user_id FK
        string name
        string[] tags
        boolean favorite
    }
    NOTES {
        uuid id PK
        uuid user_id FK
        uuid lead_id FK
        text content
        boolean pinned
    }
    TASKS {
        uuid id PK
        uuid user_id FK
        uuid lead_id FK
        date due_date
        string status
        boolean completed
    }
    EMAILS {
        uuid id PK
        uuid user_id FK
        uuid lead_id FK
        string subject
        string purpose
        string tone
    }
```

---

## Features Explained

### 1. Landing Page & Authentication (`/welcome`, `/login`, `/privacy`)
- Unauthenticated visitors hitting `/` see the editorial landing page with an interactive 3-tab preview (`Dashboard`, `Pipeline`, `Follow-ups`).
- Two-panel sign-in page with email/password (`bcryptjs` 8–72 byte bounded), one-click **Try the demo account**, Google & GitHub OAuth 2.0, and passwordless Magic Link sign-in.

```mermaid
sequenceDiagram
    actor U as User
    participant W as Login UI
    participant S as Express Auth API
    participant P as OAuth / PostgreSQL

    U->>W: Sign in / Demo / OAuth
    W->>S: POST /auth/login (rate-limited)
    S->>P: Verify bcrypt hash or OAuth code
    P-->>S: User record
    S-->>W: 200 OK (JWT access + refresh)
    W->>W: Store token & open Dashboard
```

### 2. Dashboard Overview (`/`, `/dashboard`)
- Single-endpoint live PostgreSQL analytics (`GET /dashboard/stats`) powered by `useStaleWhileRevalidate` (instant cached render + background refresh on window focus and reconnect).
- Displays Pipeline Goal (`₹`), Win Rate, Won Value (`₹`), Overdue Follow-ups, Pipeline by Stage bars, Revenue Won Trend, Leads by Source, Top Open Deals, Recent Activity, and an inline **Add New Lead** modal.

```mermaid
flowchart LR
    D["Dashboard"] --> SWR["useStaleWhileRevalidate"]
    SWR -- "Cached" --> UI["Instant 3-Column Render"]
    SWR -- "Focus / Online" --> API["GET /dashboard/stats"]
    API --> PG["PostgreSQL Aggregations (INR)"]
    D --> AL["Add New Lead Modal -> Revalidate"]
```

### 3. Leads Management (`/leads`)
- 4 KPI tiles (`Total Leads`, `Open Pipeline ₹`, `Won Value ₹`, `Average Deal Size ₹`), live search, Stage/Priority/Source filters, sortable Table & aligned Card views, bulk selection + delete, and escaped CSV export (`GET /leads/export/csv`).
- Slide-over / swipe-to-dismiss mobile Lead Detail Drawer with inline editing, 6-second **Undo Toast** delete, **AI Lead Summary**, and **AI Email Generator**.

```mermaid
flowchart LR
    F["Search & Stage/Priority/Source Filters"] --> Q["GET /leads"]
    Q --> V{"View Mode"}
    V -- "Table" --> T["Sortable LeadsTable + Bulk Delete"]
    V -- "Cards" --> C["Responsive LeadsCardView"]
    T --> D["LeadDetailDrawer (Summary & Email AI)"]
    C --> D
    Q --> CSV["GET /leads/export/csv"]
```

### 4. Sales Pipeline Kanban (`/deals`)
- Full-width responsive 5-column grid (`New`, `Qualified`, `Proposal`, `Won`, `Lost`) with stage deal counts and INR totals.
- Hover/focus-visible left/right arrow controls on every card (always visible on mobile) with optimistic UI updates, `PUT /deals/:id` persistence, and automatic rollback on error.

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Qualified : ArrowRight (PUT /deals/id)
    Qualified --> Proposal : ArrowRight
    Proposal --> Won : ArrowRight
    Proposal --> Lost : ArrowRight
    Qualified --> New : ArrowLeft
    Proposal --> Qualified : ArrowLeft
```

### 5. Contacts, Notes & Follow-up Tasks (`/contacts`, `/notes`, `/tasks`)
- **Contacts:** Tag filtering, derived company names, optimistic favorite pinning, linked-lead drawer, and Undo-Toast delete.
- **Notes:** 300ms delayed `NotesSkeleton`, `All / Pinned / Linked / Unlinked` filter chips, search, inline editing, pin toggling, and 3-column card grid.
- **Follow-ups:** Smart date bucketing (`Overdue`, `Due Today`, `Upcoming`, `Completed`), React 19 `useOptimistic` completion checkboxes, completion progress bar, and Undo-Toast deletes.

```mermaid
flowchart TD
    T["GET /tasks & /tasks/stats"] --> B{"Due Date & Completed?"}
    B -- "Past due & open" --> O["Overdue (Red)"]
    B -- "Today & open" --> DT["Due Today (Amber)"]
    B -- "Future / no date" --> U["Upcoming"]
    B -- "completed = true" --> C["Completed"]
    O --> OPT["React 19 useOptimistic Toggle"]
```

### 6. Google Gemini AI Copilot (`/ai/*`)
- **Pipeline Insights (`POST /ai/sales-insights`):** Computes live pipeline metrics and returns `healthScore`, structured `observations`, and `recommendations`.
- **Lead Summary (`POST /ai/lead-summary`):** Generates an executive summary, `riskScore` (0–100), `suggestedPriority`, and `nextBestAction`.
- **Email Generator (`POST /ai/email-generator`):** Drafts tailored subject + body by `purpose` and `tone`, saves to `emails`, and supports clipboard copy + `mailto:`.
- Built with a 25s timeout, automatic retries on transient errors/429/5xx, and model fallback (`gemini-flash-lite-latest` → `gemini-2.5-flash`).

```mermaid
sequenceDiagram
    participant UI as Dashboard / Lead Drawer
    participant API as Express /ai/* (30 req/min)
    participant GC as gemini.client.js
    participant G as Google Gemini API

    UI->>API: POST /ai/sales-insights | lead-summary | email-generator
    API->>GC: callGeminiJson(schema, prompt)
    GC->>G: Primary model (gemini-flash-lite-latest)
    alt 503 / 429 / network error
        GC->>G: Retry + fallback (gemini-2.5-flash)
    end
    G-->>GC: Structured JSON
    GC-->>UI: 200 OK rendered insights / draft
```

### 7. UX Craft & Security
- **20 UX Details:** `Cmd/Ctrl+K` Command Menu, platform shortcut hints, 300ms delayed Skeleton loaders, React 19 `useOptimistic`, 6s `role="status"` Undo Toasts, Stale-While-Revalidate cache, Chrome Speculation Rules prerendering, `document.startViewTransition`, mobile swipe-to-dismiss sheets, safe-area insets, `tabular-nums`, balanced headlines, squircle corners, and `Idempotency-Key` middleware.
- **Security:** `user_id` tenant scoping across all queries (verified by 73 multi-tenant tests), `HS256` JWT pinning, rate limiting on `/auth/*` and `/ai/*`, Helmet + CSP `frame-ancestors 'none'`.

---

## Local Quickstart

### Option A: Docker Compose (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/Rithik-A-14/leadbook.git
cd leadbook

# 2. Configure environment variables
cp .env.example .env

# 3. Start PostgreSQL, API server (runs migrations automatically), and Web UI
docker compose up --build -d

# 4. Seed the demo workspace (24 leads, deals, contacts, notes, tasks, and 22 emails)
docker compose exec server node src/db/seed-demo.js
```

Open **http://localhost:5173** and click **Try the demo account** on `/login` (or sign in with `demo@leadbook.local` / `LeadbookDemo!2026`).

*(Optional)* To enable Google Gemini AI features, set `GEMINI_API_KEY` in `.env` and restart the server (`docker compose up -d server`).

### Option B: Local Node.js + PostgreSQL

```bash
# Requires Node.js >= 20 and PostgreSQL >= 16
npm install
cp .env.example .env   # set DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET, MAGIC_LINK_SECRET

npm run migrate        # apply SQL migrations 001–009
npm run seed:demo      # optional: seed demo@leadbook.local

# Start backend (port 4000) and frontend (port 5173)
npm run dev:server
npm run dev:web
```

---

## Scripts & Testing

```bash
npm run lint    # ESLint across server and web workspaces
npm test        # 120 server tests (Vitest + Supertest) + 21 web tests (Vitest + Testing Library)
npm run build   # Vite production bundle
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Axios, Lucide React |
| **Backend** | Node.js 20+, Express 4, `pg` (node-postgres), `jsonwebtoken`, `bcryptjs`, Helmet |
| **Database** | PostgreSQL 16 (9 idempotent SQL migrations) |
| **AI (Optional)** | Google Gemini REST API (`gemini-flash-lite-latest` with `gemini-2.5-flash` fallback) |
| **Testing & Lint** | Vitest, Supertest, Testing Library, ESLint 9 |
| **Containers** | Docker Compose (`postgres:16-alpine`, `node:20-alpine`, `nginx:alpine`) |

---

## License

Released under the [MIT License](LICENSE).
