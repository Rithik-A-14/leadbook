# F7 — Sales Pipeline (Kanban) Spec

## Goal
Drag-and-drop Kanban for deals across New → Qualified → Proposal → Won → Lost, with order persisted to DB and per-stage value totals.

## Scope
- Backend: `GET /deals` (list w/ stage order), `POST /deals`, `PUT /deals/:id` (update stage + order), `GET /deals/pipeline` (per-stage value totals + deal counts), `PUT /deals/reorder` (batch update order)
- Frontend: Kanban board with 5 stage columns, drag-and-drop cards between columns, order persisted on drop, per-stage value totals, deal cards with value/lead info, add-deal form

## Acceptance Criteria
1. 5 columns: New, Qualified, Proposal, Won, Lost
2. Drag-and-drop deals between columns
3. Drop order persisted to database (order column)
4. Per-stage value totals displayed
5. Deal count per stage
6. Add new deal via form
7. Click deal → lead detail

## Files
Server: `src/routes/deals.routes.js`, `src/controllers/deals.controller.js`, `src/services/deals.service.js`
Web: `src/pages/Pipeline.jsx`, `src/components/KanbanBoard.jsx`, `src/components/KanbanColumn.jsx`, `src/components/DealCard.jsx`, `src/components/AddDealForm.jsx`
