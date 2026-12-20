import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export const STAGES = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];

// SQL fragment that orders stages in pipeline order (New -> Won/Lost last).
const STAGE_ORDER_SQL = `
  CASE stage
    WHEN 'New' THEN 1
    WHEN 'Qualified' THEN 2
    WHEN 'Proposal' THEN 3
    WHEN 'Won' THEN 4
    WHEN 'Lost' THEN 5
    ELSE 6
  END
`;

function validateStage(stage) {
  if (!STAGES.includes(stage)) {
    throw new AppError(`Invalid stage: ${stage}`, 400);
  }
}

export async function listDeals({ userId }) {
  const result = await pool.query(
    `SELECT id, user_id, lead_id, stage, "order", value, created_at, updated_at
     FROM deals
     WHERE user_id = $1
     ORDER BY ${STAGE_ORDER_SQL}, "order" ASC, created_at ASC`,
    [userId]
  );
  return result.rows;
}

export async function createDeal({ userId, leadId, stage, order = 0, value = 0 }) {
  if (!leadId) {
    throw new AppError('lead_id is required', 400);
  }
  validateStage(stage);

  const result = await pool.query(
    `INSERT INTO deals (user_id, lead_id, stage, "order", value)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, lead_id, stage, "order", value, created_at, updated_at`,
    [userId, leadId, stage, order, value]
  );
  return result.rows[0];
}

export async function updateDeal({ dealId, userId, stage, order, value }) {
  const fields = [];
  const params = [];

  if (stage !== undefined) {
    validateStage(stage);
    fields.push(`stage = $${params.length + 1}`);
    params.push(stage);
  }
  if (order !== undefined) {
    fields.push(`"order" = $${params.length + 1}`);
    params.push(order);
  }
  if (value !== undefined) {
    fields.push(`value = $${params.length + 1}`);
    params.push(value);
  }

  if (fields.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  fields.push('updated_at = now()');
  params.push(dealId, userId);
  // dealId is second-to-last param, userId is last param.
  const dealIdParam = params.length - 1;
  const userIdParam = params.length;

  const result = await pool.query(
    `UPDATE deals
     SET ${fields.join(', ')}
     WHERE id = $${dealIdParam} AND user_id = $${userIdParam}
     RETURNING id, user_id, lead_id, stage, "order", value, created_at, updated_at`,
    params
  );

  if (result.rowCount === 0) {
    throw new AppError('Deal not found', 404);
  }
  return result.rows[0];
}

export async function getPipeline({ userId }) {
  const result = await pool.query(
    `SELECT stage,
            COUNT(*) AS deal_count,
            COALESCE(SUM(value)::numeric, 0) AS total_value
     FROM deals
     WHERE user_id = $1
     GROUP BY stage`,
    [userId]
  );
  return result.rows;
}

export async function reorderDeals({ userId, updates }) {
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new AppError('updates must be a non-empty array', 400);
  }

  const client = await pool.connect();
  await pool.query('BEGIN');
  try {
    for (const { id, order } of updates) {
      if (!id || !Number.isInteger(order)) {
        throw new AppError('Each update requires id and an integer order', 400);
      }
      await pool.query(
        `UPDATE deals SET "order" = $1, updated_at = now() WHERE id = $2 AND user_id = $3`,
        [order, id, userId]
      );
    }
    await pool.query('COMMIT');
    return { updated: updates.length };
  } catch (err) {
    await pool.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    if (client) client.release();
  }
}
