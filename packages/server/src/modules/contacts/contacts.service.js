import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function listContacts({ userId, search, tags, favorite }) {
  const conditions = ['user_id = $1'];
  const params = [userId];
  let idx = 2;

  if (search) {
    conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx + 1} OR phone ILIKE $${idx + 2})`);
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    idx += 3;
  }
  if (tags && tags.length > 0) {
    conditions.push(`tags && $${idx}`);
    params.push(tags);
    idx += 1;
  }
  if (favorite !== undefined && favorite !== '') {
    conditions.push(`favorite = $${idx}`);
    params.push(favorite === true || favorite === 'true');
    idx += 1;
  }

  const sql = `
    SELECT id, user_id, name, email, phone, tags, favorite, created_at
    FROM contacts
    WHERE ${conditions.join(' AND ')}
    ORDER BY favorite DESC, name ASC
  `;
  const result = await pool.query(sql, params);
  return result.rows;
}

export async function createContact({ userId, ...data }) {
  const { name, email, phone, tags = [], favorite = false } = data;

  if (!name || String(name).trim().length === 0) {
    throw new AppError('Name is required', 400);
  }

  const result = await pool.query(
    `INSERT INTO contacts (user_id, name, email, phone, tags, favorite)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, user_id, name, email, phone, tags, favorite, created_at`,
    [userId, String(name).trim(), email || null, phone || null, tags, favorite]
  );
  return result.rows[0];
}

export async function getContact({ id, userId }) {
  const result = await pool.query(
    `SELECT id, user_id, name, email, phone, tags, favorite, created_at
     FROM contacts
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Contact not found', 404);
  }
  return result.rows[0];
}

export async function updateContact({ id, userId, ...data }) {
  const fields = [];
  const params = [userId];
  let idx = 2;

  const allowed = ['name', 'email', 'phone', 'tags', 'favorite'];
  for (const key of allowed) {
    if (data[key] === undefined) continue;
    fields.push(`${key} = $${idx}`);
    params.push(data[key]);
    idx += 1;
  }

  if (fields.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  params.push(id, userId);
  const idParam = params.length - 1;
  const userIdParam = params.length;

  const result = await pool.query(
    `UPDATE contacts
     SET ${fields.join(', ')}
     WHERE id = $${idParam} AND user_id = $${userIdParam}
     RETURNING id, user_id, name, email, phone, tags, favorite, created_at`,
    params
  );
  if (result.rowCount === 0) {
    throw new AppError('Contact not found', 404);
  }
  return result.rows[0];
}

export async function deleteContact({ id, userId }) {
  const result = await pool.query(
    'DELETE FROM contacts WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Contact not found', 404);
  }
}

export default {
  listContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
};
