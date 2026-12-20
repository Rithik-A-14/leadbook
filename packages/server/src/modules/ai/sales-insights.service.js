import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

const SALES_INSIGHTS_SCHEMA = {
  type: 'object',
  properties: {
    healthScore: { type: 'integer', minimum: 0, maximum: 100 },
    observations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          severity: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['title', 'description', 'severity'],
      },
    },
    recommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          action: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['title', 'action', 'priority'],
      },
    },
  },
  required: ['healthScore', 'observations', 'recommendations'],
};

export async function getSalesInsights({ userId }) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
  const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

  if (!GEMINI_API_KEY) {
    throw new AppError('GEMINI_API_KEY not configured', 500);
  }

  // Fetch user's data for analysis
  const [leadsResult, dealsResult, tasksResult] = await Promise.all([
    pool.query(
      `SELECT id, name, email, stage, priority, source, value, created_at
       FROM leads WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    ),
    pool.query(
      `SELECT id, lead_id, stage, "order", value, created_at, updated_at
       FROM deals WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    ),
    pool.query(
      `SELECT id, title, status, priority, due_date, completed
       FROM tasks WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    ),
  ]);

  const leads = leadsResult.rows;
  const deals = dealsResult.rows;
  const tasks = tasksResult.rows;

  const totalLeads = leads.length;
  const totalDeals = deals.length;
  const wonDeals = deals.filter((d) => d.stage === 'won');
  const lostDeals = deals.filter((d) => d.stage === 'lost');
  const openDeals = deals.filter((d) => d.stage !== 'won' && d.stage !== 'lost');
  const wonValue = wonDeals.reduce((sum, d) => sum + Number(d.value || 0), 0);
  const pipelineValue = openDeals.reduce((sum, d) => sum + Number(d.value || 0), 0);
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.due_date && t.due_date < new Date().toISOString().slice(0, 10)
  ).length;
  const incompleteTasks = tasks.filter((t) => t.status !== 'completed').length;

  const conversionRate = totalDeals > 0 ? Math.round((wonDeals.length / totalDeals) * 100) : 0;

  const prompt = `
Analyze this sales pipeline data and return structured insights.

Pipeline Overview:
- Total leads: ${totalLeads}
- Total deals: ${totalDeals}
- Won deals: ${wonDeals.length}
- Lost deals: ${lostDeals.length}
- Open deals: ${openDeals.length}
- Won value: $${wonValue}
- Pipeline value: $${pipelineValue}
- Conversion rate: ${conversionRate}%
- Incomplete tasks: ${incompleteTasks}
- Overdue tasks: ${overdueTasks}

Deal stages:
${deals.map((d) => `- $${d.value || 0} - ${d.stage} (${new Date(d.created_at).toLocaleDateString()})`).join('\n') || 'No deals'}

Lead sources:
${[...new Set(leads.map((l) => l.source))].map((s) => `- ${s || 'unknown'}: ${leads.filter((l) => l.source === s).length} leads`).join('\n') || 'No leads'}

Return ONLY a JSON object with:
- healthScore: 0-100 overall pipeline health (consider conversion rate, pipeline value, overdue tasks, deal distribution)
- observations: array of 3-6 data-driven insights, each with title, description, severity (low/medium/high)
- recommendations: array of 3-6 prioritized actions, each with title, action, priority (low/medium/high)
`;

  const response = await fetch(GEMINI_URL + '?key=' + GEMINI_API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: SALES_INSIGHTS_SCHEMA,
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new AppError(`Gemini API error: ${errorText}`, 502);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new AppError('Empty response from Gemini', 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new AppError('Gemini returned invalid JSON', 502);
  }

  return {
    userId,
    healthScore: parsed.healthScore,
    observations: parsed.observations,
    recommendations: parsed.recommendations,
    generatedAt: new Date().toISOString(),
  };
}

export default { getSalesInsights };
