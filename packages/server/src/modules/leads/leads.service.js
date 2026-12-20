import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

const VALID_STAGES = ['new', 'qualified', 'proposal', 'won', 'lost'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_SOURCES = ['website', 'referral', 'cold_call', 'email', 'linkedin', 'other'];

const VALID_SORT_COLUMNS = {
  createdAt: 'created_at',
  created_at: 'created_at',
  updated_at: 'updated_at',
  name: 'name',
  email: 'email',
  stage: 'stage',
  priority: 'priority',
  source: 'source',
  value: 'value',
  expectedCloseDate: 'expected_close_date',
  expected_close_date: 'expected_close_date',
};

function resolveSortColumn(sort) {
  return VALID_SORT_COLUMNS[sort] || 'created_at';
}

function validateStage(stage) {
  if (stage && !VALID_STAGES.includes(stage)) {
    throw new AppError(`Invalid stage: ${stage}`, 400);
  }
}

function validatePriority(priority) {
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    throw new AppError(`Invalid priority: ${priority}`, 400);
  }
}

function validateSource(source) {
  if (source && !VALID_SOURCES.includes(source)) {
    throw new AppError(`Invalid source: ${source}`, 400);
  }
}

export async function listLeads({
  userId, stage, priority, source, search, sort, order, page, limit,
}) {
  const conditions = ['user_id = $1'];
  const params = [userId];
  let idx = 2;

  if (stage) {
    validateStage(stage);
    conditions.push(`stage = $${idx}`);
    params.push(stage);
    idx += 1;
  }
  if (priority) {
    validatePriority(priority);
    conditions.push(`priority = $${idx}`);
    params.push(priority);
    idx += 1;
  }
  if (source) {
    validateSource(source);
    conditions.push(`source = $${idx}`);
    params.push(source);
    idx += 1;
  }
  if (search) {
    conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx + 1})`);
    params.push(`%${search}%`, `%${search}%`);
    idx += 2;
  }

  const sortColumn = resolveSortColumn(sort);
  const sortDirection = order === 'asc' ? 'ASC' : 'DESC';

  const countSql = `
    SELECT COUNT(*) FROM leads
    WHERE ${conditions.join(' AND ')}
  `;
  const countResult = await pool.query(countSql, params);
  const total = parseInt(countResult.rows[0].count, 10);

  const offset = (page - 1) * limit;
  const dataSql = `
    SELECT id, user_id, name, email, phone, stage, priority, source, value,
           expected_close_date AS expectedCloseDate, notes, created_at, updated_at
    FROM leads
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${sortColumn} ${sortDirection}
    LIMIT $${idx} OFFSET $${idx + 1}
  `;
  const dataParams = [...params, limit, offset];
  const dataResult = await pool.query(dataSql, dataParams);

  return { leads: dataResult.rows, total };
}

export async function createLead({ userId, ...data }) {
  const {
    name, email, phone, stage = 'new', priority = 'medium',
    source = 'website', value = 0, expectedCloseDate, notes,
  } = data;

  if (!name || String(name).trim().length === 0) {
    throw new AppError('Name is required', 400);
  }
  validateStage(stage);
  validatePriority(priority);
  validateSource(source);

  const result = await pool.query(
    `INSERT INTO leads (user_id, name, email, phone, stage, priority, source, value,
                        expected_close_date, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id, user_id, name, email, phone, stage, priority, source, value,
               expected_close_date AS expectedCloseDate, notes, created_at, updated_at`,
    [userId, String(name).trim(), email || null, phone || null, stage, priority,
     source, value, expectedCloseDate || null, notes || null]
  );
  return result.rows[0];
}

export async function getLead({ id, userId }) {
  const result = await pool.query(
    `SELECT id, user_id, name, email, phone, stage, priority, source, value,
            expected_close_date AS expectedCloseDate, notes, created_at, updated_at
     FROM leads
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Lead not found', 404);
  }
  return result.rows[0];
}

