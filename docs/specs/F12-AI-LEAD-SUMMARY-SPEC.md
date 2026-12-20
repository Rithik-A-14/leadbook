# F12 — AI Lead Summary Spec

## Goal
Google Gemini returns a structured lead summary: 0–100 risk score, suggested priority, next best action. Uses JSON-schema structured output for reliable, parse-free responses.

## Scope
- Backend: `POST /ai/lead-summary` — takes leadId, fetches lead data, calls Gemini with JSON schema, returns structured summary
- AI config: GEMINI_API_KEY from env, model `gemini-1.5-flash`, responseMimeType `application/json`, responseSchema for structured output
- Frontend: Wire "Summary" button in LeadDetailDrawer to call the AI endpoint and display result

## Acceptance Criteria
1. POST /ai/lead-summary accepts { leadId }, returns structured JSON
2. Response includes: summary (text), riskScore (0-100), suggestedPriority (low/medium/high), nextBestAction (text)
3. All Gemini calls use JSON-schema structured output (no free-text parsing)
4. User_id-scoped — can only summarize own leads
5. Error handling for missing API key, Gemini errors, missing lead

## Files
- Server: `src/modules/ai/ai.service.js`, `ai.controller.js`, `ai.routes.js`, `ai/index.js`
- Env: GEMINI_API_KEY added to .env.example
- Frontend: LeadDetailDrawer Summary button already exists — wire to backend endpoint
