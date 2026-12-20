# F14 — AI Sales Insights Spec

## Goal
Google Gemini analyzes the user's pipeline and returns a health score, data-driven observations, and prioritized recommendations. Uses JSON-schema structured output.

## Scope
- Backend: `POST /ai/sales-insights` — fetches user's leads, deals, tasks; calls Gemini; returns { healthScore, observations[], recommendations[] }
- Frontend: LeadDetailDrawer "Insights" button calls the endpoint and displays results

## Acceptance Criteria
1. POST /ai/sales-insights returns structured JSON with healthScore, observations, recommendations
2. healthScore: 0-100 pipeline health score
3. observations: array of data-driven insights about the pipeline
4. recommendations: array of prioritized action items
5. All Gemini calls use JSON-schema structured output
6. User_id-scoped — only analyzes own data
7. Error handling for missing API key, Gemini errors

## Files
- Server: extend `src/modules/ai/` with sales-insights service/controller/route
- Frontend: LeadDetailDrawer Insights button (already stubbed) wired to endpoint
