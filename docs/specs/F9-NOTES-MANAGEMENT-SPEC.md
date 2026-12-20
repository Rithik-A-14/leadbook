# F9 — Notes Management Spec

## Goal
Notes linked to leads with pinning, content search, and masonry layout. Each user only sees their own notes (multi-tenant).

## Scope
- Backend: `GET /notes` (list w/ lead filter + content search + pinned sort), `POST /notes`, `GET /notes/:id`, `PUT /notes/:id`, `DELETE /notes/:id`
- Notes table: `id, user_id, lead_id, content, pinned, created_at, updated_at` (exists from F0 migration `005_notes.sql`)
- Frontend: Notes page with masonry layout, pin toggle, content search, lead selector, add/edit note form

## Acceptance Criteria
1. Create, read, update, delete notes (all user_id-scoped)
2. Link notes to leads (lead_id FK)
3. Pin/unpin notes — pinned notes appear at top
4. Content search across note body
5. Masonry layout (CSS grid template columns)
6. Empty/loading/error states

## Files
- Server: `src/modules/notes/notes.service.js`, `notes.controller.js`, `notes.routes.js`, `notes/index.js`
- Web: `src/components/notes/NotesGrid.jsx`, `NoteCard.jsx`, `NoteForm.jsx`, `src/pages/Notes.jsx`
- Wire into App.jsx sidebar → /notes route
