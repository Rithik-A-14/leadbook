import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

const VALID_STATUSES = ['pending', 'in_progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];
const DEFAULT_STATUS = 'pending';
const DEFAULT_PRIORITY = 'medium';

// Today's date as an ISO string (UTC), recomputed on every call so tests
// can shift the clock with vi.setSystemTime and get deterministic results.
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// Normalize a due_date coming from pg (DATE -> string or Date) to 'YYYY-MM-DD'.
function toISODate(value) {
  if (value == null) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return new Date(value).toISOString().slice(0, 10);
}

// Augment a task row with overdue/today detection flags.
// A completed task is never overdue or "due today".
function markFlags(task) {
  const due = toISODate(task.due_date);
  const today = todayISO();
  return {
    ...task,
    due_date: due,
    isOverdue: Boolean(due && due < today && !task.completed),
    isToday: Boolean(due && due === today && !task.completed),
  };
}

export async function listTasks({ userId, leadId, status, priority, completed }) {
  const conditions = ['t.user_id = $1'];
  const params = [userId];
  let idx = 2;

  if (leadId) {
    conditions.push(`t.lead_id = $${idx}`);
    params.push(leadId);
    idx += 1;
  }
  if (status) {
    conditions.push(`t.status = $${idx}`);
    params.push(status);
    idx += 1;
  }
  if (priority) {
    conditions.push(`t.priority = $${idx}`);
    params.push(priority);
    idx += 1;
  }
  if (completed !== undefined && completed !== '') {
    conditions.push(`t.completed = $${idx}`);
    params.push(completed === true || completed === 'true');
    idx += 1;
  }

  const sql = `
    SELECT id, user_id, lead_id, title, due_date, status, priority, completed, created_at
    FROM tasks
    WHERE ${conditions.join(' AND ')}
    ORDER BY due_date ASC NULLS LAST, created_at DESC
  `;
  const result = await pool.query(sql, params);
  return result.rows.map(markFlags);
}

export async function createTask({
  userId,
  leadId,
  title,
  dueDate,
  status = DEFAULT_STATUS,
  priority = DEFAULT_PRIORITY,
  completed = false,
}) {
  if (!title || String(title).trim().length === 0) {
    throw new AppError('Title is required', 400);
  }
  if (!leadId) {
    throw new AppError('leadId is required', 400);
  }
  if (status && !VALID_STATUSES.includes(status)) {
    throw new AppError('Invalid status', 400);
  }
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    throw new AppError('Invalid priority', 400);
  }

  const sql = `
    INSERT INTO tasks (user_id, lead_id, title, due_date, status, priority, completed)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, user_id, lead_id, title, due_date, status, priority, completed, created_at
  `;
  const params = [userId, leadId, String(title).trim(), dueDate || null, status, priority, completed];
  const result = await pool.query(sql, params);
  return markFlags(result.rows[0]);
}

export async function updateTask({ taskId, userId, updates }) {
  const allowed = ['title', 'due_date', 'status', 'priority', 'completed'];
  const fields = [];
  const params = [userId];
  let idx = 2;

  for (const [key, value] of Object.entries(updates)) {
    if (!allowed.includes(key)) continue;
    if (key === 'title' && (!value || String(value).trim().length === 0)) {
      throw new AppError('Title must not be empty', 400);
    }
    if (key === 'status' && !VALID_STATUSES.includes(value)) {
      throw new AppError('Invalid status', 400);
    }
    if (key === 'priority' && !VALID_PRIORITIES.includes(value)) {
      throw new AppError('Invalid priority', 400);
    }
    fields.push(`${key} = $${idx}`);
    params.push(key === 'title' ? String(value).trim() : value);
    idx += 1;
  }

  if (fields.length === 0) {
    throw new AppError('No valid fields to update', 400);
  }

  const sql = `
    UPDATE tasks
    SET ${fields.join(', ')}
    WHERE id = $${idx} AND user_id = $1
    RETURNING id, user_id, lead_id, title, due_date, status, priority, completed, created_at
  `;
  params.push(taskId);
  const result = await pool.query(sql, params);
  if (result.rowCount === 0) {
    throw new AppError('Task not found', 404);
  }
  return markFlags(result.rows[0]);
}

export async function deleteTask({ taskId, userId }) {
  const result = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id', [
    taskId,
    userId,
  ]);
  if (result.rowCount === 0) {
    throw new AppError('Task not found', 404);
  }
  return { id: taskId };
}

export async function getTaskStats({ userId }) {
  const sql = `
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE completed = true) AS completed_count,
      COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND completed = false) AS overdue_count,
      COUNT(*) FILTER (WHERE due_date = CURRENT_DATE AND completed = false) AS today_count
    FROM tasks
    WHERE user_id = $1
  `;
  const result = await pool.query(sql, [userId]);
  const row = result.rows[0];

  const total = Number(row.total);
  const completed = Number(row.completed_count);
  const overdue = Number(row.overdue_count);
  const today = Number(row.today_count);
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, overdue, today, progress };
}