export async function updateLead({ id, userId, ...data }) {
  const fields = [];
  const params = [userId];
  let idx = 2;

  const allowed = ['name', 'email', 'phone', 'stage', 'priority', 'source',
    'value', 'expectedCloseDate', 'notes'];
  for (const key of allowed) {
    if (data[key] === undefined) continue;
    if (key === 'stage') {
      validateStage(data[key]);
      fields.push(`stage = $${idx}`);
      params.push(data[key]);
    } else if (key === 'priority') {
      validatePriority(data[key]);
      fields.push(`priority = $${idx}`);
      params.push(data[key]);
    } else if (key === 'source') {
      validateSource(data[key]);
      fields.push(`source = $${idx}`);
      params.push(data[key]);
    } else if (key === 'expectedCloseDate') {
      fields.push(`expected_close_date = $${idx}`);
      params.push(data[key] || null);
    } else {
      fields.push(`${key} = $${idx}`);
      params.push(data[key]);
    }
    idx += 1;
  }

  if (fields.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  fields.push('updated_at = now()');
  params.push(id);
  const idParam = params.length;

  const result = await pool.query(
    `UPDATE leads
     SET ${fields.join(', ')}
     WHERE id = $${idParam} AND user_id = $1
     RETURNING id, user_id, name, email, phone, stage, priority, source, value,
               expected_close_date AS expectedCloseDate, notes, created_at, updated_at`,
    params
  );
  if (result.rowCount === 0) {
    throw new AppError('Lead not found', 404);
  }
  return result.rows[0];
}

export async function deleteLead({ id, userId }) {
  const result = await pool.query(
    'DELETE FROM leads WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Lead not found', 404);
  }
}

export async function bulkDeleteLeads({ userId, ids }) {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError('ids must be a non-empty array', 400);
  }
  const placeholders = ids.map((_, i) => `$${i + 2}`).join(',');
  const result = await pool.query(
    `DELETE FROM leads WHERE id IN (${placeholders}) AND user_id = $1 RETURNING id`,
    [userId, ...ids]
  );
  return { deleted: result.rowCount };
}

export async function exportLeadsCsv({
  userId, stage, priority, source, search, sort, order,
}) {
  const conditions = ['user_id = $1'];
  const params = [userId];
  let idx = 2;

  if (stage) {
    conditions.push(`stage = $${idx}`);
    params.push(stage);
    idx += 1;
  }
  if (priority) {
    conditions.push(`priority = $${idx}`);
    params.push(priority);
    idx += 1;
  }
  if (source) {
    conditions.push(`source = $${idx}`);
    params.push(source);
    idx += 1;
  }
  if (search) {
    conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx + 1})`);
    params.push(`%${search}%`, `%${search}%`);
    idx += 2;
  }

  const sortColumn = resolveSortColumn(sort);
  const sortDirection = order === 'asc' ? 'ASC' : 'DESC';

  const result = await pool.query(
    `SELECT name, email, phone, stage, priority, source, value,
            expected_close_date AS expectedCloseDate, notes, created_at
     FROM leads
     WHERE ${conditions.join(' AND ')}
     ORDER BY ${sortColumn} ${sortDirection}`,
    params
  );

  const rows = result.rows;
  const headers = ['Name','Email','Phone','Stage','Priority','Source','Value',
    'Expected Close Date','Notes','Created At'];
  const escape = (v) => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push([
      escape(row.name), escape(row.email), escape(row.phone), escape(row.stage),
      escape(row.priority), escape(row.source), escape(row.value),
      escape(row.expectedCloseDate), escape(row.notes), escape(row.created_at),
    ].join(','));
  }
  return lines.join('\n');
}

export default {
  listLeads,
  createLead,
  getLead,
  updateLead,
  deleteLead,
  bulkDeleteLeads,
  exportLeadsCsv,
};
