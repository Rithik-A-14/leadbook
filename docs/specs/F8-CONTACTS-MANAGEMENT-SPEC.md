# F8 — Contacts Management Spec

## Goal
Searchable, taggable contact grid with favorites, detail drawer, full CRUD.

## Scope
- Backend: `GET /contacts` (list w/ search + tag filter + favorite sort), `POST /contacts`, `GET /contacts/:id`, `PUT /contacts/:id`, `DELETE /contacts/:id`
- Frontend: Contacts page with taggable grid, search bar, tag filter chips, favorite toggle (star), detail drawer modal, full CRUD forms

## Acceptance Criteria
1. Create, read, update, delete contacts (user_id-scoped)
2. Search across name/email/phone/company
3. Filter by tags (multi-select chips)
4. Favorite/star contacts (pinned to top)
5. Detail drawer with all contact info + linked leads
6. Empty/loading/error states

## Files
Server: `src/routes/contacts.routes.js`, `src/controllers/contacts.controller.js`, `src/services/contacts.service.js`
Web: `src/pages/Contacts.jsx`, `src/components/ContactsGrid.jsx`, `src/components/ContactTags.jsx`, `src/components/ContactDetailDrawer.jsx`
