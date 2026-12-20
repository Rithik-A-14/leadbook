# F4 — OAuth & Magic Links Spec

## Goal
Extend F0 auth foundation with OAuth Google/GitHub and magic-link sign-in.

## Scope
- Backend: `GET /auth/oauth/:provider` (redirect), `GET /auth/oauth/:provider/callback` (handle callback, issue JWT), `POST /auth/magic-link` (send magic link), `GET /auth/magic-link/verify` (verify token, issue JWT)
- Frontend: OAuth provider buttons (Google, GitHub), magic-link email input + verify page, link existing account or create new
- Provider config via env only (GOOGLE_CLIENT_ID/SECRET, GITHUB_CLIENT_ID/SECRET)

## Acceptance Criteria
1. OAuth Google/GitHub buttons render and initiate provider flow
2. Magic-link request + verify flow works end-to-end (mock email send)
3. OAuth/magic-link users can register or link to existing account by email
4. Valid JWT returned after OAuth callback / magic-link verify
5. Protected routes accessible with OAuth/magic-link JWT
6. No hardcoded secrets; all provider creds via env

## Files
Server: `src/routes/oauth.routes.js`, `src/controllers/oauth.controller.js`, `src/services/oauth.service.js`, `src/services/email.service.js` (mock)
Web: `src/pages/Login.jsx` (add OAuth buttons + magic-link form), `src/pages/OAuthCallback.jsx`, `src/pages/MagicLinkVerify.jsx`
