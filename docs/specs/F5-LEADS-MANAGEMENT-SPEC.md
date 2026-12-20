# F5 — Leads Management Spec

## Goal
Full CRUD for leads with filters, live search, sortable columns, bulk delete, CSV export, table/card views.

## Scope
- Backend: `GET /leads` (list w/ filters + search + sort + pagination), `POST /leads`, `GET /leads/:id`, `PUT /leads/:id`, `DELETE /leads/:id`, `DELETE /leads/bulk`, `GET /leads/export/csv`
- Frontend: Leads page with table view + card view, filter chips (stage/priority/source), live search input, sortable column headers, bulk select + delete, CSV export button, lead detail drawer link

## Acceptance Criteria
1. Create, read, update, delete leads (all user_id-scoped)
2. Filter by stage, priority, source
3. Live search across name/email/company
4. Sortable columns (click header to toggle asc/desc)
5. Bulk delete selected leads
6. CSV export of filtered results
7. Toggle between table and card views
8. Empty/loading/error states

## Files
Server: `src/routes/leads.routes.js`, `src/controllers/leads.controller.js`, `src/services/leads.service.js`
Web: `src/pages/Leads.jsx`, `src/components/LeadsTable.jsx`, `src/components/LeadsCardView.jsx`, `src/components/LeadFilters.jsx`, `src/components/LeadCsvExport.jsx`
