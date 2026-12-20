# F15 — Multi-tenant Verification Spec

## Goal
Verify every API endpoint enforces user_id-scoped (multi-tenant) data isolation — each user only ever sees their own data. No cross-tenant data leakage.

## Scope
- Backend audit: confirm all routes apply `WHERE user_id = $1` on every query
- Backend tests: verify cross-user access returns 404 for leads, contacts, tasks, deals, notes
- Frontend: confirm all API calls are user-scoped (no cross-tenant endpoints)
- Document the multi-tenant model in ARCHITECTURE.md

## Acceptance Criteria
1. Every data endpoint filters by user_id (authenticated user only)
2. Cross-user access (user A accessing user B's record) returns 404
3. Unauthenticated access returns 401 on all data endpoints
4. Multi-tenant model documented in docs/ARCHITECTURE.md
5. All existing tests still pass

## Files
- Server: add cross-tenant tests to existing test files or new multi-tenant test
- Docs: update docs/ARCHITECTURE.md with multi-tenant enforcement section
