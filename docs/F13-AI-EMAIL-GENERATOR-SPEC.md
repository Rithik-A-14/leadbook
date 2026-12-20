# F13 — AI Email Generator Spec

## Goal
Google Gemini generates a professional subject + body for any lead by purpose and tone. Uses JSON-schema structured output.

## Scope
- Backend: `POST /ai/email-generator` — takes leadId, purpose, tone; fetches lead data; calls Gemini; returns { subject, body }
- Frontend: LeadDetailDrawer "Email" button opens a modal to select purpose/tone, calls the endpoint, displays generated email

## Acceptance Criteria
1. POST /ai/email-generator accepts { leadId, purpose, tone }, returns { subject, body }
2. Purpose options: follow-up, introduction, check-in, proposal, reconnect
3. Tone options: professional, friendly, urgent, casual
4. All Gemini calls use JSON-schema structured output
5. User_id-scoped — can only generate for own leads
6. Error handling for missing API key, Gemini errors, missing lead

## Files
- Server: extend `src/modules/ai/` with email generator service/controller/route
- Frontend: Email generator modal in LeadDetailDrawer
