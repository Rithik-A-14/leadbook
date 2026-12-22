import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { callGeminiJson } from './gemini.client.js';

const LEAD_SUMMARY_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    riskScore: { type: 'integer', minimum: 0, maximum: 100 },
    suggestedPriority: { type: 'string', enum: ['low', 'medium', 'high'] },
    nextBestAction: { type: 'string' },
  },
  required: ['summary', 'riskScore', 'suggestedPriority', 'nextBestAction'],
};

export async function getLeadSummary({ userId, leadId }) {
  // Fetch the lead (user_id-scoped)
  const leadResult = await pool.query(
    `SELECT id, name, email, phone, stage, priority, source, value,
            expected_close_date AS expectedCloseDate, notes, created_at
     FROM leads
     WHERE id = $1 AND user_id = $2`,
    [leadId, userId]
  );
  if (leadResult.rowCount === 0) {
    throw new AppError('Lead not found', 404);
  }
  const lead = leadResult.rows[0];

  // Build prompt for Gemini
  const prompt = `
Analyze this sales lead and return a structured JSON summary.

Lead details:
- Name: ${lead.name}
- Email: ${lead.email || 'Not provided'}
- Phone: ${lead.phone || 'Not provided'}
- Stage: ${lead.stage}
- Priority: ${lead.priority}
- Source: ${lead.source || 'Not provided'}
- Value: $${lead.value || 0}
- Expected close: ${lead.expectedCloseDate || 'Not set'}
- Notes: ${lead.notes || 'None'}
- Created: ${lead.created_at}

Return ONLY a JSON object with these fields:
- summary: 2-3 sentence assessment of the lead
- riskScore: 0-100 (higher = more likely to churn/stall)
- suggestedPriority: "low", "medium", or "high"
- nextBestAction: specific recommended next step
`;

  const parsed = await callGeminiJson({
    prompt,
    responseSchema: LEAD_SUMMARY_SCHEMA,
    temperature: 0.3,
  });

  return {
    leadId,
    summary: parsed.summary,
    riskScore: parsed.riskScore,
    suggestedPriority: parsed.suggestedPriority,
    nextBestAction: parsed.nextBestAction,
    generatedAt: new Date().toISOString(),
  };
}

export default { getLeadSummary };
