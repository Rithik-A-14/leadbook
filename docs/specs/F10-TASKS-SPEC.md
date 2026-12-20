# F10 — Follow-up Tasks Spec

## Goal
Tasks with due dates, overdue/today detection, status & priority, grouped lists, completion progress bar.

## Scope
- Backend: `GET /tasks` (list w/ filters + group by status), `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id`, `GET /tasks/stats` (overdue/today/completed counts + progress %)
- Frontend: Tasks page grouped by status (Overdue / Today / Upcoming / Completed), due date picker, status + priority selectors, completion checkbox, progress bar, overdue highlighting

## Acceptance Criteria
1. Create, read, update, delete tasks (user_id-scoped, linked to lead)
2. Due dates with overdue/today detection
3. Status: pending / in_progress / completed
4. Priority: low / medium / high
5. Grouped lists by status
6. Completion progress bar (% done)
7. Overdue tasks highlighted in red

## Files
Server: `src/routes/tasks.routes.js`, `src/controllers/tasks.controller.js`, `src/services/tasks.service.js`
Web: `src/pages/Tasks.jsx`, `src/components/TaskGroup.jsx`, `src/components/TaskItem.jsx`, `src/components/TaskProgressBar.jsx`
