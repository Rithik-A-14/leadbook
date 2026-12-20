# F6 — Lead Detail Drawer Spec

## Goal
Quick-view panel with all lead info, inline AI actions, and one-click edit/delete. Opens from any lead row/card in the Leads page.

## Scope
- Backend: `GET /leads/:id` already exists from F5 (no new backend needed)
- Frontend: `LeadDetailDrawer` component — slide-over panel showing all lead fields, inline AI action buttons (summary, email generator, insights), edit/delete actions, close on backdrop click or ESC

## Acceptance Criteria
1. Clicking a lead row/card opens the drawer with full lead details
2. Drawer shows: name, email, phone, stage, priority, source, value, notes, created date
3. Inline AI actions: "Summarize Lead", "Generate Email", "Pipeline Insights" (stubbed to backend AI endpoints in F12–F14)
4. One-click edit → opens LeadForm pre-filled; one-click delete → confirm + remove
5. Close via backdrop click, ESC key, or X button
6. Loading/empty states handled

## Files
- `packages/web/src/components/LeadDetailDrawer.jsx` (new)
- `packages/web/src/pages/Leads.jsx` (modified — wire drawer to rows/cards)
