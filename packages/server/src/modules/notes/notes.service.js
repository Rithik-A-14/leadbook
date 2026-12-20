import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function listNotes({ userId, leadId, search, pinned }) {
  const conditions = ['user_id = $1'];
  const params = [userId];
  let idx = 2;

  if (leadId) {
    conditions.push(`lead_id = $${idx}`);
    params.push(leadId);
    idx += 1;
  }
  if (search) {
    conditions.push(`content ILIKE $${idx}`);
    params.push(`%${search}%`);
    idx += 1;
  }
  if (pinned !== undefined && pinned !== '') {
    conditions.push(`pinned = $${idx}`);
    params.push(pinned === true || pinned === 'true');
    idx += 1;
  }

  const sql = `
    SELECT id, user_id, lead_id, content, pinned, created_at, updated_at
    FROM notes
    WHERE ${conditions.join(' AND ')}
    ORDER BY pinned DESC, updated_at DESC
  `;
  const result = await pool.query(sql, params);
  return result.rows;
}

export async function createNote({ userId, ...data }) {
  const { lead_id: leadId, content } = data;

  if (!content || String(content).trim().length === 0) {
    throw new AppError('Content is required', 400);
  }
  if (!leadId) {
    throw new AppError('lead_id is required', 400);
  }

  const result = await pool.query(
    `INSERT INTO notes (user_id, lead_id, content, pinned)
     VALUES ($1, $2, $3, false)
     RETURNING id, user_id, lead_id, content, pinned, created_at, updated_at`,
    [userId, leadId, String(content).trim()]
  );
  return result.rows[0];
}

export async function getNote({ id, userId }) {
  const result = await pool.query(
    `SELECT id, user_id, lead_id, content, pinned, created_at, updated_at
     FROM notes
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Note not found', 404);
  }
  return result.rows[0];
}

export async function updateNote({ id, userId, ...data }) {
  const fields = [];
  const params = [userId];
  let idx = 2;

  const allowed = ['lead_id', 'content', 'pinned'];
  for (const key of allowed) {
    if (data[key] === undefined) continue;
    if (key === 'pinned') {
      fields.push(`pinned = $${idx}`);
      params.push(data[key] === true || data[key] === 'true');
    } else if (key === 'lead_id') {
      fields.push(`lead_id = $${idx}`);
      params.push(data[key]);
    } else {
      fields.push(`content = $${idx}`);
      params.push(String(data[key]).trim());
    }
    idx += 1;
  }

  if (fields.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  fields.push('updated_at = now()');
  params.push(id, userId);
  const idParam = params.length - 1;
  const userIdParam = params.length;

  const result = await pool.query(
    `UPDATE notes
     SET ${fields.join(', ')}
     WHERE id = $${idParam} AND user_id = $${userIdParam}
     RETURNING id, user_id, lead_id, content, pinned, created_at, updated_at`,
    params
  );
  if (result.rowCount === 0) {
    throw new AppError('Note not found', 404);
  }
  return result.rows[0];
}

export async function deleteNote({ id, userId }) {
  const result = await pool.query(
    'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Note not found', 404);
  }
}

export default {
  listNotes,
  createNote,
  getNote,
  updateNote,
  deleteNote,
};
