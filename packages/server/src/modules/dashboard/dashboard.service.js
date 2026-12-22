import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

export async function getDashboardStats({ userId }) {
  // KPI cards
  const [
    leadsResult,
    dealsResult,
    tasksResult,
    leadsBySourceResult,
    topDealsResult,
    recentActivityResult,
    wonTrendResult,
  ] = await Promise.all([
    // Total leads
    pool.query('SELECT COUNT(*) AS total FROM leads WHERE user_id = $1', [userId]),
    // Deals: total count, won value, pipeline value, by stage
    pool.query(
      `SELECT 
         COUNT(*) AS total,
         COUNT(*) FILTER (WHERE LOWER(stage) = 'won') AS won_count,
         COALESCE(SUM(value) FILTER (WHERE LOWER(stage) = 'won'), 0) AS won_value,
         COALESCE(SUM(value) FILTER (WHERE LOWER(stage) IN ('new','qualified','proposal')), 0) AS pipeline_value
       FROM deals WHERE user_id = $1`,
      [userId]
    ),
    // Tasks: overdue count
    pool.query(
      `SELECT COUNT(*) AS overdue FROM tasks 
       WHERE user_id = $1 AND completed = false AND due_date < CURRENT_DATE`,
      [userId]
    ),
    // Leads by source
    pool.query(
      `SELECT source, COUNT(*) AS count FROM leads 
       WHERE user_id = $1 GROUP BY source ORDER BY count DESC`,
      [userId]
    ),
    // Top open deals
    pool.query(
      `SELECT d.id, d.lead_id, l.name AS lead_name, d.stage, d."order", d.value, d.created_at, d.updated_at 
       FROM deals d
       LEFT JOIN leads l ON l.id = d.lead_id
       WHERE d.user_id = $1 AND LOWER(d.stage) NOT IN ('won','lost')
       ORDER BY d.value DESC NULLS LAST, d.created_at DESC 
       LIMIT 5`,
      [userId]
    ),
    // Recent activity (leads + deals + tasks, last 10)
    pool.query(
      `SELECT 'lead' AS type, id, name AS title, created_at FROM leads WHERE user_id = $1
       UNION ALL
       SELECT 'deal' AS type, d.id, COALESCE(l.name, d.lead_id::text) AS title, d.created_at
       FROM deals d LEFT JOIN leads l ON l.id = d.lead_id WHERE d.user_id = $1
       UNION ALL
       SELECT 'task' AS type, id, title, created_at FROM tasks WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 10`,
      [userId]
    ),
    // Won trend: won deals per month (last 6 months)
    pool.query(
      `SELECT to_char(date_trunc('month', updated_at), 'YYYY-MM') AS month,
              COUNT(*) AS count,
              COALESCE(SUM(value), 0) AS value
       FROM deals
       WHERE user_id = $1 AND LOWER(stage) = 'won' AND updated_at >= NOW() - INTERVAL '6 months'
       GROUP BY month
       ORDER BY month ASC`,
      [userId]
    ),
  ]);

  const totalLeads = parseInt(leadsResult.rows[0].total, 10);
  const deals = dealsResult.rows[0];
  const totalDeals = parseInt(deals.total, 10);
  const wonCount = parseInt(deals.won_count, 10);
  const wonValue = Number(deals.won_value || 0);
  const pipelineValue = Number(deals.pipeline_value || 0);
  const overdueTasks = parseInt(tasksResult.rows[0].overdue, 10);
  const conversionRate = totalDeals === 0 ? 0 : Math.round((wonCount / totalDeals) * 100);

  const pipelineByStage = dealsResult.rows; // we need separate query for per-stage
  // Re-query per-stage breakdown
  const stageResult = await pool.query(
    `SELECT stage, COUNT(*) AS count, COALESCE(SUM(value), 0) AS value
     FROM deals WHERE user_id = $1 GROUP BY stage ORDER BY 
       CASE LOWER(stage) WHEN 'new' THEN 1 WHEN 'qualified' THEN 2 WHEN 'proposal' THEN 3 
                  WHEN 'won' THEN 4 WHEN 'lost' THEN 5 ELSE 6 END`,
    [userId]
  );

  return {
    kpis: {
      totalLeads,
      totalDeals,
      wonValue,
      pipelineValue,
      conversionRate,
      overdueTasks,
    },
    pipelineByStage: stageResult.rows,
    leadsBySource: leadsBySourceResult.rows,
    topDeals: topDealsResult.rows,
    recentActivity: recentActivityResult.rows,
    wonTrend: wonTrendResult.rows,
  };
}

export default { getDashboardStats };
