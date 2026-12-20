# Leadbook

Every client, conversation, and follow-up in one personal ledger. Built for solo consultants and freelancers on Node.js + Express + PostgreSQL and React 19 + Vite.

## Project Structure

```text
.
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   └── specs/                # Feature specifications (F0–F15)
├── packages/
│   ├── server/               # @custom-crm/server (Express + PostgreSQL)
│   │   ├── migrations/       # Numbered SQL migrations
│   │   ├── src/
│   │   │   ├── config/       # Env & database config
│   │   │   ├── middleware/   # Auth, error handling, request ID
│   │   │   ├── modules/      # Feature modules (routes, controller, service)
│   │   │   ├── services/     # Shared services (email)
│   │   │   └── utils/        # AppError, helpers
│   │   └── __tests__/        # Vitest + Supertest suite
│   └── web/                  # @custom-crm/web (React + Vite + Tailwind)
│       └── src/
│           ├── api/          # Axios client & endpoint wrappers
│           ├── components/   # Feature components & ui/ primitives
│           ├── lib/          # Shared constants & utilities
│           ├── pages/        # Route-level pages
│           └── __tests__/    # Vitest + Testing Library suite
├── AGENTS.md                 # Engineering rules
└── package.json              # npm workspaces & root scripts
```

## Setup

1. Copy environment templates and fill in values:
   - `.env.example` → `.env`
   - `packages/server/.env.example` → `packages/server/.env`
   - `packages/web/.env.example` → `packages/web/.env`
2. Ensure Node.js `>=20` and PostgreSQL are available.

## Scripts

Run from the repository root:

```bash
npm run dev:server   # Start Express API in watch mode
npm run dev:web      # Start Vite dev server
npm run build        # Build web app
npm run lint         # Lint all workspaces
npm test             # Run server and web test suites
```
